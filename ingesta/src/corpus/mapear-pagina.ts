/**
 * Mapeo de la página pública de una promo de MODO a las promociones que publica la ingesta
 * (spec 017, FR-011 a FR-020; tabla de equivalencias en
 * `specs/017-ingesta-paginas-publicas/contracts/pagina-promo.md`).
 *
 * Es el reemplazo de `mapearDetalle` para `--fuente paginas`, con la misma forma de resultado y las
 * mismas reglas de partición y de `fuenteId` (FR-018). Todo es código determinístico: sin modelo de
 * lenguaje (constitución §III). Lo que la tabla no contempla lanza `ErrorDeMapeo` con la ruta del
 * campo (`formato_desconocido`); lo que no se puede representar sin sobrestimar el reintegro se
 * descarta con su motivo. Ante la duda se descarta: nunca se adivina un banco, una categoría ni un
 * porcentaje.
 *
 * Campos de la página que no se usan, a propósito: `has_differential_amount` (en `true` solo en 4
 * páginas, todas de Coto, que la API publicaba con los mismos valores) y `apply_to_pct` (las tarjetas
 * prepagas, que el contrato no modela; no cambia las listas de débito y crédito).
 */
import { normalizar, type Dia, type Red } from "@vuelto/motor";
import { ALIAS_DE_LA_PAGINA } from "./bancos-alias.ts";
import { resolverBanco } from "./bancos.ts";
import { esObjeto, type Objeto } from "./crudo.ts";
import { CANALES, DIAS, REDES, esFechaISO } from "./dominio.ts";
import { bancosDeLaPagina, renglonesDeEntidades } from "./entidades.ts";
import { NIVEL_DE_CLIENTE, categoriasDeLasEtiquetas } from "./etiquetas.ts";
import { ErrorDeMapeo, type ResultadoMapeo } from "./mapear.ts";
import { ESTADO_CALCULADO } from "./paginas-modo.ts";
import { FUENTE_INGESTA } from "./tipos.ts";
import type { BancoCatalogo, MotivoDescarte, PaginaPromo, PromocionIngestada } from "./tipos.ts";

export interface OpcionesMapeoPagina {
  /** Ids de categoría que se publican: las partes de otras categorías no se emiten. */
  categorias: readonly number[];
  /** Fecha ISO de hoy: una promo que ya terminó se descarta aunque la página siga arriba. */
  hoy: string;
  /** El catálogo de bancos de la base (tabla `bancos`, FR-013). */
  catalogo: readonly BancoCatalogo[];
  /** Alias de nombres de banco; por defecto los del listado más los de la letra chica. */
  alias: Readonly<Record<string, string>>;
}

/** El resultado de `mapearDetalle` más lo que no resolvió, para el resumen de la corrida (FR-013, FR-023). */
export interface ResultadoMapeoPagina extends ResultadoMapeo {
  sinResolver: { bancos: string[]; etiquetas: string[] };
}

export type IntentoDeMapeoPagina = { ok: true; resultado: ResultadoMapeoPagina } | { ok: false; ruta: string };

const NADA_SIN_RESOLVER = (): ResultadoMapeoPagina["sinResolver"] => ({ bancos: [], etiquetas: [] });

/** Un fragmento de origen nunca pasa de 200 caracteres: la tabla la lee `anon` (FR-020). */
export const LARGO_MAXIMO_FRAGMENTO = 200;
const recortar = (s: string): string => (s.length <= LARGO_MAXIMO_FRAGMENTO ? s : `${s.slice(0, LARGO_MAXIMO_FRAGMENTO - 1)}…`);

function texto(x: unknown, ruta: string): string {
  if (typeof x !== "string" || x.trim() === "") throw new ErrorDeMapeo(ruta, "se esperaba un texto no vacío");
  return x;
}

function numero(x: unknown, ruta: string): number {
  if (typeof x !== "number" || !Number.isFinite(x) || x < 0) throw new ErrorDeMapeo(ruta, "se esperaba un número mayor o igual a 0");
  return x;
}

