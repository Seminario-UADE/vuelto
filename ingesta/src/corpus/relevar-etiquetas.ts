/**
 * Relevamiento de las páginas públicas de MODO (spec 017, T014). Solo lee: no escribe nada en la base.
 *
 *   node --env-file=supabase/.env ingesta/src/corpus/relevar-etiquetas.ts > relevamiento.md
 *   node --env-file=supabase/.env ingesta/src/corpus/relevar-etiquetas.ts --guardar <carpeta>
 *   node --env-file=supabase/.env ingesta/src/corpus/relevar-etiquetas.ts --desde <carpeta>   # sin red a MODO
 *
 * Lee de la base las filas activas, pide la página de cada slug (con el cliente de páginas: robots.txt,
 * agente con contacto, nunca `/api/`, pausa >= 1,2 s) y emite en Markdown la evidencia con la que una
 * persona arma las tablas revisadas de la spec (FR-013, FR-014):
 *
 * (a) cada etiqueta de búsqueda, con la categoría que hoy tiene la fila en la base;
 * (b) los títulos de sección de la letra chica que nombran entidades o bancos;
 * (c) los valores vistos de los campos estructurados (`calculated_status`, `days_of_week`, …);
 * (d) los ítems de las secciones de entidades y si resuelven contra el catálogo y sus alias.
 *
 * `--guardar` deja cada página extraída en un JSON aparte (fuera del repo: la letra chica es de MODO),
 * y `--desde` vuelve a armar el relevamiento con esos JSON, sin pedirle nada a MODO.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORIAS_MODO, normalizar } from "@vuelto/motor";
import { ejecutarComoScript, hoyEnArgentina, parsearArgumentos } from "./args.ts";
import { ALIAS_DE_LA_PAGINA } from "./bancos-alias.ts";
import { esObjeto } from "./crudo.ts";
import type { FilaPromocion } from "./filas.ts";
import { slugBase } from "./ids.ts";
import { crearClientePaginas } from "./paginas-modo.ts";
import { comprobarAcceso, crearClienteSupabase, leerEntorno } from "./publicar.ts";
import type { BancoCatalogo, LecturaDePagina } from "./tipos.ts";

/** Un slug activo de la base: sus filas y lo que dio su página. */
export interface EntradaRelevamiento {
  slug: string;
  filas: readonly FilaPromocion[];
  lectura: LecturaDePagina;
}

/** Un ítem de una sección de entidades y cómo resolvió. */
export interface ItemEntidad {
  texto: string;
  /** `catalogo` (nombre exacto normalizado), `alias` (tabla de hoy) o `no_resuelve`. */
  resolucion: "catalogo" | "alias" | "no_resuelve";
  /** Nombre del catálogo al que resuelve, o el candidato sacando «Banco», «Billetera» y paréntesis (a revisar). */
  banco: string | null;
}

export interface Relevamiento {
  paginas: number;
  resultados: Record<string, number>;
  errores: { slug: string; resultado: string; error: string }[];
  /** Etiqueta normalizada → páginas en que aparece y, por categoría de la base, en cuántas. */
  etiquetas: Record<string, { paginas: number; categorias: Record<string, number> }>;
  /** Línea corta de la letra chica que nombra entidades o bancos → en cuántas páginas. */
  titulos: Record<string, number>;
  /** Campo → valor → en cuántas páginas. */
  valores: Record<string, Record<string, number>>;
  /** Texto normalizado del ítem → cuántas veces, cómo resolvió y a qué banco. */
  items: Record<string, { veces: number; texto: string; resolucion: ItemEntidad["resolucion"]; banco: string | null }>;
  /** Primera línea después de la lista de entidades (lo que la cerró) → cuántas veces. */
  cierres: Record<string, number>;
  /** Renglones de la tarjeta que no tienen la forma «N% de reintegro» (salvo el primero, el comercio). */
  renglones: Record<string, number>;
  /** Páginas sin la frase de Play Digital: el banco organizador, contra las etiquetas. */
  organizadasPorBanco: { slug: string; bancosEnLaBase: string[]; etiquetas: string[] }[];
  /** Páginas con `refund_caps.offer_caps` no vacío. */
  topesPorOferta: { slug: string; topes: string }[];
}

