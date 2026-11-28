/**
 * Ingesta automática de las promociones de MODO (issue #35, ADR-011). La corre todos
 * los días el workflow `ingesta.yml` de GitHub Actions; nadie revisa ni carga promos a mano.
 *
 *   node --env-file=supabase/.env ingesta/src/corpus/ingestar.ts            # prueba: no escribe
 *   node --env-file=supabase/.env ingesta/src/corpus/ingestar.ts --aplicar  # escribe
 *
 * 1. Lista las promos vigentes de MODO (todas las secciones de la web más el listado anterior).
 * 2. Baja el detalle de cada una y el catálogo de bancos.
 * 3. Mapea por código, sin modelo de lenguaje (constitución §III), y valida cada promo.
 * 4. Publica en Supabase: capturas crudas, promos nuevas o cambiadas, y bajas.
 *
 * Con `--fuente paginas` (spec 017, etapa A) lee las páginas públicas en vez de la API, respetando
 * `robots.txt`. Por ahora solo las pide y las clasifica: el mapeo y la publicación llegan con US2,
 * así que esa fuente todavía no escribe. Las dos fuentes nunca se combinan en una corrida.
 *
 * Lo que no se puede representar se descarta solo, con su motivo en el resumen. Sale con
 * código 1 si algo quedó sin leer (un detalle que falló, un formato que el mapeo no
 * reconoce) o si el resguardo frenó la escritura: GitHub avisa por mail al que mantiene
 * el repo. La base queda con lo de la corrida anterior hasta que la siguiente funcione.
 */
import { appendFileSync } from "node:fs";
import { CATEGORIAS_MODO } from "@vuelto/motor";
import { ejecutarComoScript, hoyEnArgentina, parsearArgumentos } from "./args.ts";
import { esObjeto, jsonCanonico } from "./crudo.ts";
import { slugBase } from "./ids.ts";
import { listarCandidatas } from "./listado.ts";
import type { ResumenListado } from "./listado.ts";
import { intentarMapear } from "./mapear.ts";
import { crearClienteMODO, urlDetalle } from "./modo.ts";
import type { ClienteMODO } from "./modo.ts";
import { crearClientePaginas } from "./paginas-modo.ts";
import type { ClientePaginas } from "./paginas-modo.ts";
import { comprobarAcceso, crearClienteSupabase, leerEntorno, publicar } from "./publicar.ts";
import type { Cosecha, ResumenPublicacion } from "./publicar.ts";
import type { FilaPromocion } from "./filas.ts";
import type { BancoCatalogo, Descarte, Estado, LecturaDePagina, MotivoDescarte } from "./tipos.ts";
import { validarPromocion } from "./validar.ts";

const PAUSA_POR_DEFECTO_MS = 1200;
/** De dónde se leen las promos (spec 017). Nunca se combinan en una corrida. */
export const FUENTES = ["api", "paginas"] as const;
export type Fuente = (typeof FUENTES)[number];
const esFuente = (x: string | null): x is Fuente => (FUENTES as readonly (string | null)[]).includes(x);
/** Ruta del sitemap que la fuente de páginas necesita poder leer (FR-002, US1 escenario 4). */
const RUTA_SITEMAP = "/sitemap.xml";

export interface ResumenCosecha {
  listado: ResumenListado;
  /** Filas que se publicarían (una promo partida por banco o categoría cuenta varias). */
  publicables: number;
  /** Cuántas promos se descartaron por cada motivo (solo los motivos que aparecieron). */
  descartes: Partial<Record<MotivoDescarte, number>>;
  /** Cada descarte, para buscar una promo puntual en el registro de la corrida. */
  detalleDescartes: Descarte[];
  /** Promos cuyo detalle falló (error de servidor o de red tras los reintentos): se reintentan mañana. */
  detalleConError: { slug: string; error: string }[];
  /** Promos con un campo que el mapeo no reconoce: hay que actualizar el mapeo. No se dan de baja. */
  formatoDesconocido: { slug: string; ruta: string }[];
  avisos: string[];
}

