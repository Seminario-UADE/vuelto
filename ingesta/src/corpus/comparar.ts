/**
 * Modo comparación (spec 017, FR-024, FR-025; formato en
 * `specs/017-ingesta-paginas-publicas/contracts/cli-y-reporte.md`).
 *
 * Mide, sin escribir nada, cuántas filas activas de la base reproduce el corpus armado con las páginas
 * públicas. La unidad es la fila (`fuente_id`). Una diferencia cuenta en contra aunque el valor nuevo
 * parezca más correcto: el reporte la muestra para leerla, y el umbral no se negocia por promo.
 */
import { normalizar } from "@vuelto/motor";
import type { FilaPromocion } from "./filas.ts";
import { slugBase } from "./ids.ts";
import { CADENAS_VIGILADAS, cadenasDe } from "./listado.ts";

/** El cambio de fuente pide al menos esta fracción de filas reproducidas (FR-025). */
export const UMBRAL_COMPARACION = 0.9;

/** Los 14 campos de FR-024. `titulo`, `fragmentos_fuente`, `captura_cruda_id` y `grupo_tope_id` no se comparan. */
const CAMPOS = [
  "banco_id",
  "categoria_id",
  "comercio",
  "porcentaje",
  "debito_redes",
  "credito_redes",
  "vigencia_desde",
  "vigencia_hasta",
  "dias",
  "tope_monto",
  "tope_periodo",
  "tope_alcance",
  "monto_minimo",
  "canal",
] as const satisfies readonly (keyof FilaPromocion)[];
type Campo = (typeof CAMPOS)[number];

const NUMERICOS: readonly Campo[] = ["porcentaje", "tope_monto", "monto_minimo"];
const CONJUNTOS: readonly Campo[] = ["debito_redes", "credito_redes", "dias"];

/** El valor de un campo listo para comparar: numeric como número, listas como conjunto ordenado, comercio normalizado. */
function valor(f: FilaPromocion, campo: Campo): unknown {
  const v = f[campo];
  if (v === null) return null;
  if (NUMERICOS.includes(campo)) return Number(v);
  if (CONJUNTOS.includes(campo)) return [...new Set(v as string[])].sort();
  if (campo === "comercio") return normalizar(v as string);
  return v;
}

export interface Distinta {
  fuenteId: string;
  campos: Campo[];
  base: Partial<Record<Campo, unknown>>;
  paginas: Partial<Record<Campo, unknown>>;
}

export interface ReporteComparacion {
  pasa: boolean;
  filasBase: number;
  reproducidas: number;
  /** `reproducidas / filasBase` en porcentaje (0 si no hay filas). */
  porcentaje: number;
  umbral: number;
  distintas: Distinta[];
  ausentes: { fuenteId: string; motivo: string }[];
  motivosDeAusencia: Record<string, number>;
  /** `fuente_id` que da el corpus nuevo y no están activos en la base. */
  nuevas: string[];
  /** Una entrada por cada cadena de `CADENAS_VIGILADAS`, aunque no tenga filas. */
  cadenas: Record<string, { filasBase: number; reproducidas: number }>;
}

/**
 * Compara las filas activas de la base con las que daría la corrida. `motivoDe(slug)` dice por qué un slug
 * no dio filas (un descarte, un formato desconocido, una lectura fallida), o `null`.
 */