/** Una línea que parece el título de la sección de entidades o bancos (corta, sin ser un ítem). */
const TITULO_DE_ENTIDADES = /^(?:\d+(?:\.\d+)*\.?\s*)?(?:entidades|bancos)\b.{0,40}$/;
const MAX_TITULO = 80;
/** Línea con numeración de sección («8. Suspensión…»). */
const LINEA_NUMERADA = /^\d+(?:\.\d+)*\.?\s+\S/;
const ORGANIZA_MODO = /play digital s\.?a\.?/;

function sumar(cuenta: Record<string, number>, clave: string, n = 1): void {
  cuenta[clave] = (cuenta[clave] ?? 0) + n;
}

function sumarValor(valores: Record<string, Record<string, number>>, campo: string, valor: unknown): void {
  valores[campo] ??= {};
  sumar(valores[campo], valor === undefined ? "(ausente)" : JSON.stringify(valor));
}

/** Un nombre de banco sin «Banco», «Billetera», «S.A.» ni paréntesis, para sugerir un alias (no se aplica solo). */
export function sinAdornos(nombre: string): string {
  return normalizar(nombre)
    .replace(/\(.*?\)/g, " ")
    .replace(/\bs\.?\s?a\.?(?=\s|$)/g, " ")
    .replace(/^(?:banco|billetera)\s+(?:de(?:l)?\s+)?/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Cómo resuelve un ítem contra el catálogo (nombre exacto normalizado) y los alias de hoy. */
export function resolverItem(texto: string, catalogo: readonly BancoCatalogo[], alias: Readonly<Record<string, string>>): ItemEntidad {
  const clave = normalizar(texto);
  const exacto = catalogo.find((b) => normalizar(b.name) === clave);
  if (exacto !== undefined) return { texto, resolucion: "catalogo", banco: exacto.name };
  const porAlias = Object.entries(alias).find(([desde]) => normalizar(desde) === clave);
  if (porAlias !== undefined) return { texto, resolucion: "alias", banco: porAlias[1] };
  const pelado = sinAdornos(texto);
  const candidato = pelado === "" ? undefined : catalogo.find((b) => sinAdornos(b.name) === pelado);
  return { texto, resolucion: "no_resuelve", banco: candidato?.name ?? null };
}

/**
 * Las secciones de entidades de una letra chica: desde cada título de entidades o bancos hasta la primera
 * línea numerada, la primera línea de más de 80 caracteres o el final. Es la forma laxa con la que se
 * releva; la regla de la ingesta (`entidades.ts`) se fija después, con esta evidencia.
 */
export function seccionesDeEntidades(letraChica: string): { titulo: string; items: string[]; cierre: string | null }[] {
  const lineas = letraChica.split("\n");
  const secciones: { titulo: string; items: string[]; cierre: string | null }[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const titulo = lineas[i]!;
    if (titulo.length > MAX_TITULO || !TITULO_DE_ENTIDADES.test(normalizar(titulo))) continue;
    const items: string[] = [];
    let cierre: string | null = null;
    let j = i + 1;
    for (; j < lineas.length; j++) {
      const linea = lineas[j]!;
      if (LINEA_NUMERADA.test(linea) || linea.length > MAX_TITULO || TITULO_DE_ENTIDADES.test(normalizar(linea))) {
        cierre = linea;
        break;
      }
      items.push(linea);
    }
    secciones.push({ titulo, items, cierre });
    i = j - 1;
  }
  return secciones;
}

const nombreDeCategoria = (id: number): string => CATEGORIAS_MODO.find((c) => c.id === id)?.nombre ?? `categoría ${id}`;

/** La evidencia de todas las páginas, lista para pasar a Markdown. Función pura. */
export function relevar(
  entradas: readonly EntradaRelevamiento[],
  catalogo: readonly BancoCatalogo[],
  alias: Readonly<Record<string, string>> = ALIAS_DE_LA_PAGINA,
): Relevamiento {
  const r: Relevamiento = {
    paginas: entradas.length,
    resultados: {},
    errores: [],
    etiquetas: {},
    titulos: {},
    valores: {},
    items: {},
    cierres: {},
    renglones: {},
    organizadasPorBanco: [],
    topesPorOferta: [],
  };
  const nombreDeBanco = new Map(catalogo.map((b) => [b.id, b.name]));
  for (const { slug, filas, lectura } of entradas) {
    sumar(r.resultados, lectura.resultado);
    if (lectura.error !== null) r.errores.push({ slug, resultado: lectura.resultado, error: lectura.error });
    const pagina = lectura.pagina;
    if (pagina === null) continue;
    const categorias = [...new Set(filas.map((f) => f.categoria_id))].sort((a, b) => a - b);

    // (a) Etiquetas, una vez por página, con las categorías que hoy tiene el slug en la base.
    for (const etiqueta of new Set(pagina.etiquetas.map(normalizar))) {
      const e = (r.etiquetas[etiqueta] ??= { paginas: 0, categorias: {} });
      e.paginas++;
      for (const c of categorias) sumar(e.categorias, nombreDeCategoria(c));
    }

    // (c) Valores de los campos estructurados.
    const p = pagina.promocion;
    const d = pagina.disparo;
    for (const campo of ["status", "calculated_status", "days_of_week", "payment_flow"]) sumarValor(r.valores, `promotion.${campo}`, p[campo]);
    for (const campo of ["cap_type", "cap_period", "apply_to_debit", "apply_to_credit"]) sumarValor(r.valores, `trigger_params.${campo}`, d[campo]);
    for (const campo of ["cap_amount_period", "cap_transaction", "min_amount"]) {
      const v = d[campo];
      sumarValor(r.valores, `trigger_params.${campo} (signo)`, typeof v === "number" ? (v > 0 ? "> 0" : v === 0 ? "0" : "< 0") : v);
    }
    sumarValor(r.valores, "card.type", pagina.tarjeta.type);
    for (const red of [...asLista(d.debit_list), ...asLista(d.credit_list)]) sumarValor(r.valores, "trigger_params.*_list (red)", red);
    const renglones = esObjeto(pagina.tarjeta.content) && Array.isArray(pagina.tarjeta.content.row) ? pagina.tarjeta.content.row : [];
    sumarValor(r.valores, "card.content.row (cantidad)", renglones.length);
    renglones.slice(1).forEach((fila) => {
      const texto = esObjeto(fila) && typeof fila.text === "string" ? fila.text : JSON.stringify(fila);
      if (!/^\d{1,2}% de reintegro$/i.test(normalizar(texto))) sumar(r.renglones, texto);
    });
    if (pagina.topesPorOferta.length > 0) r.topesPorOferta.push({ slug, topes: JSON.stringify(pagina.topesPorOferta).slice(0, 300) });

    // (b) y (d) Letra chica: títulos de entidades y sus ítems.
    const letra = pagina.letraChica ?? "";
    for (const linea of letra.split("\n")) {
      const n = normalizar(linea);
      if (linea.length <= MAX_TITULO && /\b(?:entidades|bancos)\b/.test(n)) sumar(r.titulos, linea);
    }
    for (const seccion of seccionesDeEntidades(letra)) {
      sumar(r.cierres, seccion.cierre === null ? "(fin de la letra chica)" : seccion.cierre.slice(0, 60));
      for (const texto of seccion.items) {
        const item = resolverItem(texto, catalogo, alias);
        const clave = normalizar(texto);
        const previo = r.items[clave];
        if (previo === undefined) r.items[clave] = { veces: 1, texto, resolucion: item.resolucion, banco: item.banco };
        else previo.veces++;
      }
    }
    if (!ORGANIZA_MODO.test(normalizar(letra))) {
      const bancos = [...new Set(filas.map((f) => nombreDeBanco.get(f.banco_id) ?? f.banco_id))].sort();
      r.organizadasPorBanco.push({ slug, bancosEnLaBase: bancos, etiquetas: pagina.etiquetas });
    }
  }
  return r;
}

const asLista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);

const porFrecuencia = <T>(entradas: [string, T][], n: (t: T) => number): [string, T][] =>
  entradas.sort(([a, x], [b, y]) => n(y) - n(x) || a.localeCompare(b));

const celda = (texto: string): string => texto.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** El relevamiento en Markdown, para `relevamiento.md`. */
export function relevamientoAMarkdown(r: Relevamiento, encabezado: { fecha: string; base: string }): string {
  const lineas: string[] = [
    "# Relevamiento de las páginas públicas de MODO (spec 017, T014)",
    "",
    `Corrida del ${encabezado.fecha} contra la base \`${encabezado.base}\`, con \`ingesta/src/corpus/relevar-etiquetas.ts\`.`,
    "Solo lectura: no se escribió nada. Una página por slug activo, con el cliente de páginas (robots.txt, agente",
    "`VueltoBot`, nunca `/api/`, 1,2 s entre pedidos).",
    "",
    `- Páginas pedidas: ${r.paginas}`,
    `- Resultados: ${porFrecuencia(Object.entries(r.resultados), (n) => n).map(([k, n]) => `${k} ${n}`).join(", ") || "ninguno"}`,
    "",
  ];
  if (r.errores.length > 0) {
    lineas.push("### Páginas sin datos", "", "| Slug | Resultado | Error |", "|---|---|---|");
    for (const e of r.errores) lineas.push(`| ${e.slug} | ${e.resultado} | ${celda(e.error)} |`);
    lineas.push("");
  }

  lineas.push("## (a) Etiquetas y categoría de la base", "", "Páginas en que aparece cada etiqueta (normalizada) y, de esas, cuántas tienen cada categoría en la base (una página partida cuenta en cada una).", "", "| Etiqueta | Páginas | Categorías en la base |", "|---|---|---|");
  for (const [etiqueta, e] of porFrecuencia(Object.entries(r.etiquetas), (x) => x.paginas)) {
    const cats = porFrecuencia(Object.entries(e.categorias), (n) => n).map(([c, n]) => `${c} ${n}`).join(", ");
    lineas.push(`| \`${celda(etiqueta)}\` | ${e.paginas} | ${cats} |`);
  }

  lineas.push("", "## (b) Títulos de sección con «Entidades» o «Bancos»", "", "Líneas de hasta 80 caracteres de la letra chica que contienen esas palabras.", "", "| Línea | Páginas |", "|---|---|");
  for (const [titulo, n] of porFrecuencia(Object.entries(r.titulos), (x) => x)) lineas.push(`| ${celda(titulo)} | ${n} |`);

  lineas.push("", "### Línea que cierra la lista de entidades", "", "| Primera línea después de la lista | Veces |", "|---|---|");
  for (const [cierre, n] of porFrecuencia(Object.entries(r.cierres), (x) => x)) lineas.push(`| ${celda(cierre)} | ${n} |`);

  lineas.push("", "## (c) Valores de los campos estructurados", "");
  for (const [campo, valores] of Object.entries(r.valores).sort(([a], [b]) => a.localeCompare(b))) {
    lineas.push(`- \`${campo}\`: ${porFrecuencia(Object.entries(valores), (n) => n).map(([v, n]) => `\`${v}\` ${n}`).join(", ")}`);
  }
  lineas.push("", "### Renglones de la tarjeta que no son «N% de reintegro» (sin contar el primero)", "");
  const renglones = porFrecuencia(Object.entries(r.renglones), (n) => n);
  if (renglones.length === 0) lineas.push("Ninguno.");
  else lineas.push("| Renglón | Veces |", "|---|---|", ...renglones.map(([t, n]) => `| ${celda(t)} | ${n} |`));
  lineas.push("", "### `refund_caps.offer_caps` no vacío", "");
  if (r.topesPorOferta.length === 0) lineas.push("Ninguna página.");
  else lineas.push("| Slug | Topes (recortado) |", "|---|---|", ...r.topesPorOferta.map((t) => `| ${t.slug} | \`${celda(t.topes)}\` |`));

  lineas.push("", "## (d) Ítems de las secciones de entidades", "", "Cómo resuelve cada ítem contra el catálogo de la tabla `bancos` (nombre entero normalizado) y los alias de `bancos-alias.ts`. En los que no resuelven, «Candidato» es el banco del catálogo que queda al sacar «Banco», «Billetera», «S.A.» y los paréntesis: **es una sugerencia para revisar, no un alias**.", "", "| Ítem | Veces | Resuelve | Banco / candidato |", "|---|---|---|---|");
  const orden = { no_resuelve: 0, alias: 1, catalogo: 2 } as const;
  const items = Object.values(r.items).sort((a, b) => orden[a.resolucion] - orden[b.resolucion] || b.veces - a.veces || a.texto.localeCompare(b.texto));
  for (const i of items) lineas.push(`| ${celda(i.texto)} | ${i.veces} | ${i.resolucion} | ${i.banco ?? "—"} |`);

  lineas.push("", "## Páginas sin «Play Digital S.A.» en la letra chica (organizadas por un banco)", "", "| Slug | Bancos en la base | Etiquetas |", "|---|---|---|");
  for (const o of r.organizadasPorBanco) lineas.push(`| ${o.slug} | ${celda(o.bancosEnLaBase.join(", "))} | ${celda(o.etiquetas.join(", "))} |`);
  lineas.push("");
  return lineas.join("\n");
}