/** El catálogo de bancos de MODO: solo las entradas con id y nombre. */
export function leerCatalogo(crudo: readonly unknown[]): BancoCatalogo[] {
  const bancos = crudo
    .filter(esObjeto)
    .filter((b) => typeof b.id === "string" && typeof b.name === "string" && b.name.trim() !== "")
    .map((b) => ({ id: b.id as string, name: (b.name as string).trim() }));
  if (bancos.length === 0) throw new Error("El catálogo de bancos de MODO vino vacío");
  return bancos;
}

/**
 * Los slugs con los que una promo puede figurar en la base: el del listado y el del detalle (el `fuenteId`
 * sale de `detalle.slug`; si MODO los hiciera distintos, la protección contra la baja fallaría).
 */
const slugsDeLaPromo = (slugListado: string, detalle: unknown): string[] => {
  const delDetalle = esObjeto(detalle) && typeof detalle.slug === "string" && detalle.slug !== "" ? [slugBase(detalle.slug)] : [];
  return [slugListado, ...delDetalle];
};

const contarPorMotivo = (descartes: readonly Descarte[]): Partial<Record<MotivoDescarte, number>> => {
  const cuenta: Partial<Record<MotivoDescarte, number>> = {};
  for (const d of descartes) cuenta[d.motivo] = (cuenta[d.motivo] ?? 0) + 1;
  return cuenta;
};

/** Pasos 1 a 3: todo lo que se lee de MODO, mapeado y validado. No escribe nada. */
export async function cosechar(
  cliente: ClienteMODO,
  hoy: string,
): Promise<{ cosecha: Cosecha; resumen: ResumenCosecha }> {
  const categorias = CATEGORIAS_MODO.map((c) => c.id);
  const bancos = leerCatalogo(await cliente.bancos());
  const idsDeBancos = new Set(bancos.map((b) => b.id));
  const { candidatas, resumen: listado } = await listarCandidatas(cliente, categorias);

  const cosecha: Cosecha = { bancos, capturas: [], publicables: [], slugsSinDatos: new Set() };
  const slugsSinDatos = new Set<string>();
  const descartes: Descarte[] = [];
  const resumen: Omit<ResumenCosecha, "descartes" | "detalleDescartes"> = {
    listado,
    publicables: 0,
    detalleConError: [],
    formatoDesconocido: [],
    avisos: [],
  };
  const vistos = new Set<string>();

  for (const { slug, tarjeta } of candidatas) {
    let detalle: unknown;
    try {
      detalle = await cliente.detalle(slug);
    } catch (error) {
      // Un error de servidor que no se recupera en una promo no frena a las demás.
      slugsSinDatos.add(slug);
      resumen.detalleConError.push({ slug, error: error instanceof Error ? error.message : String(error) });
      continue;
    }
    if (detalle === null) {
      descartes.push({ slug, motivo: "detalle_inexistente", detalle: null });
      continue;
    }
    const origen = urlDetalle(slug);
    cosecha.capturas.push({ origen, contenido: jsonCanonico({ tarjeta, detalle }) });
    const intento = intentarMapear(
      { capturadoEl: hoy, url: origen, tarjeta, detalle },
      { categorias, hoy, catalogoBancos: bancos },
    );
    if (!intento.ok) {
      // Un formato que el mapeo no reconoce es una promo que no se pudo leer, no una promo que dejó de existir:
      // no se da de baja, igual que un detalle que falló (la baja la decide una lectura buena, no un cambio de MODO).
      for (const s of slugsDeLaPromo(slug, detalle)) slugsSinDatos.add(s);
      resumen.formatoDesconocido.push({ slug, ruta: intento.ruta });
      descartes.push({ slug, motivo: "formato_desconocido", detalle: intento.ruta });
      continue;
    }
    descartes.push(...intento.resultado.descartes);
    resumen.avisos.push(...intento.resultado.avisos);
    // Las partes de una promo se publican todas o ninguna: si una no pasa, el tope compartido quedaría a medias.
    const errores = intento.resultado.promociones.flatMap((p) => {
      const propios = validarPromocion(p, idsDeBancos);
      if (vistos.has(p.fuenteId)) propios.push(`fuente-id: ${p.fuenteId} repetido en la corrida`);
      return propios.map((e) => `${p.fuenteId}: ${e}`);
    });
    if (errores.length > 0) {
      // Que no pase la validación (un banco que salió del catálogo, un valor fuera de rango) tampoco la da de baja:
      // si estaba publicada, queda como estaba hasta que una lectura buena diga otra cosa.
      for (const s of slugsDeLaPromo(slug, detalle)) slugsSinDatos.add(s);
      for (const p of intento.resultado.promociones) slugsSinDatos.add(slugBase(p.fuenteId));
      descartes.push({ slug, motivo: "no_publicable", detalle: errores.join("; ") });
      continue;
    }
    for (const promocion of intento.resultado.promociones) {
      vistos.add(promocion.fuenteId);
      cosecha.publicables.push({ promocion, origen });
    }
  }
  cosecha.slugsSinDatos = slugsSinDatos;
  resumen.publicables = cosecha.publicables.length;
  return { cosecha, resumen: { ...resumen, descartes: contarPorMotivo(descartes), detalleDescartes: descartes } };
}

