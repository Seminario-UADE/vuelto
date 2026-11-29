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
 * `robots.txt`, y las mapea con reglas fijas (`mapear-pagina.ts`). Con `--comparar` no escribe nada:
 * mide cuántas filas activas de la base reproduce y emite el reporte de FR-024. Las dos fuentes nunca
 * se combinan en una corrida.
 *
 * Lo que no se puede representar se descarta solo, con su motivo en el resumen. Sale con
 * código 1 si algo quedó sin leer (un detalle que falló, un formato que el mapeo no
 * reconoce) o si el resguardo frenó la escritura: GitHub avisa por mail al que mantiene
 * el repo. La base queda con lo de la corrida anterior hasta que la siguiente funcione.
 */
import { appendFileSync } from "node:fs";
import { CATEGORIAS_MODO } from "@vuelto/motor";
import { comparar as compararConLaBase, reporteAMarkdown } from "./comparar.ts";
import type { ReporteComparacion } from "./comparar.ts";
import { aFila } from "./filas.ts";
import { BARRIDO_POR_DEFECTO, actualizarRegistro, inexistentesParaBaja, paginasAPedir } from "./descubrir.ts";
import type { MotivoDePedido } from "./descubrir.ts";
import { URL_SITEMAP, URL_SITEMAP_DESTACADAS, bajarSitemap } from "./sitemap.ts";
import { intentarMapearPagina, opcionesDePagina } from "./mapear-pagina.ts";
import { ejecutarComoScript, hoyEnArgentina, parsearArgumentos } from "./args.ts";
import { esObjeto, jsonCanonico } from "./crudo.ts";
import { slugBase } from "./ids.ts";
import { listarCandidatas } from "./listado.ts";
import type { ResumenListado } from "./listado.ts";
import { CADENAS_VIGILADAS, cadenasDe } from "./listado.ts";
import { intentarMapear } from "./mapear.ts";
import { crearClienteMODO, urlDetalle } from "./modo.ts";
import type { ClienteMODO } from "./modo.ts";
import { crearClientePaginas, urlDePagina } from "./paginas-modo.ts";
import type { ClientePaginas, PedidosPorSuperficie } from "./paginas-modo.ts";
import { SIN_ESCRIBIR, comprobarAcceso, crearClienteSupabase, leerEntorno, publicar } from "./publicar.ts";
import type { ClienteBase, Cosecha, ResultadoPublicacion, ResumenPublicacion } from "./publicar.ts";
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

  const cosecha: Cosecha = { bancos, capturas: [], publicables: [], slugsSinDatos: new Set(), paginas: [] };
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

const retenidoPorCompras = (slug: string): string =>
  `No se escribió ${slug}: cambian sus fuente_id y una fila que se daría de baja tiene compras este mes (FR-018).`;

/** 1 si algo quedó sin leer o la publicación se frenó; 0 si no. Un descarte no es un error. */
export function codigoDeSalida(resumen: ResumenCosecha, publicacion: Pick<ResultadoPublicacion, "ok" | "retenidosPorCompras">): number {
  return !publicacion.ok || publicacion.retenidosPorCompras.length > 0 || resumen.detalleConError.length > 0 || resumen.formatoDesconocido.length > 0 ? 1 : 0;
}

/**
 * Por qué la corrida sale con código 1, una línea por motivo. Vacía si salió bien. Se imprime al
 * final de todo: el motivo no tiene que quedar perdido entre cientos de líneas de descartes.
 */
