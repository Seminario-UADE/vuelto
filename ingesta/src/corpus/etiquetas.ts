/**
 * Categoría de una promo desde las etiquetas de búsqueda de su página (spec 017, R6, FR-014).
 *
 * Las tablas son catálogos revisados por una persona con la evidencia del relevamiento del
 * 2026-11-28 sobre 1.115 páginas de producción (`specs/017-ingesta-paginas-publicas/relevamiento.md`):
 * cada etiqueta está porque apareció en las páginas y la categoría que hoy tiene la fila en la base
 * (de la API) la respalda. Ninguna se deduce por parecido: la comparación es por etiqueta entera
 * normalizada. Una etiqueta que no está en ninguna tabla descarta la promo; nunca se adivina.
 */
import { claveComercio, normalizar } from "@vuelto/motor";
import type { MotivoDescarte } from "./tipos.ts";

/** Etiqueta normalizada → id de `CATEGORIAS_MODO`. */
export const ETIQUETAS_DE_CATEGORIA: Readonly<Record<string, number>> = {
  // 1 Supermercados (carnicerías, mayoristas y granjas: la base las tiene en Supermercados).
  supermercado: 1,
  supermercados: 1,
  super: 1,
  supers: 1,
  mercado: 1,
  mercados: 1,
  minimercados: 1,
  mayorista: 1,
  mayoristas: 1,
  carniceria: 1,
  carnicerias: 1,
  granja: 1,
  lacteos: 1,
  // 2 Gastronomía
  gastronomia: 2,
  gastro: 2,
  gastronomicos: 2,
  restaurante: 2,
  restaurantes: 2,
  resto: 2,
  restobar: 2,
  bar: 2,
  bares: 2,
  cafe: 2,
  cafeteria: 2,
  cafeterias: 2,
  heladeria: 2,
  heladerias: 2,
  helado: 2,
  panaderia: 2,
  pizzas: 2,
  parrilla: 2,
  empanadas: 2,
  // 3 Indumentaria
  indumentaria: 3,
  moda: 3,
  calzado: 3,
  // 4 Farmacias, Perfumerías y Peluquerías
  farmacia: 4,
  farmacias: 4,
  perfumeria: 4,
  perfumerias: 4,
  perfume: 4,
  peluquerias: 4,
  belleza: 4,
  // 5 Combustibles
  combustible: 5,
  nafta: 5,
  // 6 Deportes
  deporte: 6,
  deportes: 6,
  // 7 Hogar
  decoracion: 7,
  // 8 Automóviles
  automoviles: 8,
  // 10 Electro y Tecnología
  electro: 10,
  // 12 Mascotas
  mascota: 12,
  mascotas: 12,
  veterinarias: 12,
  agroveterinaria: 12,
  // 13 Jugueterías y Librerías («juguteria», con ese error, aparece en 3 páginas)
  jugueteria: 13,
  jugueterias: 13,
  juguteria: 13,
  juguete: 13,
  juguetes: 13,
  librerias: 13,
  // 14 Entretenimiento
  entretenimiento: 14,
  cines: 14,
  // Cadenas grandes con una sola categoría en todas sus filas de la base (decisión del 2026-11-28).
  coto: 1,
  jumbo: 1,
  disco: 1,
  vea: 1,
  changomas: 1,
  makro: 1,
  "la anonima": 1,
  "cooperativa obrera": 1,
  carrefour: 1,
  dia: 1,
  diarco: 1,
  havanna: 2,
  farmacity: 4,
  simplicity: 4,
  farmaplus: 4,
  "get the look": 4,
  getthelook: 4,
  juleriaque: 4,
  parfumerie: 4,
  farmaonline: 4,
  selma: 4,
  shell: 5,
  ypf: 5,
  axion: 5,
  megatlon: 6,
  fiter: 6,
  puppis: 12,
  zoocopet: 12,
};

/** Etiquetas normalizadas que no son de categoría y no descartan: días, canales, meses, redes, bancos sueltos. */
export const ETIQUETAS_CONOCIDAS: ReadonlySet<string> = new Set([
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
  "sabados",
  "domingos",
  "todos los dias",
  "todoslosdias",
  "presencial",
  "online",
  "presencialonline",
  "nfc",
  "reintegro",
  "adheridos",
  "banco",
  "cuotas",
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
  "visa",
  "master",
  "mastercard",
  "amex",
  "cabal",
  "modo",
  "bna",
  "banco nacion",
  "redcredicoop",
  "santafe",
  "entrerios",
  "sanjuan",
]);

/**
 * Formas conocidas que no son de categoría: porcentajes (`20`, `20%`), cuotas (`3csi`, `3 cuotas`),
 * `30off`, y los códigos de segmento de Macro que incluyen al cliente general (con `g`: `SEG_G`,
 * `SEG_GPS`, `SEG_GP`; su letra chica nombra la tarjeta «Clásica»).
 */
export const PATRONES_CONOCIDOS: readonly RegExp[] = [/^\d+%?$/, /^\d*\s?csi$/, /^\d+ cuotas$/, /^\d+off$/, /^seg_[a-z]*g[a-z]*$/];