/** 1 si algo quedó sin leer o la publicación se frenó; 0 si no. Un descarte no es un error. */
export function codigoDeSalida(resumen: ResumenCosecha, publicacion: { ok: boolean }): number {
  return !publicacion.ok || resumen.detalleConError.length > 0 || resumen.formatoDesconocido.length > 0 ? 1 : 0;
}

/**
 * Por qué la corrida sale con código 1, una línea por motivo. Vacía si salió bien. Se imprime al
 * final de todo: el motivo no tiene que quedar perdido entre cientos de líneas de descartes.
 */
export function motivosDeFalla(resumen: ResumenCosecha, publicacion: { ok: boolean; motivo: string | null }): string[] {
  const motivos: string[] = [];
  if (!publicacion.ok) motivos.push(publicacion.motivo ?? "La publicación se frenó sin informar el motivo.");
  for (const e of resumen.detalleConError) motivos.push(`Falló el detalle de ${e.slug}: ${e.error}`);
  for (const f of resumen.formatoDesconocido) motivos.push(`Formato desconocido en ${f.slug}: ${f.ruta} (hay que actualizar el mapeo)`);
  return motivos;
}

const lineasDe = (cuenta: Readonly<Record<string, number>>): string =>
  Object.entries(cuenta)
    .sort(([, a], [, b]) => b - a)
    .map(([clave, n]) => `${clave}: ${n}`)
    .join(", ") || "ninguna";

/** El resumen de la corrida en Markdown, para la página del job en GitHub Actions. */
export function resumenParaActions(
  resumen: ResumenCosecha,
  publicacion: { ok: boolean; motivo: string | null; resumen: ResumenPublicacion },
): string {
  const { listado } = resumen;
  const p = publicacion.resumen.promociones;
  const motivos = motivosDeFalla(resumen, publicacion);
  return [
    motivos.length === 0 ? "## Ingesta de promociones: salió bien" : "## Ingesta de promociones: FALLÓ",
    ...(motivos.length === 0 ? [] : ["", ...motivos.map((m) => `- ${m}`)]),
    "",
    `- Candidatas del listado: ${listado.candidatas} (${listado.porEmpezar} todavía no empezaron)`,
    `- Filas publicables: ${resumen.publicables}`,
    `- Promociones: ${p.insertar} nuevas, ${p.actualizar} cambiadas, ${p.reactivar} reactivadas, ${p.darDeBaja} bajas, ${p.sinCambios} sin cambios`,
    `- Descartadas al mapear: ${lineasDe(resumen.descartes)}`,
    `- Descartadas en el listado por estado: ${lineasDe(listado.desglose.porEstado)}`,
    `- Descartadas en el listado por tipo: ${lineasDe(listado.desglose.porTipo)}`,
    `- Descartadas en el listado por categoría: ${lineasDe(listado.desglose.porCategoria)}`,
    "",
    "| Cadena | Candidatas | No vigentes | Otras descartadas |",
    "|---|---|---|---|",
    ...Object.entries(listado.cadenas).map(([cadena, c]) => `| ${cadena} | ${c.candidatas} | ${c.noVigentes} | ${c.otrasDescartadas} |`),
    "",
  ].join("\n");
}