export function motivosDeFalla(
  resumen: ResumenCosecha,
  publicacion: Pick<ResultadoPublicacion, "ok" | "motivo" | "retenidosPorCompras">,
): string[] {
  const motivos: string[] = [];
  if (!publicacion.ok) motivos.push(publicacion.motivo ?? "La publicación se frenó sin informar el motivo.");
  for (const s of publicacion.retenidosPorCompras) motivos.push(retenidoPorCompras(s));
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
  publicacion: Pick<ResultadoPublicacion, "ok" | "motivo" | "resumen" | "retenidosPorCompras">,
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

export interface OpcionesDeLaCorrida {
  aplicar: boolean;
  pausaMs: number;
  fuente: Fuente;
  comparar: boolean;
  /** Páginas del barrido lento por corrida (FR-008, FR-009). Solo con `--fuente paginas`. */
  barrido: number;
}

export function opcionesDeArgumentos(argv: readonly string[]): OpcionesDeLaCorrida {
  const { valores, banderas } = parsearArgumentos(argv, ["aplicar", "comparar"]);
  const pausaMs = valores["pausa-ms"] === undefined ? PAUSA_POR_DEFECTO_MS : Number(valores["pausa-ms"]);
  if (!Number.isFinite(pausaMs) || pausaMs < 1000) {
    throw new Error("--pausa-ms tiene que ser un número de al menos 1000 (RNF-13: scraping respetuoso)");
  }
  // `--fuente` sin valor llega como bandera: es un error, no la fuente por defecto.
  const fuente = banderas.includes("fuente") ? null : (valores.fuente ?? "api");
  if (!esFuente(fuente)) throw new Error(`--fuente tiene que ser ${FUENTES.join(" o ")}`);
  const aplicar = banderas.includes("aplicar");
  const comparar = banderas.includes("comparar");
  if (comparar && fuente !== "paginas") throw new Error("--comparar va solo con --fuente paginas");
  if (comparar && aplicar) throw new Error("--comparar no escribe nada: no se combina con --aplicar");
  // `--barrido` cambia cuántas páginas suma el barrido, nunca la pausa entre pedidos (FR-009).
  if (banderas.includes("barrido")) throw new Error("--barrido necesita un número (por ejemplo, --barrido 200)");
  const barrido = valores.barrido === undefined ? BARRIDO_POR_DEFECTO : Number(valores.barrido);
  if (!Number.isInteger(barrido) || barrido < 0) throw new Error("--barrido tiene que ser un entero de 0 o más");
  if (valores.barrido !== undefined && fuente !== "paginas") throw new Error("--barrido va solo con --fuente paginas");
  return { aplicar, pausaMs, fuente, comparar, barrido };
}

/** Los slugs de MODO de las filas activas de la base, sin repetir, en orden: los que la fuente de páginas revisa. */
export function slugsActivos(filas: readonly FilaPromocion[]): string[] {
  const slugs = new Set<string>();
  for (const f of filas) if (f.dada_de_baja_en === null && f.fuente_id !== null) slugs.add(slugBase(f.fuente_id));
  return [...slugs];
}

/** Lo que la fuente de páginas lee de la base para cosechar: el catálogo de bancos (FR-013) y las filas activas. */
export type BaseParaPaginas = Pick<ClienteBase, "leerBancos" | "leerPromociones" | "leerPaginas">;

export interface ResumenCosechaPaginas {
  paginas: number;
  resultados: Partial<Record<Estado, number>>;
  prohibidasPorRobots: string[];
  /** Filas que se publicarían (una promo partida cuenta varias). */
  publicables: number;
  descartes: Partial<Record<MotivoDescarte, number>>;
  detalleDescartes: Descarte[];
  /** Páginas que no se pudieron leer por un error de MODO (5xx, red, 429, formato de página): la corrida falla. */
  lecturaFallida: { slug: string; error: string }[];
  /** Promos con un campo que la tabla de equivalencias no contempla: hay que actualizar el mapeo. */
  formatoDesconocido: { slug: string; ruta: string }[];
  avisos: string[];
  /** Renglones de entidades y etiquetas que no resolvieron, con cuántas veces aparecieron (FR-013, FR-023). */
  bancosSinResolver: Record<string, number>;
  etiquetasSinResolver: Record<string, number>;
  /** Cuántas páginas se pidieron por cada motivo de FR-007; `null` si la corrida recibió la lista de slugs. */
  pedidosPorMotivo: Record<MotivoDePedido, number> | null;
  /** Slugs que dieron inexistente por segunda corrida seguida: sus filas se dan de baja (FR-022). */
  inexistentesDadosDeBaja: string[];
  /** Pedidos a MODO por superficie, con los reintentos aparte (FR-023, SC-005). */
  pedidosPorSuperficie: PedidosPorSuperficie;
  /** Control de las cadenas grandes por `comercio` (FR-023). */
  cadenas: Record<string, ControlDeCadenaPaginas>;
}

/** Una cadena vigilada en la corrida de páginas: filas activas en la base y filas que daría la corrida. */
export interface ControlDeCadenaPaginas {
  activasEnBase: number;
  publicables: number;
}

export interface OpcionesCosechaPaginas {
  /** Los slugs a pedir, sin descubrimiento ni sitemap (pruebas y corridas puntuales); `null` para FR-007. */
  slugs: readonly string[] | null;
  /** Páginas del barrido lento (FR-008). */
  barrido: number;
  /** Modo comparación: el sitemap no cuenta como nuevo y el registro no se escribe. */
  comparar: boolean;
  /** Instante ISO de la corrida, para `ultima_lectura_en`. */
  ahora: string;
}

export interface CosechaDePaginas {
  cosecha: Cosecha;
  /** Cada página pedida, en orden, ya clasificada (lo que necesita el registro de páginas). */
  lecturas: LecturaDePagina[];
  resumen: ResumenCosechaPaginas;
  /** Por qué cada slug no dio filas (descarte, formato o lectura), para el reporte de comparación. */
  motivoPorSlug: Map<string, string>;
}

const sumar = (cuenta: Record<string, number>, claves: readonly string[]): void => {
  for (const c of claves) cuenta[c] = (cuenta[c] ?? 0) + 1;
};

/**
 * La fuente de páginas, pasos 1 a 3 (spec 017, US1 y US2): lee `robots.txt` primero (si prohíbe
 * `/promos/` o el sitemap, lanza sin pedir nada más), pide la página de cada slug activo de la base,
 * la mapea con el catálogo de bancos de la base y valida cada promo. No escribe nada.
 *
 * Las páginas que pide salen del registro, del sitemap y de las destacadas (FR-007, `descubrir.ts`).
 * Un sitemap caído deja un aviso y la corrida sigue con las páginas conocidas.
 *
 * Una página que no se pudo leer o que no trae una promo no da de baja sus filas. Una que no existe,
 * tampoco la primera vez: la baja por inexistencia pide dos corridas seguidas (FR-022), y la cuenta
 * la lleva el registro de páginas, que vuelve en `cosecha.paginas` para que lo escriba `publicar`.
 */
export async function cosecharPaginas(
  cliente: ClientePaginas,
  base: BaseParaPaginas,
  hoy: string,
  opciones: Pick<OpcionesCosechaPaginas, "ahora"> & Partial<OpcionesCosechaPaginas>,
): Promise<CosechaDePaginas> {
  // `ahora` no tiene valor por defecto: el reloj entra siempre de afuera (ADR-009).
  const { slugs: listaDeSlugs = null, barrido = BARRIDO_POR_DEFECTO, comparar = false, ahora } = opciones;
  const reglas = await cliente.robots();
  if (!reglas.permitido("/promos/")) throw new Error("robots.txt prohíbe /promos/ para VueltoBot (o no se pudo leer): la corrida se frena sin escribir");
  if (!reglas.permitido(RUTA_SITEMAP)) throw new Error(`robots.txt prohíbe ${RUTA_SITEMAP} para VueltoBot: la corrida se frena sin escribir`);
  const catalogo: BancoCatalogo[] = (await base.leerBancos()).map((b) => ({ id: b.id, name: b.nombre }));
  const idsDeBancos = new Set(catalogo.map((b) => b.id));
  const registro = await base.leerPaginas();
  const filasDeLaBase = await base.leerPromociones();
  const activas = slugsActivos(filasDeLaBase);
  // Una página que dejó de traer su promo es un cambio de formato, no una URL que nunca fue promo,
  // si la promo está activa en la base o el registro la tiene vigente o por empezar (US4). También
  // si quedó «no se pudo leer» después de haber traído una promo (`fin_de_vigencia` solo se guarda
  // con una lectura buena): si no, el aviso duraría una sola corrida.
  const conPromoConocida = new Set([
    ...activas,
    ...registro
      .filter((f) => f.resultado === "vigente" || f.resultado === "por_empezar" || (f.resultado === "no_se_pudo_leer" && f.fin_de_vigencia !== null))
      .map((f) => f.slug),
  ]);
  const avisosDelDescubrimiento: string[] = [];
  let sitemap: string[] | null = null;
  let pedidosPorMotivo: Record<MotivoDePedido, number> | null = null;
  let slugs: readonly string[];
  if (listaDeSlugs !== null) {
    slugs = listaDeSlugs;
  } else {
    const bajarSlugs = async (url: string): Promise<{ slugs: string[]; completo: boolean } | null> => {
      const bajado = await bajarSitemap(cliente, url);
      if (!bajado.ok) {
        avisosDelDescubrimiento.push(bajado.error);
        return null;
      }
      avisosDelDescubrimiento.push(...bajado.avisos);
      return { slugs: bajado.slugs, completo: bajado.avisos.length === 0 };
    };
    const delSitemap = await bajarSlugs(URL_SITEMAP);
    sitemap = delSitemap?.slugs ?? null;
    const sitemapCompleto = delSitemap?.completo ?? false;
    const destacadas = (await bajarSlugs(URL_SITEMAP_DESTACADAS))?.slugs ?? null;
    const descubrimiento = paginasAPedir({ registro, sitemap, sitemapCompleto, destacadas, activas, barrido, comparar });
    avisosDelDescubrimiento.push(...descubrimiento.avisos);
    pedidosPorMotivo = descubrimiento.porMotivo;
    slugs = descubrimiento.pedidos.map((p) => p.slug);
  }
  const opcionesMapeo = opcionesDePagina({ categorias: CATEGORIAS_MODO.map((c) => c.id), hoy, catalogo });

  const cosecha: Cosecha = { bancos: null, capturas: [], publicables: [], slugsSinDatos: new Set(), paginas: [] };
  const slugsSinDatos = new Set<string>();
  const descartes: Descarte[] = [];
  const motivoPorSlug = new Map<string, string>();
  const lecturas: LecturaDePagina[] = [];
  const resumen: Omit<
    ResumenCosechaPaginas,
    "paginas" | "resultados" | "publicables" | "descartes" | "detalleDescartes" | "pedidosPorSuperficie" | "cadenas"
  > = {
    prohibidasPorRobots: [],
    lecturaFallida: [],
    formatoDesconocido: [],
    avisos: [...avisosDelDescubrimiento],
    bancosSinResolver: {},
    etiquetasSinResolver: {},
    pedidosPorMotivo,
    inexistentesDadosDeBaja: [],
  };
  const vistos = new Set<string>();
  /** Una promo que MODO ya no muestra como la conocemos: no se toca y la corrida falla (US4). */
  const marcarFormatoDesconocido = (slug: string, ruta: string, detalle: string): void => {
    slugsSinDatos.add(slug);
    motivoPorSlug.set(slug, "formato_desconocido");
    resumen.formatoDesconocido.push({ slug, ruta });
    descartes.push({ slug, motivo: "formato_desconocido", detalle });
  };

  for (const slug of slugs) {
    const prohibida = !reglas.permitido(`/promos/${slug}`);
    if (prohibida) resumen.prohibidasPorRobots.push(slug);
    let lectura = await cliente.pagina(slug);
    if (lectura.resultado === "no_es_promo" && conPromoConocida.has(slug)) {
      // contracts/pagina-promo.md: 200 sin objeto de promo en un slug activo es formato desconocido.
      // Queda «no se pudo leer»: se revisa mañana, no se da de baja y la corrida falla.
      const error = `La página ya no trae la promo: ${lectura.error ?? "sin detalle"}`;
      lectura = { ...lectura, resultado: "no_se_pudo_leer", error };
      marcarFormatoDesconocido(slug, "página sin objeto de promo", error);
      lecturas.push(lectura);
      continue;
    }
    lecturas.push(lectura);
    if (lectura.resultado === "terminada") {
      motivoPorSlug.set(slug, "terminada");
      continue;
    }
    if (lectura.pagina === null || (lectura.resultado !== "vigente" && lectura.resultado !== "por_empezar")) {
      // No se sabe si sigue vigente: sus filas no se tocan.
      slugsSinDatos.add(slug);
      motivoPorSlug.set(slug, lectura.resultado);
      if (lectura.resultado === "no_se_pudo_leer" && !prohibida) resumen.lecturaFallida.push({ slug, error: lectura.error ?? "sin detalle" });
      continue;
    }
    const origen = urlDePagina(slug);
    cosecha.capturas.push({ origen, contenido: jsonCanonico(lectura.pagina) });
    const intento = intentarMapearPagina(lectura.pagina, opcionesMapeo);
    if (!intento.ok) {
      marcarFormatoDesconocido(slug, intento.ruta, intento.ruta);
      continue;
    }
    const r = intento.resultado;
    descartes.push(...r.descartes);
    resumen.avisos.push(...r.avisos);
    sumar(resumen.bancosSinResolver, r.sinResolver.bancos);
    sumar(resumen.etiquetasSinResolver, r.sinResolver.etiquetas);
    if (r.descartes.length > 0) motivoPorSlug.set(slug, r.descartes[0]!.motivo);
    // Las partes de una promo se publican todas o ninguna, como con la API.
    const errores = r.promociones.flatMap((p) => {
      const propios = validarPromocion(p, idsDeBancos);
      if (vistos.has(p.fuenteId)) propios.push(`fuente-id: ${p.fuenteId} repetido en la corrida`);
      return propios.map((e) => `${p.fuenteId}: ${e}`);
    });
    if (errores.length > 0) {
      slugsSinDatos.add(slug);
      motivoPorSlug.set(slug, "no_publicable");
      descartes.push({ slug, motivo: "no_publicable", detalle: errores.join("; ") });
      continue;
    }
    for (const promocion of r.promociones) {
      vistos.add(promocion.fuenteId);
      cosecha.publicables.push({ promocion, origen });
    }
  }
  // El registro: lo que se vio en el sitemap y lo que dijo cada página. Dos lecturas seguidas que
  // dicen que la página no existe liberan sus filas para la baja (FR-022). La comparación no
  // escribe el registro ni da de baja nada, así que tampoco informa bajas.
  if (!comparar) {
    const paginas = actualizarRegistro({ registro, sitemap, lecturas, hoy, ahora });
    const bajas = [...inexistentesParaBaja(paginas, lecturas)].sort();
    for (const slug of bajas) slugsSinDatos.delete(slug);
    resumen.inexistentesDadosDeBaja = bajas;
    cosecha.paginas = paginas;
  }
  cosecha.slugsSinDatos = slugsSinDatos;
  return {
    cosecha,
    lecturas,
    motivoPorSlug,
    resumen: {
      ...resumen,
      paginas: lecturas.length,
      resultados: contarResultados(lecturas),
      publicables: cosecha.publicables.length,
      descartes: contarPorMotivo(descartes),
      detalleDescartes: descartes,
      pedidosPorSuperficie: cliente.pedidos(),
      cadenas: controlDeCadenas(filasDeLaBase, cosecha),
    },
  };
}

/** Por cada cadena vigilada, cuántas filas activas tiene en la base y cuántas daría la corrida (FR-023). */
export function controlDeCadenas(
  filas: readonly FilaPromocion[],
  cosecha: Pick<Cosecha, "publicables">,
): Record<string, ControlDeCadenaPaginas> {
  const cuenta = Object.fromEntries(CADENAS_VIGILADAS.map((c) => [c, { activasEnBase: 0, publicables: 0 }]));
  for (const f of filas) if (f.dada_de_baja_en === null) for (const c of cadenasDe(f.comercio)) cuenta[c]!.activasEnBase++;
  for (const { promocion } of cosecha.publicables) for (const c of cadenasDe(promocion.comercio)) cuenta[c]!.publicables++;
  return cuenta;
}

/** Hasta `n` claves de una cuenta, de la más a la menos frecuente, y cuántas quedaron afuera. */
function masFrecuentes(cuenta: Readonly<Record<string, number>>, n: number): string {
  const ordenadas = Object.entries(cuenta).sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1));
  if (ordenadas.length === 0) return "ninguno";
  const resto = ordenadas.length - n;
  return ordenadas.slice(0, n).map(([clave, veces]) => `${clave} (${veces})`).join(", ") + (resto > 0 ? ` y ${resto} más` : "");
}