/** Los slugs de las filas activas, cada uno con sus filas, en orden. */
export function filasPorSlug(filas: readonly FilaPromocion[]): Map<string, FilaPromocion[]> {
  const porSlug = new Map<string, FilaPromocion[]>();
  for (const f of filas) {
    if (f.dada_de_baja_en !== null || f.fuente_id === null) continue;
    const slug = slugBase(f.fuente_id);
    const lista = porSlug.get(slug) ?? [];
    lista.push(f);
    porSlug.set(slug, lista);
  }
  return porSlug;
}

/* v8 ignore start */
async function main(argv: readonly string[]): Promise<void> {
  const { valores } = parsearArgumentos(argv);
  const { url, clave } = leerEntorno(process.env);
  const base = crearClienteSupabase(url, clave);
  await comprobarAcceso(base);
  const catalogo = (await base.leerBancos()).map((b) => ({ id: b.id, name: b.nombre }));
  const porSlug = filasPorSlug(await base.leerPromociones());
  const entradas: EntradaRelevamiento[] = [];
  if (valores.desde !== undefined) {
    const guardadas = new Map(
      readdirSync(valores.desde)
        .filter((f) => f.endsWith(".json"))
        .map((f) => {
          const l = JSON.parse(readFileSync(join(valores.desde!, f), "utf8")) as LecturaDePagina;
          return [l.slug, l] as const;
        }),
    );
    for (const [slug, filas] of porSlug) {
      const lectura = guardadas.get(slug);
      if (lectura !== undefined) entradas.push({ slug, filas, lectura });
    }
  } else {
    const cliente = crearClientePaginas({
      fetch,
      pausaMs: 1200,
      esperar: (ms) => new Promise((resolver) => setTimeout(resolver, ms)),
      hoy: hoyEnArgentina(),
    });
    const reglas = await cliente.robots();
    if (!reglas.permitido("/promos/")) throw new Error("robots.txt prohíbe /promos/ para VueltoBot: no se pide nada");
    if (valores.guardar !== undefined) mkdirSync(valores.guardar, { recursive: true });
    let i = 0;
    for (const [slug, filas] of porSlug) {
      const lectura: LecturaDePagina = reglas.permitido(`/promos/${slug}`)
        ? await cliente.pagina(slug)
        : { slug, resultado: "no_se_pudo_leer", pagina: null, error: "prohibida por robots.txt" };
      entradas.push({ slug, filas, lectura });
      if (valores.guardar !== undefined) writeFileSync(join(valores.guardar, `${slug}.json`), JSON.stringify(lectura));
      console.error(`${++i}/${porSlug.size}\t${lectura.resultado}\t${slug}`);
    }
  }
  const relevamiento = relevar(entradas, catalogo);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);
  console.log(relevamientoAMarkdown(relevamiento, { fecha: hoyEnArgentina(), base: local ? "local" : "alojada (producción)" }));
}

ejecutarComoScript(import.meta.url, () => main(process.argv.slice(2)));
/* v8 ignore stop */