/** Lo que se imprime al final: sin la lista de descartes uno por uno, que va aparte. */
export function informe(resumen: ResumenCosecha, publicacion: ResumenPublicacion): Record<string, unknown> {
  const cosecha: Partial<ResumenCosecha> = { ...resumen };
  delete cosecha.detalleDescartes;
  return { cosecha, publicacion };
}

export function opcionesDeArgumentos(argv: readonly string[]): { aplicar: boolean; pausaMs: number; fuente: Fuente } {
  const { valores, banderas } = parsearArgumentos(argv, ["aplicar"]);
  const pausaMs = valores["pausa-ms"] === undefined ? PAUSA_POR_DEFECTO_MS : Number(valores["pausa-ms"]);
  if (!Number.isFinite(pausaMs) || pausaMs < 1000) {
    throw new Error("--pausa-ms tiene que ser un número de al menos 1000 (RNF-13: scraping respetuoso)");
  }
  // `--fuente` sin valor llega como bandera: es un error, no la fuente por defecto.
  const fuente = banderas.includes("fuente") ? null : (valores.fuente ?? "api");
  if (!esFuente(fuente)) throw new Error(`--fuente tiene que ser ${FUENTES.join(" o ")}`);
  const aplicar = banderas.includes("aplicar");
  if (fuente === "paginas" && aplicar) {
    throw new Error("--fuente paginas todavía no publica (el mapeo de las páginas llega con US2): corré sin --aplicar");
  }
  return { aplicar, pausaMs, fuente };
}

/** Los slugs de MODO de las filas activas de la base, sin repetir, en orden: los que la fuente de páginas revisa. */
export function slugsActivos(filas: readonly FilaPromocion[]): string[] {
  const slugs = new Set<string>();
  for (const f of filas) if (f.dada_de_baja_en === null && f.fuente_id !== null) slugs.add(slugBase(f.fuente_id));
  return [...slugs];
}

/**
 * Pide, con la fuente de páginas, la página de cada slug (spec 017, US1). Lee `robots.txt` primero:
 * si prohíbe `/promos/` o el sitemap, lanza sin pedir nada más (escenario 4). Una página prohibida
 * queda `no_se_pudo_leer` sin pedirla y va a `prohibidasPorRobots` (escenario 5). No escribe nada.
 */
export async function cosecharPaginas(
  cliente: ClientePaginas,
  slugs: readonly string[],
): Promise<{ lecturas: LecturaDePagina[]; prohibidasPorRobots: string[] }> {
  const reglas = await cliente.robots();
  if (!reglas.permitido("/promos/")) throw new Error("robots.txt prohíbe /promos/ para VueltoBot (o no se pudo leer): la corrida se frena sin escribir");
  if (!reglas.permitido(RUTA_SITEMAP)) throw new Error(`robots.txt prohíbe ${RUTA_SITEMAP} para VueltoBot: la corrida se frena sin escribir`);
  const lecturas: LecturaDePagina[] = [];
  const prohibidasPorRobots: string[] = [];
  for (const slug of slugs) {
    if (!reglas.permitido(`/promos/${slug}`)) prohibidasPorRobots.push(slug);
    lecturas.push(await cliente.pagina(slug));
  }
  return { lecturas, prohibidasPorRobots };
}

/**
 * 1 si alguna página no se pudo leer por un error (5xx, red, 429, formato), como hoy un detalle
 * caído; 0 si no. Una página prohibida por `robots.txt` no hace fallar la corrida (va al resumen).
 */
export function codigoDeSalidaPaginas(cosecha: { lecturas: readonly LecturaDePagina[]; prohibidasPorRobots: readonly string[] }): number {
  const prohibidas = new Set(cosecha.prohibidasPorRobots);
  return cosecha.lecturas.some((l) => l.resultado === "no_se_pudo_leer" && !prohibidas.has(l.slug)) ? 1 : 0;
}