/** Cuántos avisos se listan en el resumen; el resto queda en el registro de la corrida. */
const AVISOS_EN_EL_RESUMEN = 20;

/**
 * El resumen de la corrida de páginas en Markdown, para la página del job en GitHub Actions
 * (FR-023). `publicacion` es `null` en modo comparación, que no publica.
 */
export function resumenParaActionsPaginas(
  resumen: ResumenCosechaPaginas,
  publicacion: Pick<ResultadoPublicacion, "ok" | "motivo" | "resumen" | "retenidosPorCompras" | "aplicado"> | null,
  comparacion: ReporteComparacion | null,
): string {
  const motivos = motivosDeFallaPaginas(resumen, publicacion, comparacion);
  const superficies = resumen.pedidosPorSuperficie;
  const porMotivo = resumen.pedidosPorMotivo;
  const promos = publicacion?.resumen.promociones ?? null;
  const modo = publicacion === null ? "comparación, no escribe" : publicacion.aplicado ? "escribe" : "prueba, no escribe";
  const avisos = resumen.avisos.slice(0, AVISOS_EN_EL_RESUMEN);
  return [
    `## Ingesta de promociones (páginas públicas, ${modo}): ${motivos.length === 0 ? "salió bien" : "FALLÓ"}`,
    ...(motivos.length === 0 ? [] : ["", ...motivos.map((m) => `- ${m}`)]),
    "",
    "| Superficie | Pedidos | Reintentos |",
    "|---|---|---|",
    ...(["robots", "sitemaps", "paginas"] as const).map((k) => `| ${k} | ${superficies[k].pedidos} | ${superficies[k].reintentos} |`),
    "",
    porMotivo === null
      ? `- Páginas pedidas: ${resumen.paginas} (lista de slugs fija, sin descubrimiento)`
      : `- Páginas pedidas: ${resumen.paginas} · activas ${porMotivo.activa}, revisadas ${porMotivo.revision}, nuevas ${porMotivo.nueva}, destacadas ${porMotivo.destacada}, del barrido ${porMotivo.barrido}`,
    `- Resultado de las lecturas: ${lineasDe(resumen.resultados)}`,
    `- Prohibidas por robots.txt: ${resumen.prohibidasPorRobots.length}`,
    `- Filas publicables: ${resumen.publicables}`,
    promos === null
      ? "- Promociones: no se publica en modo comparación"
      : `- Promociones: ${promos.insertar} nuevas, ${promos.actualizar} cambiadas, ${promos.reactivar} reactivadas, ${promos.darDeBaja} bajas, ${promos.sinCambios} sin cambios`,
    `- Bajas por inexistencia (segunda corrida seguida): ${resumen.inexistentesDadosDeBaja.length === 0 ? "ninguna" : resumen.inexistentesDadosDeBaja.join(", ")}`,
    `- Descartadas al mapear: ${lineasDe(resumen.descartes)}`,
    `- Nombres de banco sin resolver: ${masFrecuentes(resumen.bancosSinResolver, 10)}`,
    `- Etiquetas sin resolver: ${masFrecuentes(resumen.etiquetasSinResolver, 10)}`,
    "",
    `### Avisos (${resumen.avisos.length})`,
    "",
    ...(avisos.length === 0 ? ["Ninguno."] : avisos.map((a) => `- ${a}`)),
    ...(resumen.avisos.length > avisos.length ? [`- … y ${resumen.avisos.length - avisos.length} más en el registro de la corrida`] : []),
    "",
    "| Cadena | Filas activas en la base | Filas de la corrida |",
    "|---|---|---|",
    ...Object.entries(resumen.cadenas).map(([cadena, c]) => `| ${cadena} | ${c.activasEnBase} | ${c.publicables} |`),
    "",
  ].join("\n");
}