export function comparar(
  base: readonly FilaPromocion[],
  nuevas: readonly FilaPromocion[],
  motivoDe: (slug: string) => string | null,
): ReporteComparacion {
  const activas = base.filter((f) => f.dada_de_baja_en === null && f.fuente_id !== null);
  const porId = new Map(nuevas.filter((f) => f.fuente_id !== null).map((f) => [f.fuente_id!, f]));
  const cadenas = Object.fromEntries(CADENAS_VIGILADAS.map((c) => [c, { filasBase: 0, reproducidas: 0 }]));
  const distintas: Distinta[] = [];
  const ausentes: ReporteComparacion["ausentes"] = [];
  let reproducidas = 0;
  for (const f of activas) {
    const id = f.fuente_id!;
    const deLaCadena = cadenasDe(f.comercio).map((c) => cadenas[c]!);
    for (const c of deLaCadena) c.filasBase++;
    const nueva = porId.get(id);
    if (nueva === undefined) {
      ausentes.push({ fuenteId: id, motivo: motivoDe(slugBase(id)) ?? "sin fila con ese fuente_id" });
      continue;
    }
    const campos = CAMPOS.filter((c) => JSON.stringify(valor(f, c)) !== JSON.stringify(valor(nueva, c)));
    if (campos.length > 0) {
      distintas.push({
        fuenteId: id,
        campos,
        base: Object.fromEntries(campos.map((c) => [c, valor(f, c)])),
        paginas: Object.fromEntries(campos.map((c) => [c, valor(nueva, c)])),
      });
      continue;
    }
    reproducidas++;
    for (const c of deLaCadena) c.reproducidas++;
  }
  const idsBase = new Set(activas.map((f) => f.fuente_id!));
  const motivosDeAusencia: Record<string, number> = {};
  for (const a of ausentes) motivosDeAusencia[a.motivo] = (motivosDeAusencia[a.motivo] ?? 0) + 1;
  const porcentaje = activas.length === 0 ? 0 : (reproducidas / activas.length) * 100;
  const cadenasCubiertas = Object.values(cadenas).every((c) => c.filasBase === 0 || c.reproducidas > 0);
  return {
    pasa: activas.length > 0 && porcentaje >= UMBRAL_COMPARACION * 100 && cadenasCubiertas,
    filasBase: activas.length,
    reproducidas,
    porcentaje,
    umbral: UMBRAL_COMPARACION,
    distintas,
    ausentes,
    motivosDeAusencia,
    nuevas: [...porId.keys()].filter((id) => !idsBase.has(id)).sort(),
    cadenas,
  };
}

const coma = (n: number): string => n.toFixed(1).replace(".", ",");
const celda = (v: unknown): string => JSON.stringify(v ?? null).replace(/\|/g, "\\|");

/** El reporte en Markdown, para `GITHUB_STEP_SUMMARY`. */
export function reporteAMarkdown(r: ReporteComparacion): string {
  const motivos = Object.entries(r.motivosDeAusencia)
    .sort(([, a], [, b]) => b - a)
    .map(([m, n]) => `${m}: ${n}`)
    .join(", ");
  return [
    `## Comparación páginas públicas contra la base: ${r.pasa ? "PASA" : "NO PASA"}`,
    "",
    `- Filas activas en la base: ${r.filasBase}`,
    `- Reproducidas: ${r.reproducidas} (${coma(r.porcentaje)} %), umbral ${r.umbral * 100} %`,
    `- Distintas: ${r.distintas.length} · Ausentes: ${r.ausentes.length} (por motivo: ${motivos || "ninguno"}) · Nuevas: ${r.nuevas.length}`,
    "",
    "| Cadena | Filas en la base | Reproducidas |",
    "|---|---|---|",
    ...Object.entries(r.cadenas).map(([c, n]) => `| ${c} | ${n.filasBase} | ${n.reproducidas} |`),
    "",
    "### Distintas",
    "",
    "| fuente_id | Campos | Base | Páginas |",
    "|---|---|---|---|",
    ...r.distintas.flatMap((d) => d.campos.map((c) => `| ${d.fuenteId} | ${c} | ${celda(d.base[c])} | ${celda(d.paginas[c])} |`)),
    "",
    "### Ausentes",
    "",
    "| fuente_id | Motivo |",
    "|---|---|",
    ...r.ausentes.map((a) => `| ${a.fuenteId} | ${a.motivo} |`),
    "",
  ].join("\n");
}