/** Cuántas páginas dieron cada resultado. */
function contarResultados(lecturas: readonly LecturaDePagina[]): Partial<Record<Estado, number>> {
  const cuenta: Partial<Record<Estado, number>> = {};
  for (const l of lecturas) cuenta[l.resultado] = (cuenta[l.resultado] ?? 0) + 1;
  return cuenta;
}

/* v8 ignore start */
async function mainPaginas(pausaMs: number): Promise<void> {
  const { url, clave } = leerEntorno(process.env);
  console.log(`Base: ${new URL(url).host} — fuente páginas públicas, modo de prueba (no escribe)`);
  const clienteBase = crearClienteSupabase(url, clave);
  await comprobarAcceso(clienteBase);
  const slugs = slugsActivos(await clienteBase.leerPromociones());
  const cliente = crearClientePaginas({
    fetch,
    pausaMs,
    esperar: (ms) => new Promise((resolver) => setTimeout(resolver, ms)),
    hoy: hoyEnArgentina(),
  });
  const cosecha = await cosecharPaginas(cliente, slugs);
  const { lecturas, prohibidasPorRobots } = cosecha;
  console.log(JSON.stringify({ paginas: lecturas.length, resultados: contarResultados(lecturas), prohibidasPorRobots }, null, 2));
  for (const l of lecturas) if (l.error !== null) console.log(`  ${l.resultado}\t${l.slug}\t${l.error}`);
  console.log("No se escribió nada.");
  process.exitCode = codigoDeSalidaPaginas(cosecha);
}

async function main(argv: readonly string[]): Promise<void> {
  const { aplicar, pausaMs, fuente } = opcionesDeArgumentos(argv);
  // Con la fuente de páginas nunca se crea el cliente de la API (FR-001: no es respaldo).
  if (fuente === "paginas") return mainPaginas(pausaMs);
  // El entorno y el acceso a la base se prueban antes de pedir nada a MODO: sin credenciales que
  // sirvan no tiene sentido bajar cientos de detalles.
  const { url, clave } = leerEntorno(process.env);
  console.log(`Base: ${new URL(url).host} — ${aplicar ? "se va a ESCRIBIR" : "modo de prueba (no escribe)"}`);
  const clienteBase = crearClienteSupabase(url, clave);
  await comprobarAcceso(clienteBase);
  const clienteMODO = crearClienteMODO({
    fetch,
    pausaMs,
    esperar: (ms) => new Promise((resolver) => setTimeout(resolver, ms)),
  });
  const { cosecha, resumen } = await cosechar(clienteMODO, hoyEnArgentina());
  const publicacion = await publicar(cosecha, clienteBase, {
    aplicar,
    ahora: () => new Date().toISOString(),
  });
  console.log(JSON.stringify(informe(resumen, publicacion.resumen), null, 2));
  console.log("Descartes:");
  for (const d of resumen.detalleDescartes) console.log(`  ${d.motivo}\t${d.slug}\t${d.detalle ?? ""}`);
  console.log(aplicar && publicacion.ok ? "Listo." : "No se escribió nada.");
  // Los motivos van al final y por la misma salida que el resto, para que queden a la vista en el registro.
  // `::error::` hace que GitHub Actions los muestre además como anotaciones de la corrida.
  const motivos = motivosDeFalla(resumen, publicacion);
  const enActions = process.env.GITHUB_ACTIONS === "true";
  if (motivos.length > 0) console.log(`La corrida falló por ${motivos.length} motivo(s):`);
  for (const m of motivos) console.log(enActions ? `::error::${m}` : `  ${m}`);
  const archivoDeResumen = process.env.GITHUB_STEP_SUMMARY;
  if (archivoDeResumen !== undefined && archivoDeResumen !== "") appendFileSync(archivoDeResumen, resumenParaActions(resumen, publicacion));
  process.exitCode = codigoDeSalida(resumen, publicacion);
}

ejecutarComoScript(import.meta.url, () => main(process.argv.slice(2)));
/* v8 ignore stop */