/** Por qué la corrida de páginas sale con código 1, una línea por motivo. Vacía si salió bien. */
export function motivosDeFallaPaginas(
  resumen: ResumenCosechaPaginas,
  publicacion: Pick<ResultadoPublicacion, "ok" | "motivo" | "retenidosPorCompras"> | null,
  comparacion: ReporteComparacion | null,
): string[] {
  const motivos: string[] = [];
  if (publicacion !== null && !publicacion.ok) motivos.push(publicacion.motivo ?? "La publicación se frenó sin informar el motivo.");
  for (const s of publicacion?.retenidosPorCompras ?? []) motivos.push(retenidoPorCompras(s));
  for (const e of resumen.lecturaFallida) motivos.push(`No se pudo leer la página de ${e.slug}: ${e.error}`);
  for (const f of resumen.formatoDesconocido) motivos.push(`Formato desconocido en ${f.slug}: ${f.ruta} (hay que actualizar el mapeo)`);
  if (comparacion !== null && !comparacion.pasa) {
    motivos.push(`La comparación no pasa: ${comparacion.reproducidas} de ${comparacion.filasBase} filas reproducidas (umbral ${comparacion.umbral * 100} %) o una cadena vigilada sin cubrir.`);
  }
  return motivos;
}

/**
 * Las filas que daría la corrida, como quedarían en la base, para compararlas. La captura todavía no
 * tiene id: `captura_cruda_id` no se compara (FR-024).
 */
