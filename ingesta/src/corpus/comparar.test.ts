import { describe, expect, it } from "vitest";
import { UMBRAL_COMPARACION, comparar, reporteAMarkdown } from "./comparar.ts";
import { aFila, type FilaPromocion } from "./filas.ts";
import { promocion } from "./test/fabricas.ts";
import type { PromocionIngestada } from "./tipos.ts";

const fila = (p: Partial<PromocionIngestada>, cambios: Partial<FilaPromocion> = {}): FilaPromocion => ({
  ...aFila(promocion(p), "captura-vieja"),
  ...cambios,
});
const sinMotivo = () => null;

describe("comparar (FR-024, FR-025)", () => {
  it("la unidad es la fila por fuente_id: misma fila en los dos lados es reproducida", () => {
    const r = comparar([fila({ fuenteId: "a" })], [fila({ fuenteId: "a" })], sinMotivo);
    expect(r).toMatchObject({ filasBase: 1, reproducidas: 1, distintas: [], ausentes: [], nuevas: [], pasa: true });
  });

  it("titulo, fragmentos_fuente, captura_cruda_id y grupo_tope_id no se comparan", () => {
    const base = fila({ fuenteId: "a" });
    const nueva = fila(
      { fuenteId: "a", titulo: "Otro título", fragmentosFuente: { porcentaje: "x" } },
      { captura_cruda_id: "otra", grupo_tope_id: "modo:a" },
    );
    expect(comparar([base], [nueva], sinMotivo).reproducidas).toBe(1);
  });

  it("redes y días se comparan como conjuntos; comercio normalizado; numeric como texto es el mismo número", () => {
    const base = fila(
      { fuenteId: "a", tarjetas: { debito: ["visa", "master"], credito: [] }, vigencia: { desde: "2026-11-01", hasta: "2026-11-30", dias: ["vie", "lun"] } },
      { comercio: "Café  Martínez", porcentaje: "20.00", tope_monto: "10000.00" },
    );
    const nueva = fila(
      { fuenteId: "a", tarjetas: { debito: ["master", "visa"], credito: [] }, vigencia: { desde: "2026-11-01", hasta: "2026-11-30", dias: ["lun", "vie"] } },
      { comercio: "cafe martinez", porcentaje: 20, tope_monto: 10000 },
    );
    expect(comparar([base], [nueva], sinMotivo).reproducidas).toBe(1);
  });

  it.each([
    ["banco_id", { banco_id: "otro" }],
    ["categoria_id", { categoria_id: 2 }],
    ["comercio", { comercio: "Otro" }],
    ["porcentaje", { porcentaje: 25 }],
    ["debito_redes", { debito_redes: ["cabal"] }],
    ["credito_redes", { credito_redes: ["cabal"] }],
    ["vigencia_desde", { vigencia_desde: "2026-01-01" }],
    ["vigencia_hasta", { vigencia_hasta: "2027-12-31" }],
    ["dias", { dias: null }],
    ["tope_monto", { tope_monto: 1 }],
    ["tope_periodo", { tope_periodo: "semanal" }],
    ["tope_alcance", { tope_alcance: "compartido" }],
    ["monto_minimo", { monto_minimo: 5000 }],
    ["canal", { canal: "online" }],
  ] as const)("una diferencia en %s la hace distinta y la muestra", (campo, cambio) => {
    const r = comparar([fila({ fuenteId: "a" })], [fila({ fuenteId: "a" }, cambio as Partial<FilaPromocion>)], sinMotivo);
    expect(r.reproducidas).toBe(0);
    expect(r.distintas).toHaveLength(1);
    expect(r.distintas[0]!.campos).toEqual([campo]);
  });

  it("un fuente_id cambiado cuenta como ausente más nueva", () => {
    const r = comparar([fila({ fuenteId: "a#b-1" })], [fila({ fuenteId: "a" })], sinMotivo);
    expect(r.ausentes).toEqual([{ fuenteId: "a#b-1", motivo: "sin fila con ese fuente_id" }]);
    expect(r.nuevas).toEqual(["a"]);
  });

  it("una ausente lleva el motivo de su slug (descarte, formato, lectura)", () => {
    const r = comparar([fila({ fuenteId: "a#b-1" })], [], (slug) => (slug === "a" ? "categoria_no_determinada" : null));
    expect(r.ausentes).toEqual([{ fuenteId: "a#b-1", motivo: "categoria_no_determinada" }]);
    expect(r.motivosDeAusencia).toEqual({ categoria_no_determinada: 1 });
  });

  it(`pasa con ≥ ${UMBRAL_COMPARACION * 100} % y todas las cadenas vigiladas con filas en la base cubiertas`, () => {
    const base = Array.from({ length: 10 }, (_, i) => fila({ fuenteId: `p-${i}`, comercio: i === 0 ? "COTO" : "Otro" }));
    const nuevas = base.slice(0, 9).map((f) => ({ ...f }));
    const r = comparar(base, nuevas, sinMotivo);
    expect(r.porcentaje).toBe(90);
    expect(r.cadenas.Coto).toEqual({ filasBase: 1, reproducidas: 1 });
    expect(r.cadenas.Jumbo).toEqual({ filasBase: 0, reproducidas: 0 });
    expect(r.pasa).toBe(true);
  });

  it("89,9 % no pasa", () => {
    const base = Array.from({ length: 1000 }, (_, i) => fila({ fuenteId: `p-${i}` }));
    const r = comparar(base, base.slice(0, 899), sinMotivo);
    expect(r.porcentaje).toBeCloseTo(89.9, 5);
    expect(r.pasa).toBe(false);
  });

  it("una cadena vigilada con filas en la base y ninguna reproducida no pasa aunque el total supere el umbral", () => {
    const base = Array.from({ length: 20 }, (_, i) => fila({ fuenteId: `p-${i}`, comercio: i === 0 ? "Jumbo" : "Otro" }));
    const r = comparar(base, base.slice(1), sinMotivo);
    expect(r.porcentaje).toBe(95);
    expect(r.cadenas.Jumbo).toEqual({ filasBase: 1, reproducidas: 0 });
    expect(r.pasa).toBe(false);
  });

  it("solo cuentan las filas activas de la base", () => {
    const r = comparar([fila({ fuenteId: "a" }), fila({ fuenteId: "b" }, { dada_de_baja_en: "2026-10-01T00:00:00Z" })], [fila({ fuenteId: "a" })], sinMotivo);
    expect(r.filasBase).toBe(1);
  });

  it("sin filas en la base no pasa (no hay contra qué medir)", () => {
    expect(comparar([], [fila({ fuenteId: "a" })], sinMotivo).pasa).toBe(false);
  });
});

describe("reporteAMarkdown", () => {
  it("encabezado PASA / NO PASA, totales, tabla de cadenas, distintas y ausentes", () => {
    const r = comparar(
      [fila({ fuenteId: "a", comercio: "Coto" }), fila({ fuenteId: "b" }), fila({ fuenteId: "c" })],
      [fila({ fuenteId: "a", comercio: "Coto" }), fila({ fuenteId: "b" }, { canal: "online" }), fila({ fuenteId: "d" })],
      (slug) => (slug === "c" ? "banco_no_determinado" : null),
    );
    const md = reporteAMarkdown(r);
    expect(md).toContain("## Comparación páginas públicas contra la base: NO PASA");
    expect(md).toContain("- Filas activas en la base: 3");
    expect(md).toContain("- Reproducidas: 1 (33,3 %), umbral 90 %");
    expect(md).toContain("- Distintas: 1 · Ausentes: 1 (por motivo: banco_no_determinado: 1) · Nuevas: 1");
    expect(md).toContain("| Coto | 1 | 1 |");
    expect(md).toContain('| b | canal | "presencial" | "online" |');
    expect(md).toContain("| c | banco_no_determinado |");
  });
});
