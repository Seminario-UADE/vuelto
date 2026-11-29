/**
 * Qué páginas pide cada corrida y cómo queda después el registro `paginas_modo` (spec 017, US3,
 * FR-005 a FR-008, data-model.md). Funciones puras: el reloj entra como valor y no hay red ni base.
 *
 * Una corrida pide, sin repetir y en este orden (FR-007):
 *   (a) los slugs de las filas activas de la base;
 *   (b) los del registro que hay que revisar todos los días: vigente, por empezar, no se pudo leer,
 *       o inexistente una sola vez;
 *   (c) los del sitemap que el registro no conoce: las promos nuevas;
 *   (d) los destacados (`promos/sitemap-ai.xml`);
 *   (e) el lote del barrido lento (FR-008).
 *
 * En la primera corrida y en modo comparación, el sitemap no cuenta como nuevo: si no, la primera
 * corrida pediría las ~32.000 páginas. Esas URLs entran al barrido como «vista sin leer». La primera
 * corrida es la que todavía no vio nunca el sitemap, no la del registro vacío: si la primera corrida
 * tuvo el sitemap caído, el registro ya tiene las activas, y la siguiente sigue siendo «primera».
 */
import type { FilaPaginaModo } from "./filas.ts";
import type { Estado, LecturaDePagina } from "./tipos.ts";

/** Tamaño del lote del barrido lento por defecto (FR-008). */
export const BARRIDO_POR_DEFECTO = 200;

/** Lecturas seguidas que dieron inexistente para dar de baja la promo (FR-022, US4-4). */
export const INEXISTENTE_PARA_BAJA = 2;

/** Por qué una corrida pide una página: la letra de FR-007. */
export type MotivoDePedido = "activa" | "revision" | "nueva" | "destacada" | "barrido";

export interface Pedido {
  slug: string;
  motivo: MotivoDePedido;
}

export interface EntradaDescubrimiento {
  registro: readonly FilaPaginaModo[];
  /** Los slugs de `sitemap.xml` en orden, o `null` si no se pudo leer (la corrida sigue con lo conocido). */
  sitemap: readonly string[] | null;
  /**
   * `true` si el sitemap se leyó entero (un índice con un hijo caído no lo está). Solo un sitemap
   * completo saca de la revisión diaria a una promo que dejó de figurar (escenario 3).
   */
  sitemapCompleto: boolean;
  /** Los slugs de `promos/sitemap-ai.xml`, o `null` si no se pudo leer. */
  destacadas: readonly string[] | null;
  /** Los slugs de las filas activas de la base (`slugsActivos`). */
  activas: readonly string[];
  /** Cuántas páginas suma el barrido lento (`--barrido`). */
  barrido: number;
  /** Modo comparación: el sitemap no cuenta como nuevo, como en la primera corrida. */
  comparar: boolean;
}

export interface Descubrimiento {
  /** Las páginas a pedir, sin repetir, en el orden de FR-007. */
  pedidos: Pedido[];
  /** Cuántas por motivo, para el resumen de la corrida (FR-023). */
  porMotivo: Record<MotivoDePedido, number>;
  /** `true` si el sitemap no contó como nuevo (todavía no se vio nunca, o comparación). */
  primeraCorrida: boolean;
  avisos: string[];
}

/** ¿Este estado se revisa todos los días (FR-007 b)? */
export function seRevisaTodosLosDias(fila: Pick<FilaPaginaModo, "resultado" | "inexistente_seguidas">): boolean {
  switch (fila.resultado) {
    case "vigente":
    case "por_empezar":
    case "no_se_pudo_leer":
      return true;
    case "inexistente":
      return fila.inexistente_seguidas < INEXISTENTE_PARA_BAJA;
    default:
      return false;
  }
}

/** ¿El registro vio alguna vez el sitemap? Si no, la corrida es la primera (data-model.md). */
export function yaSeVioElSitemap(registro: readonly Pick<FilaPaginaModo, "primera_vez_en_sitemap">[]): boolean {
  return registro.some((f) => f.primera_vez_en_sitemap !== null);
}

/** Lo que el barrido lento ordena: lo que hace falta de una fila del registro o de una URL sin registro. */
type Candidata = Pick<FilaPaginaModo, "slug" | "resultado" | "orden_en_sitemap" | "ultima_lectura_en">;

/**
 * El orden del barrido lento (FR-008, data-model.md): primero las nunca pedidas por su orden en el
 * sitemap, después por la lectura más vieja; las que no son una promo, al final de la cola.
 */