function booleano(x: unknown, ruta: string): boolean {
  if (typeof x !== "boolean") throw new ErrorDeMapeo(ruta, "se esperaba true o false");
  return x;
}


const DIA_DE_LETRA: Readonly<Record<string, Dia>> = { L: "lun", M: "mar", X: "mie", J: "jue", V: "vie", S: "sab", D: "dom" };

function mapearDias(valor: unknown): Dia[] | null {
  const ruta = "promotion.days_of_week";
  const letras = [...texto(valor, ruta)];
  const dias = new Set<Dia>();
  for (const l of letras) {
    const dia = Object.hasOwn(DIA_DE_LETRA, l) ? DIA_DE_LETRA[l] : undefined;
    if (dia === undefined || dias.has(dia)) throw new ErrorDeMapeo(ruta, `código de días desconocido: ${JSON.stringify(valor)}`);
    dias.add(dia);
  }
  return dias.size === DIAS.length ? null : DIAS.filter((d) => dias.has(d));
}

/** Redes que MODO usa y el contrato no representa: se ignoran con una nota, como en `mapear.ts`. */
const REDES_NO_SOPORTADAS: readonly string[] = ["patagonia_365"];

function redes(disparo: Objeto, lado: "debit" | "credit", noSoportadas: Set<string>): Red[] {
  if (!booleano(disparo[`apply_to_${lado}`], `trigger_params.apply_to_${lado}`)) return [];
  const ruta = `trigger_params.${lado}_list`;
  const lista = disparo[`${lado}_list`];
  if (!Array.isArray(lista)) throw new ErrorDeMapeo(ruta, "se esperaba una lista");
  const salida: Red[] = [];
  lista.forEach((red, i) => {
    if (typeof red === "string" && REDES_NO_SOPORTADAS.includes(red)) noSoportadas.add(red);
    else if (typeof red === "string" && (REDES as readonly string[]).includes(red)) {
      if (!salida.includes(red as Red)) salida.push(red as Red);
    } else throw new ErrorDeMapeo(`${ruta}[${i}]`, `red desconocida: ${JSON.stringify(red)}`);
  });
  return salida;
}

/** `instore`, `instore_nfc` y `physical-card` son presencial; `all`, todos los canales; `trip` no suma. */
function mapearCanal(valor: unknown): { canal: (typeof CANALES)[number] | null; soloViajes: boolean } {
  const ruta = "promotion.payment_flow";
  const flujos = texto(valor, ruta).split(",").map((f) => f.trim());
  let presencial = false;
  let online = false;
  let todos = false;
  for (const f of flujos) {
    if (f === "instore" || f === "instore_nfc" || f === "physical-card") presencial = true;
    else if (f === "online") online = true;
    else if (f === "all") todos = true;
    else if (f !== "trip") throw new ErrorDeMapeo(ruta, `canal desconocido: ${JSON.stringify(f)}`);
  }
  const canal = todos || (presencial && online) ? "ambos" : presencial ? "presencial" : online ? "online" : null;
  return { canal, soloViajes: canal === null };
}

const PERIODO_DE_MODO = { month: "mensual", week: "semanal" } as const;

interface TopeDeLaPagina {
  monto: number | null;
  periodo: "mensual" | "semanal" | "por_compra" | null;
  /** `user` → un tope por usuario; `bank` → uno por banco. `null` sin tope. */
  tipo: "user" | "bank" | null;
}