export function filasDeLaCosecha(cosecha: Cosecha): ReturnType<typeof aFila>[] {
  return cosecha.publicables.map(({ promocion }) => aFila(promocion, SIN_ESCRIBIR));
}

/** Cuántas páginas dieron cada resultado. */
function contarResultados(lecturas: readonly LecturaDePagina[]): Partial<Record<Estado, number>> {
  const cuenta: Partial<Record<Estado, number>> = {};
  for (const l of lecturas) cuenta[l.resultado] = (cuenta[l.resultado] ?? 0) + 1;
  return cuenta;
}

/* v8 ignore start */
/** Los motivos de falla al final del registro; en GitHub Actions, también como anotaciones (`::error::`). */
function avisarFallas(motivos: readonly string[]): void {
  const enActions = process.env.GITHUB_ACTIONS === "true";
  if (motivos.length > 0) console.log(`La corrida falló por ${motivos.length} motivo(s):`);
  for (const m of motivos) console.log(enActions ? `::error::${m}` : `  ${m}`);
}

async function mainPaginas({ pausaMs, aplicar, comparar, barrido }: OpcionesDeLaCorrida): Promise<void> {
  const { url, clave } = leerEntorno(process.env);
  const modo = comparar ? "comparación (no escribe)" : aplicar ? "se va a ESCRIBIR" : "modo de prueba (no escribe)";
  console.log(`Base: ${new URL(url).host} — fuente páginas públicas, ${modo}`);
  const clienteBase = crearClienteSupabase(url, clave);
  await comprobarAcceso(clienteBase);
  const cliente = crearClientePaginas({
    fetch,
    pausaMs,
    esperar: (ms) => new Promise((resolver) => setTimeout(resolver, ms)),
    hoy: hoyEnArgentina(),
  });
  const { cosecha, resumen, motivoPorSlug } = await cosecharPaginas(cliente, clienteBase, hoyEnArgentina(), {
    barrido,
    comparar,
    ahora: new Date().toISOString(),
  });
  for (const d of resumen.detalleDescartes) console.log(`  descartada\t${d.slug}\t${d.motivo}${d.detalle === null ? "" : `\t${d.detalle}`}`);
  const sinDetalle: Partial<ResumenCosechaPaginas> = { ...resumen };
  delete sinDetalle.detalleDescartes;

  if (comparar) {
    const reporte = compararConLaBase(await clienteBase.leerPromociones(), filasDeLaCosecha(cosecha), (slug) => motivoPorSlug.get(slug) ?? null);
    console.log(JSON.stringify({ cosecha: sinDetalle, comparacion: reporte }, null, 2));
    const motivos = motivosDeFallaPaginas(resumen, null, reporte);
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, resumenParaActionsPaginas(resumen, null, reporte));
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, reporteAMarkdown(reporte));
    }
    avisarFallas(motivos);
    console.log("No se escribió nada.");
    process.exitCode = motivos.length === 0 ? 0 : 1;
    return;
  }

  const publicacion = await publicar(cosecha, clienteBase, { aplicar, ahora: () => new Date().toISOString() });
  console.log(JSON.stringify({ cosecha: sinDetalle, publicacion }, null, 2));
  const motivos = motivosDeFallaPaginas(resumen, publicacion, null);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, resumenParaActionsPaginas(resumen, publicacion, null));
  avisarFallas(motivos);
  if (!publicacion.aplicado) console.log("No se escribió nada.");
  process.exitCode = motivos.length === 0 ? 0 : 1;
}

async function main(argv: readonly string[]): Promise<void> {
  const opciones = opcionesDeArgumentos(argv);
  const { aplicar, pausaMs, fuente } = opciones;
  // Con la fuente de páginas nunca se crea el cliente de la API (FR-001: no es respaldo).
  if (fuente === "paginas") return mainPaginas(opciones);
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