function compararParaBarrido(a: Candidata, b: Candidata): number {
  const alFinal = (c: Candidata): number => (c.resultado === "no_es_promo" ? 1 : 0);
  if (alFinal(a) !== alFinal(b)) return alFinal(a) - alFinal(b);
  const nunca = (c: Candidata): number => (c.ultima_lectura_en === null ? 0 : 1);
  if (nunca(a) !== nunca(b)) return nunca(a) - nunca(b);
  // Como instantes, no como texto: Supabase devuelve `…+00:00` y la corrida escribe `….000Z`.
  const leida = (c: Candidata): number => (c.ultima_lectura_en === null ? 0 : Date.parse(c.ultima_lectura_en));
  if (leida(a) !== leida(b)) return leida(a) - leida(b);
  const orden = (c: Candidata): number => c.orden_en_sitemap ?? Number.MAX_SAFE_INTEGER;
  if (orden(a) !== orden(b)) return orden(a) - orden(b);
  return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
}

/** Las páginas que pide la corrida (FR-007), sin repetir. */
export function paginasAPedir(entrada: EntradaDescubrimiento): Descubrimiento {
  if (!Number.isInteger(entrada.barrido) || entrada.barrido < 0) throw new Error("El lote del barrido tiene que ser un entero ≥ 0");
  const porSlug = new Map(entrada.registro.map((f) => [f.slug, f]));
  const primeraCorrida = entrada.comparar || !yaSeVioElSitemap(entrada.registro);
  const enElSitemap = new Set(entrada.sitemap ?? []);
  // Escenario 3: una vigente o por empezar se revisa todos los días hasta que desaparece del sitemap.
  // Solo se cree un sitemap leído entero: uno parcial o caído no saca a nadie de la revisión diaria.
  const salioDelSitemap = (f: FilaPaginaModo): boolean =>
    entrada.sitemap !== null &&
    entrada.sitemapCompleto &&
    (f.resultado === "vigente" || f.resultado === "por_empezar") &&
    !enElSitemap.has(f.slug);
  const revisarHoy = (f: FilaPaginaModo): boolean => seRevisaTodosLosDias(f) && !salioDelSitemap(f);
  const avisos: string[] = [];
  if (entrada.sitemap === null) avisos.push("No se pudo leer sitemap.xml: la corrida sigue solo con las páginas conocidas.");
  if (entrada.destacadas === null) avisos.push("No se pudo leer promos/sitemap-ai.xml: la corrida sigue sin las destacadas.");

  const pedidos: Pedido[] = [];
  const elegidos = new Set<string>();
  const porMotivo: Record<MotivoDePedido, number> = { activa: 0, revision: 0, nueva: 0, destacada: 0, barrido: 0 };
  const pedir = (slug: string, motivo: MotivoDePedido): void => {
    if (elegidos.has(slug)) return;
    elegidos.add(slug);
    pedidos.push({ slug, motivo });
    porMotivo[motivo]++;
  };

  for (const slug of entrada.activas) pedir(slug, "activa");
  for (const fila of entrada.registro) if (revisarHoy(fila)) pedir(fila.slug, "revision");
  if (!primeraCorrida) for (const slug of entrada.sitemap ?? []) if (!porSlug.has(slug)) pedir(slug, "nueva");
  for (const slug of entrada.destacadas ?? []) pedir(slug, "destacada");

  // Barrido lento: lo que no se revisa todos los días. En la primera corrida, el sitemap entra acá
  // como «vista sin leer», con su posición del sitemap de hoy.
  const posicion = new Map((entrada.sitemap ?? []).map((slug, i) => [slug, i]));
  const candidatas: Candidata[] = entrada.registro
    .filter((f) => !revisarHoy(f))
    .map((f) => ({ ...f, orden_en_sitemap: posicion.get(f.slug) ?? f.orden_en_sitemap }));
  if (primeraCorrida) {
    for (const [slug, i] of posicion) {
      if (!porSlug.has(slug)) candidatas.push({ slug, resultado: "vista_sin_leer", orden_en_sitemap: i, ultima_lectura_en: null });
    }
  }
  candidatas.sort(compararParaBarrido);
  for (const c of candidatas) {
    if (porMotivo.barrido >= entrada.barrido) break;
    pedir(c.slug, "barrido");
  }
  return { pedidos, porMotivo, primeraCorrida, avisos };
}