function mapearTope(d: Objeto): TopeDeLaPagina | { noRepresentable: string } {
  const periodoMonto = numero(d.cap_amount_period, "trigger_params.cap_amount_period");
  const porCompra = numero(d.cap_transaction, "trigger_params.cap_transaction");
  const tipo = d.cap_type;
  if (periodoMonto === 0 && porCompra === 0) {
    if (tipo !== "" && tipo !== "user" && tipo !== "bank") throw new ErrorDeMapeo("trigger_params.cap_type", `tipo de tope desconocido: ${JSON.stringify(tipo)}`);
    return { monto: null, periodo: null, tipo: null };
  }
  if (tipo !== "user" && tipo !== "bank") throw new ErrorDeMapeo("trigger_params.cap_type", `tipo de tope desconocido: ${JSON.stringify(tipo)}`);
  if (periodoMonto > 0) {
    const reinicio = d.cap_period;
    if (reinicio === "day") return { noRepresentable: "El tope se reinicia por día (cap_period = day): el motor solo representa mensual, semanal y por compra." };
    if (reinicio === "promo") return { noRepresentable: "El tope vale para toda la promo (cap_period = promo): no se renueva por mes ni por semana." };
    if (typeof reinicio !== "string" || !Object.hasOwn(PERIODO_DE_MODO, reinicio)) {
      throw new ErrorDeMapeo("trigger_params.cap_period", `reinicio desconocido: ${JSON.stringify(reinicio)}`);
    }
    const periodo = PERIODO_DE_MODO[reinicio as keyof typeof PERIODO_DE_MODO];
    if (porCompra > 0) {
      return { noRepresentable: `Tiene tope ${periodo} de $${periodoMonto} y además tope por compra de $${porCompra}: el contrato guarda un solo tope.` };
    }
    return { monto: periodoMonto, periodo, tipo };
  }
  return { monto: porCompra, periodo: "por_compra", tipo };
}


const PORCENTAJE = /^(\d{1,2})% de reintegro$/;
/** «20% de reintegro y 3 cuotas», «20% y hasta 6 cuotas sin interés», «20% de reintegro y 2 a 3 csi» (decisión del 2026-11-28). */
const PORCENTAJE_CON_CUOTAS = /^(\d{1,2})% (?:de reintegro )?y (?:hasta )?(?:(\d{1,2}) a )?(\d{1,2}) (?:cuotas|csi)(?: sin interes)?$/;

type Porcentaje = { porcentaje: number; renglon: string } | { motivo: MotivoDescarte; detalle: string };

/** El porcentaje de la tarjeta (`card.content.row[1..]`), contrastado con las etiquetas numéricas (FR-015). */
function porcentajeDeLaTarjeta(renglones: readonly string[], etiquetas: readonly string[]): Porcentaje {
  const hallados: { porcentaje: number; cuotas: number[]; renglon: string }[] = [];
  for (const r of renglones) {
    const n = normalizar(r);
    if (/\bhasta \d{1,2}%/.test(n)) return { motivo: "otro", detalle: `La tarjeta dice «${r}»: un «hasta» no es un porcentaje fijo.` };
    const exacto = PORCENTAJE.exec(n);
    const conCuotas = exacto === null ? PORCENTAJE_CON_CUOTAS.exec(n) : null;
    const m = exacto ?? conCuotas;
    if (m !== null) {
      const cuotas = conCuotas === null ? [] : [conCuotas[2], conCuotas[3]].filter((c) => c !== undefined).map(Number);
      hallados.push({ porcentaje: Number(m[1]), cuotas, renglon: r });
    }
  }
  const distintos = new Set(hallados.map((h) => h.porcentaje));
  if (distintos.size === 0) return { motivo: "no_es_reintegro", detalle: `La tarjeta no dice «N% de reintegro» (${renglones.join(" / ") || "sin renglones"}).` };
  if (distintos.size > 1) return { motivo: "otro", detalle: `La tarjeta trae más de un porcentaje (${[...distintos].join(", ")}).` };
  const { porcentaje, renglon } = hallados[0]!;
  const permitidos = new Set([porcentaje, ...hallados.flatMap((h) => h.cuotas)]);
  for (const e of etiquetas) {
    const m = /^(\d+)%?$/.exec(normalizar(e));
    if (m !== null && !permitidos.has(Number(m[1]))) {
      return { motivo: "otro", detalle: `La tarjeta dice ${porcentaje}% y una etiqueta dice «${e}».` };
    }
  }
  return { porcentaje, renglon };
}

