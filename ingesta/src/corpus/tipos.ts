/**
 * Tipos de la ingesta automática de promociones de MODO (issue #35, ADR-011).
 *
 * Regla (constitución §III): un dato ausente es `null` explícito, nunca un
 * campo opcional. En este archivo no hay ningún `?:`.
 */
import type { Promocion } from "@vuelto/motor";

/**
 * Por qué una promo vigente de MODO no se publica. Conjunto cerrado: la ingesta
 * descarta sola, sin cola de revisión (ADR-005), y deja el motivo en el registro
 * de la corrida.
 */
export const MOTIVOS_DESCARTE = [
  "banco_no_determinado",
  "nivel_de_cliente",
  "transversal",
  "no_es_reintegro",
  "tope_no_representable",
  "vencida_en_la_fuente",
  "detalle_inexistente",
  "formato_desconocido",
  "no_publicable",
  /** Ninguna etiqueta de la página da una categoría de Vuelto (spec 017, FR-014). */
  "categoria_no_determinada",
  /** La página existe pero no trae una promo (spec 017, US4): nunca se publicó. */
  "no_es_promo",
  "otro",
] as const;

export type MotivoDescarte = (typeof MOTIVOS_DESCARTE)[number];

/** Una `Promocion` del motor sin `id` (se calcula de la clave natural) más su trazabilidad. */
export interface PromocionIngestada extends Omit<Promocion, "id"> {
  /** Clave natural en la tabla: slug de MODO, con sufijo `#…` si la promo se parte. */
  fuenteId: string;
  /** `{ ruta del campo en Promocion: de dónde sale | null }`. */
  fragmentosFuente: Record<string, string | null>;
}

/** Una promo vigente que la corrida no publica, con el motivo. */
export interface Descarte {
  slug: string;
  motivo: MotivoDescarte;
  detalle: string | null;
}

/** Un banco del catálogo de MODO (`GET /promos/api/rewards/banks`), lo que usa la ingesta. */
export interface BancoCatalogo {
  id: string;
  name: string;
}

/** Todas las promos de la ingesta son de MODO: `manual` queda para otra fuente, no para esta. */
export const FUENTE_INGESTA = "modo" as const satisfies Promocion["fuente"];

/**
 * Lo que la ingesta saca de la página pública de una promo (`/promos/<slug>`, spec 017, R1). Cada
 * campo es el objeto de MODO tal cual, salvo la letra chica, que pasa a texto plano con un salto de
 * línea por bloque (`<p>`, `<li>`, `<br>`). Sin campos opcionales: lo ausente es `null` o `[]`.
 */
export interface PaginaPromo {
  /** `promotion.promotion`: nombre, estado, fechas, días y canal. */
  promocion: Record<string, unknown>;
  /** `promotion.trigger_params`: redes, monto mínimo y tope. */
  disparo: Record<string, unknown>;
  /** `promotion.refund_caps.offer_caps`; `[]` si no viene. */
  topesPorOferta: unknown[];
  /** `promotion.card`: tipo y renglones de la tarjeta (comercio, porcentaje). */
  tarjeta: Record<string, unknown>;
  /** `promotion.meta.search_tags`, solo los textos; `[]` si no viene. */
  etiquetas: string[];
  /** La letra chica (`sections.tyc`) en texto plano; `null` si la página no la trae. */
  letraChica: string | null;
}

/**
 * Cómo quedó una página en el registro `paginas_modo` (data-model.md). `vista_sin_leer` es una URL
 * del sitemap que todavía no se pidió.
 */
export const ESTADOS_PAGINA = [
  "vigente",
  "por_empezar",
  "terminada",
  "inexistente",
  "no_es_promo",
  "no_se_pudo_leer",
  "vista_sin_leer",
] as const;

export type Estado = (typeof ESTADOS_PAGINA)[number];

/** El resultado de pedir la página de un slug. */
export interface LecturaDePagina {
  slug: string;
  resultado: Estado;
  /** La promo extraída; `null` si la página no se pudo leer o no es una promo. */
  pagina: PaginaPromo | null;
  /** Por qué no hay `pagina`, para el resumen de la corrida; `null` si se leyó bien. */
  error: string | null;
}