/**
 * Etiquetas de un nivel de cliente: el perfil del usuario no lo distingue, así que la promo se
 * descarta con `nivel_de_cliente`. Los códigos de segmento de Macro sin `g` (`SEG_P`, `SEG_S`,
 * `SEG_E`, `SEG_SE`) son solo para Platinum, Selecta o Business.
 */
export const ETIQUETAS_DE_NIVEL: ReadonlySet<string> = new Set([
  "platinum",
  "black",
  "signature",
  "selecta",
  "infinite",
  "business",
  "preferencial",
  "premium",
  "unico",
  "exclusive",
  "payroll",
]);
const SEGMENTO_SIN_GENERAL = /^seg_[a-fh-z]+$/;

/**
 * Señales de un nivel de cliente en un texto de la página (nombre, descripción interna, renglones de la
 * tarjeta o de la sección de entidades): las de `mapear.ts` más «business» (45 tarjetas dicen «30% de
 * reintegro Business») y «preferencial». Es la única lista para la fuente de páginas; las etiquetas
 * suman además los códigos que solo aparecen como etiqueta (`ETIQUETAS_DE_NIVEL`).
 */
export const NIVEL_DE_CLIENTE = /selecta|\b(?:platinum|black|signature|infinite|business|preferencial|nivel\s*\d)\b/i;

/** Lo que la propia promo nombra y que vale como etiqueta conocida en esta corrida. */
export interface NombresPropios {
  slug: string;
  /** `card.content.row[0].text`, o `null` si la tarjeta no lo trae. */
  comercio: string | null;
  /** Nombres de banco del catálogo y de los alias (el texto, sin normalizar). */
  bancos: readonly string[];
}

export type CategoriasDeLaPagina =
  | { ok: true; categorias: number[] }
  | {
      ok: false;
      motivo: Extract<MotivoDescarte, "categoria_no_determinada" | "transversal" | "nivel_de_cliente">;
      detalle: string;
      /** Las etiquetas que no están en ninguna tabla, para el resumen de la corrida (FR-023). */
      desconocidas: string[];
    };

/** El largo mínimo de una etiqueta para aceptarla como parte del nombre del comercio (evita «res» dentro de «Restaurante»). */
const MINIMO_PARTE_DEL_COMERCIO = 4;

/** ¿La etiqueta es el comercio de la promo (`row[0]`) o un token del slug? */
function esNombrePropio(etiqueta: string, propios: NombresPropios, bancos: ReadonlySet<string>): boolean {
  const clave = claveComercio(etiqueta);
  if (clave === "") return false;
  if (bancos.has(clave)) return true;
  if (propios.slug.split("-").includes(clave)) return true;
  if (propios.comercio === null) return false;
  const comercio = claveComercio(propios.comercio);
  if (clave === comercio) return true;
  const palabras = new Set(normalizar(propios.comercio).split(/[^\p{L}\p{N}]+/u));
  if (etiqueta.split(" ").every((p) => palabras.has(p))) return true;
  return clave.length >= MINIMO_PARTE_DEL_COMERCIO && comercio.includes(clave);
}

/**
 * Las categorías de Vuelto que dan las etiquetas de una página. Hasta 3 categorías parten la promo;
 * más de 3 dan `transversal`; una etiqueta desconocida, o ninguna de categoría, da
 * `categoria_no_determinada` con las etiquetas en el detalle (FR-014).
 */
export function categoriasDeLasEtiquetas(etiquetas: readonly string[], propios: NombresPropios): CategoriasDeLaPagina {
  const normalizadas = [...new Set(etiquetas.map(normalizar).filter((e) => e !== ""))];
  const nivel = normalizadas.find((e) => ETIQUETAS_DE_NIVEL.has(e) || SEGMENTO_SIN_GENERAL.test(e));
  if (nivel !== undefined) {
    return { ok: false, motivo: "nivel_de_cliente", detalle: `La etiqueta «${nivel}» indica un nivel de cliente: el perfil no lo distingue.`, desconocidas: [] };
  }
  const bancos = new Set(propios.bancos.map(claveComercio));
  const categorias: number[] = [];
  const desconocidas: string[] = [];
  for (const e of normalizadas) {
    if (Object.hasOwn(ETIQUETAS_DE_CATEGORIA, e)) {
      const id = ETIQUETAS_DE_CATEGORIA[e]!;
      if (!categorias.includes(id)) categorias.push(id);
    } else if (!ETIQUETAS_CONOCIDAS.has(e) && !PATRONES_CONOCIDOS.some((p) => p.test(e)) && !esNombrePropio(e, propios, bancos)) {
      desconocidas.push(e);
    }
  }
  if (desconocidas.length > 0) {
    return { ok: false, motivo: "categoria_no_determinada", detalle: `Etiquetas sin categoría conocida: ${desconocidas.join(", ")}.`, desconocidas };
  }
  if (categorias.length === 0) {
    return {
      ok: false,
      motivo: "categoria_no_determinada",
      detalle: `Ninguna etiqueta da una categoría (${normalizadas.join(", ") || "sin etiquetas"}).`,
      desconocidas: [],
    };
  }
  if (categorias.length > 3) {
    return { ok: false, motivo: "transversal", detalle: `Las etiquetas dan ${categorias.length} categorías (${categorias.join(", ")}).`, desconocidas: [] };
  }
  return { ok: true, categorias: categorias.sort((a, b) => a - b) };
}