/** Un renglón de la letra chica que asigna un tope a un banco: «<banco>: tope de $X por mes». */
const TOPE_DE_BANCO = /^([^:]{2,60}):\s*(?:.*?\s)?tope\b[^$]*\$\s?(\d{1,3}(?:\.\d{3})*|\d+)\b.*?\bpor (mes|semana)\b/;
/** Un renglón que asigna un porcentaje a un banco: «<banco>: 20% …». */
const PORCENTAJE_DE_BANCO = /^([^:]{2,60}):\s*(\d{1,2})%/;

interface TopesPorBanco {
  /** Banco → los topes que le asigna la letra chica. */
  topes: Map<string, { monto: number; periodo: "mensual" | "semanal"; renglon: string }[]>;
  /** ¿La letra chica asigna porcentajes distintos a bancos distintos? */
  porcentajeDistinto: boolean;
}

/** Los topes por banco de la letra chica (FR-016, b), solo de los bancos de la promo. */
function topesPorBancoDeLaLetraChica(
  letraChica: string,
  bancos: readonly string[],
  catalogo: readonly BancoCatalogo[],
  alias: Readonly<Record<string, string>>,
): TopesPorBanco {
  const topes: TopesPorBanco["topes"] = new Map();
  const porcentajes = new Map<string, Set<number>>();
  for (const linea of letraChica.split("\n")) {
    const n = normalizar(linea);
    const tope = TOPE_DE_BANCO.exec(n);
    const pct = PORCENTAJE_DE_BANCO.exec(n);
    const nombre = tope?.[1] ?? pct?.[1];
    if (nombre === undefined) continue;
    const banco = resolverBanco(nombre, catalogo, alias);
    if (banco === null || !bancos.includes(banco.id)) continue;
    if (tope !== null) {
      const lista = topes.get(banco.id) ?? [];
      lista.push({ monto: Number(tope[2]!.replace(/\./g, "")), periodo: tope[3] === "mes" ? "mensual" : "semanal", renglon: linea.trim() });
      topes.set(banco.id, lista);
    }
    if (pct !== null) porcentajes.set(banco.id, (porcentajes.get(banco.id) ?? new Set()).add(Number(pct[2])));
  }
  const todosLosPorcentajes = new Set([...porcentajes.values()].flatMap((s) => [...s]));
  return { topes, porcentajeDistinto: todosLosPorcentajes.size > 1 };
}

/** ¿La letra chica asigna montos distintos a bancos distintos? */
function hayTopeDistintoPorBanco(t: TopesPorBanco): boolean {
  const montos = new Set([...t.topes.values()].flatMap((l) => l.map((x) => `${x.monto}/${x.periodo}`)));
  return t.topes.size > 1 && montos.size > 1;
}

const PERIODO_EN_PROSA: readonly [RegExp, string][] = [
  [/\bpor (?:usuario )?por dia\b|\bpor dia\b|\bdiario\b/, "diario"],
  [/\bpor (?:usuario )?por semana\b|\bpor semana\b|\bsemanal\b/, "semanal"],
  [/\bpor (?:usuario )?por mes\b|\bpor mes\b|\bmensual\b/, "mensual"],
];

/** Si la letra chica dice otro período de tope que los datos estructurados, un aviso con los dos fragmentos (R7). */
function contradiccionDeTope(letraChica: string | null, periodo: string | null, campo: string): string | null {
  if (letraChica === null || periodo === null || periodo === "por_compra") return null;
  for (const oracion of letraChica.split(/\.\s+|\n/)) {
    const n = normalizar(oracion);
    if (!/\btope\b/.test(n)) continue;
    const enProsa = PERIODO_EN_PROSA.find(([re]) => re.test(n))?.[1];
    if (enProsa !== undefined && enProsa !== periodo) {
      return `los datos dicen tope ${periodo} (${campo}) y la letra chica «${recortar(oracion.trim())}»; se publica ${periodo}.`;
    }
  }
  return null;
}