export interface EntradaRegistro {
  registro: readonly FilaPaginaModo[];
  /** El sitemap de hoy en orden, o `null` si no se pudo leer (no se toca lo que dice el registro de él). */
  sitemap: readonly string[] | null;
  lecturas: readonly LecturaDePagina[];
  /** `YYYY-MM-DD` de la corrida, en Argentina. */
  hoy: string;
  /** Instante ISO de la corrida, para `ultima_lectura_en`. */
  ahora: string;
}

const mismaFila = (a: FilaPaginaModo, b: FilaPaginaModo): boolean =>
  a.primera_vez_en_sitemap === b.primera_vez_en_sitemap &&
  a.ultima_vez_en_sitemap === b.ultima_vez_en_sitemap &&
  a.orden_en_sitemap === b.orden_en_sitemap &&
  a.ultima_lectura_en === b.ultima_lectura_en &&
  a.resultado === b.resultado &&
  a.inexistente_seguidas === b.inexistente_seguidas &&
  a.fin_de_vigencia === b.fin_de_vigencia;

/** El `stop_date` de la página, si vino como fecha. */
function finDeVigencia(lectura: LecturaDePagina): string | null {
  const fin = lectura.pagina?.promocion.stop_date;
  return typeof fin === "string" && /^\d{4}-\d{2}-\d{2}/.test(fin) ? fin.slice(0, 10) : null;
}

/**
 * Cómo queda el registro después de la corrida: solo las filas nuevas o que cambiaron, ordenadas por
 * slug. No escribe: lo escribe `publicar`, y nunca en modo prueba ni en comparación (FR-010).
 *
 * Transiciones (data-model.md): una URL del sitemap que no estaba entra como `vista_sin_leer`; cada
 * lectura deja su resultado y su hora; `inexistente` suma una a `inexistente_seguidas` y cualquier
 * otro resultado la vuelve a 0 (dos corridas seguidas tienen que decir que no existe).
 */
export function actualizarRegistro(entrada: EntradaRegistro): FilaPaginaModo[] {
  const resultado = new Map<string, FilaPaginaModo>(entrada.registro.map((f) => [f.slug, { ...f }]));
  const nueva = (slug: string): FilaPaginaModo => ({
    slug,
    primera_vez_en_sitemap: null,
    ultima_vez_en_sitemap: null,
    orden_en_sitemap: null,
    ultima_lectura_en: null,
    resultado: "vista_sin_leer",
    inexistente_seguidas: 0,
    fin_de_vigencia: null,
  });

  (entrada.sitemap ?? []).forEach((slug, i) => {
    const fila = resultado.get(slug) ?? nueva(slug);
    fila.primera_vez_en_sitemap ??= entrada.hoy;
    fila.ultima_vez_en_sitemap = entrada.hoy;
    fila.orden_en_sitemap = i;
    resultado.set(slug, fila);
  });

  for (const lectura of entrada.lecturas) {
    const fila = resultado.get(lectura.slug) ?? nueva(lectura.slug);
    const estado: Estado = lectura.resultado;
    fila.resultado = estado;
    fila.ultima_lectura_en = entrada.ahora;
    fila.inexistente_seguidas = estado === "inexistente" ? fila.inexistente_seguidas + 1 : 0;
    fila.fin_de_vigencia = finDeVigencia(lectura) ?? fila.fin_de_vigencia;
    resultado.set(lectura.slug, fila);
  }

  const antes = new Map(entrada.registro.map((f) => [f.slug, f]));
  return [...resultado.values()]
    .filter((f) => {
      const previa = antes.get(f.slug);
      return previa === undefined || !mismaFila(previa, f);
    })
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
}

/**
 * Los slugs que dos lecturas seguidas dieron por inexistentes: sus filas se dan de baja (FR-022).
 * Recibe el registro ya actualizado con las lecturas de la corrida.
 */
export function inexistentesParaBaja(registroActualizado: readonly FilaPaginaModo[], lecturas: readonly LecturaDePagina[]): Set<string> {
  const leidasHoy = new Set(lecturas.filter((l) => l.resultado === "inexistente").map((l) => l.slug));
  return new Set(
    registroActualizado
      .filter((f) => leidasHoy.has(f.slug) && f.resultado === "inexistente" && f.inexistente_seguidas >= INEXISTENTE_PARA_BAJA)
      .map((f) => f.slug),
  );
}