export function mapearPagina(pagina: PaginaPromo, opciones: OpcionesMapeoPagina): ResultadoMapeoPagina {
  if (!esFechaISO(opciones.hoy)) throw new Error(`hoy no es una fecha ISO: ${opciones.hoy}`);
  const P = pagina.promocion;
  const D = pagina.disparo;
  const slug = texto(P.slug, "promotion.slug");
  const titulo = texto(P.name, "promotion.name");
  const descartar = (motivo: MotivoDescarte, detalle: string | null, sinResolver = NADA_SIN_RESOLVER()): ResultadoMapeoPagina => ({
    promociones: [],
    descartes: [{ slug, motivo, detalle }],
    avisos: [],
    sinResolver,
  });

  // Estado (la página no trae más que estos valores; otro es formato desconocido).
  const calculado = P.calculated_status;
  const estado = typeof calculado === "string" && Object.hasOwn(ESTADO_CALCULADO, calculado) ? ESTADO_CALCULADO[calculado] : undefined;
  if (estado === undefined) throw new ErrorDeMapeo("promotion.calculated_status", `estado desconocido: ${JSON.stringify(calculado)}`);
  if (P.status !== "active" || estado === "terminada") {
    return descartar("vencida_en_la_fuente", `status = ${String(P.status)}, calculated_status = ${String(calculado)}`);
  }
  for (const lado of ["start_date", "stop_date"] as const) {
    if (!esFechaISO(P[lado])) throw new ErrorDeMapeo(`promotion.${lado}`, "se esperaba una fecha ISO");
  }
  const desde = P.start_date as string;
  const hasta = P.stop_date as string;
  if (hasta < opciones.hoy) return descartar("vencida_en_la_fuente", `Terminó el ${hasta} y la página sigue arriba.`);

  // Tipo y porcentaje.
  if (pagina.tarjeta.type !== "cashback") return descartar("no_es_reintegro", `card.type = ${JSON.stringify(pagina.tarjeta.type)}`);
  const contenido = esObjeto(pagina.tarjeta.content) ? pagina.tarjeta.content : {};
  const filas = Array.isArray(contenido.row) ? contenido.row : [];
  const renglones = filas.map((f, i) => texto(esObjeto(f) ? f.text : undefined, `card.content.row[${i}].text`).trim());
  const comercio = renglones[0] ?? null;
  const nivel = [titulo, typeof P.short_description === "string" ? P.short_description : "", ...renglones.slice(1)].join(" ").match(NIVEL_DE_CLIENTE);
  if (nivel !== null) return descartar("nivel_de_cliente", `El nombre, la descripción o la tarjeta indican un nivel de cliente («${nivel[0]}»).`);
  const pct = porcentajeDeLaTarjeta(renglones.slice(1), pagina.etiquetas);
  if ("motivo" in pct) return descartar(pct.motivo, pct.detalle);
  // Si el nombre de la promo dice otro porcentaje, no hay forma de saber cuál vale (3 de 702 páginas en el relevamiento).
  const enElNombre = /(\d{1,2})\s?%/.exec(titulo);
  if (enElNombre !== null && Number(enElNombre[1]) !== pct.porcentaje) {
    return descartar("otro", `El nombre dice «${titulo}» y la tarjeta «${pct.renglon}».`);
  }

  // Categorías (R6) y bancos (R5).
  const nombresDeBanco = [...opciones.catalogo.map((b) => b.name), ...Object.keys(opciones.alias)];
  const cats = categoriasDeLasEtiquetas(pagina.etiquetas, { slug, comercio, bancos: nombresDeBanco });
  if (!cats.ok) return descartar(cats.motivo, cats.detalle, { bancos: [], etiquetas: cats.desconocidas });
  const propias = cats.categorias.filter((c) => opciones.categorias.includes(c));
  if (propias.length === 0) return { promociones: [], descartes: [], avisos: [], sinResolver: NADA_SIN_RESOLVER() };
  const deBancos = bancosDeLaPagina(pagina, slug, opciones.catalogo, opciones.alias);
  if (!deBancos.ok) return descartar(deBancos.motivo, deBancos.detalle, { bancos: deBancos.sinResolver, etiquetas: [] });
  const bancos = deBancos.bancos;

  // Días, redes, canal, mínimo.
  const dias = mapearDias(P.days_of_week);
  const noSoportadas = new Set<string>();
  const debito = redes(D, "debit", noSoportadas);
  const credito = redes(D, "credit", noSoportadas);
  const avisos: string[] = [];
  if (noSoportadas.size > 0) {
    if (debito.length + credito.length === 0) return descartar("otro", `Solo acepta redes que el contrato no representa: ${[...noSoportadas].join(", ")}.`);
    avisos.push(`Red ignorada (el contrato no la representa): ${[...noSoportadas].join(", ")}.`);
  }
  const { canal, soloViajes } = mapearCanal(P.payment_flow);
  if (soloViajes) return descartar("otro", "Es un pago de transporte público (payment_flow = trip), no una compra en un comercio.");
  const minimo = numero(D.min_amount, "trigger_params.min_amount");

  // Tope (R7, FR-016).
  if (pagina.topesPorOferta.length > 0) {
    throw new ErrorDeMapeo("refund_caps.offer_caps", "trae topes por oferta: la forma no apareció en el relevamiento (0 de 1.115 páginas)");
  }
  const tope = mapearTope(D);
  if ("noRepresentable" in tope) return descartar("tope_no_representable", tope.noRepresentable);
  const porBanco = pagina.letraChica === null ? null : topesPorBancoDeLaLetraChica(pagina.letraChica, bancos, opciones.catalogo, opciones.alias);
  if (porBanco?.porcentajeDistinto === true) return descartar("otro", "La letra chica asigna porcentajes distintos a bancos distintos.");
  const distintoPorBanco = porBanco !== null && hayTopeDistintoPorBanco(porBanco);
  const campoTope = `trigger_params.cap_period = ${JSON.stringify(D.cap_period)}`;
  const contradiccion = distintoPorBanco ? null : contradiccionDeTope(pagina.letraChica, tope.periodo, campoTope);
  if (contradiccion !== null) avisos.push(contradiccion);

  const fragmentos = (bancoFuente: string, topeFuente: string | null): Record<string, string | null> => {
    const f: Record<string, string | null> = {
      porcentaje: recortar(`card.content.row: «${pct.renglon}»`),
      categoriaId: recortar(`meta.search_tags: ${pagina.etiquetas.join(", ")}`),
      bancoId: recortar(bancoFuente),
      "vigencia.desde": `promotion.start_date = ${desde}`,
      "vigencia.hasta": `promotion.stop_date = ${hasta}`,
      "vigencia.dias": `promotion.days_of_week = ${JSON.stringify(P.days_of_week)}`,
      tarjetas: recortar(`trigger_params: apply_to_debit ${String(D.apply_to_debit)}, apply_to_credit ${String(D.apply_to_credit)}`),
      canal: recortar(`promotion.payment_flow = ${JSON.stringify(P.payment_flow)}`),
    };
    if (comercio !== null) f.comercio = recortar(`card.content.row[0]: «${comercio}»`);
    if (minimo > 0) f.montoMinimo = `trigger_params.min_amount = ${minimo}`;
    if (topeFuente !== null) {
      f["tope.monto"] = recortar(topeFuente);
      f["tope.periodo"] = recortar(topeFuente);
    }
    return f;
  };
  const nombreDelBanco = (bancoId: string): string => opciones.catalogo.find((b) => b.id === bancoId)?.name ?? bancoId;
  const conSeccion = pagina.letraChica !== null && renglonesDeEntidades(pagina.letraChica) !== null;
  const fuenteDelBanco = (bancoId: string): string =>
    conSeccion ? `letra chica, Entidades Adheridas: ${nombreDelBanco(bancoId)}` : `etiqueta o slug + letra chica: ${nombreDelBanco(bancoId)}`;

  // Una promo partida comparte el tope entre partes, como en `mapear.ts` (constitución §V). Con `cap_type = bank`,
  // o con montos distintos por banco en la letra chica, cada banco tiene el suyo: solo comparten las partes de un
  // mismo banco en varias categorías (`modo:<slug>:<banco>`, FR-016).
  const partida = bancos.length * propias.length > 1 || cats.categorias.length > 1;
  const descartes: ResultadoMapeo["descartes"] = [];
  const promociones: PromocionIngestada[] = [];
  for (const bancoId of bancos) {
    let monto = tope.monto;
    let periodo = tope.periodo;
    let topeFuente: string | null =
      tope.monto === null ? null : `trigger_params: cap ${tope.periodo === "por_compra" ? `transaction ${tope.monto}` : `${tope.monto} por ${String(D.cap_period)}`}, cap_type ${String(D.cap_type)}`;
    let porBancoPropio = tope.tipo === "bank";
    if (distintoPorBanco) {
      const delBanco = porBanco.topes.get(bancoId) ?? [];
      if (delBanco.length !== 1) {
        descartes.push({ slug, motivo: "tope_no_representable", detalle: `La letra chica da topes distintos por banco y ${nombreDelBanco(bancoId)} tiene ${delBanco.length}.` });
        continue;
      }
      ({ monto, periodo } = delBanco[0]!);
      topeFuente = `letra chica: «${delBanco[0]!.renglon}»`;
      porBancoPropio = true;
    }
    const conTope = monto !== null && periodo !== "por_compra";
    const compartido = conTope && (porBancoPropio ? cats.categorias.length > 1 : partida);
    const grupoTopeId = !compartido ? null : porBancoPropio ? `modo:${slug}:${bancoId}` : `modo:${slug}`;
    for (const categoriaId of propias) {
      const partes: string[] = [];
      if (bancos.length > 1) partes.push(`b-${bancoId.slice(0, 8)}`);
      if (cats.categorias.length > 1) partes.push(`c-${categoriaId}`);
      const f = fragmentos(fuenteDelBanco(bancoId), topeFuente);
      if (compartido) {
        f["tope.alcance"] = porBancoPropio
          ? `tope por banco: las partes de este banco en ${cats.categorias.length} categorías comparten el saldo.`
          : `trigger_params.cap_type = user: un tope para ${bancos.length} banco(s) y ${cats.categorias.length} categoría(s).`;
      }
      promociones.push({
        fuenteId: partes.length === 0 ? slug : `${slug}#${partes.join(".")}`,
        fuente: FUENTE_INGESTA,
        titulo,
        bancoId,
        categoriaId,
        comercio,
        porcentaje: pct.porcentaje,
        tarjetas: { debito: [...debito], credito: [...credito] },
        vigencia: { desde, hasta, dias },
        tope: { monto, periodo, alcance: compartido ? "compartido" : null, grupoTopeId },
        montoMinimo: minimo > 0 ? minimo : null,
        jurisdiccion: null,
        canal,
        acumulable: null,
        fragmentosFuente: f,
      });
    }
  }
  return { promociones, descartes, avisos: avisos.map((a) => `${slug}: ${a}`), sinResolver: NADA_SIN_RESOLVER() };
}

/** `mapearPagina` que, ante un formato que no reconoce, devuelve la ruta del campo en vez de lanzar. */
export function intentarMapearPagina(pagina: PaginaPromo, opciones: OpcionesMapeoPagina): IntentoDeMapeoPagina {
  try {
    return { ok: true, resultado: mapearPagina(pagina, opciones) };
  } catch (error) {
    if (!(error instanceof ErrorDeMapeo)) throw error;
    return { ok: false, ruta: error.ruta };
  }
}

/** Opciones por defecto con el catálogo de la base: los alias de la página. */
export const opcionesDePagina = (o: Omit<OpcionesMapeoPagina, "alias">): OpcionesMapeoPagina => ({ ...o, alias: ALIAS_DE_LA_PAGINA });
