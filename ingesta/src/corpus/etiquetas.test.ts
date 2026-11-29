import { CATEGORIAS_MODO, normalizar } from "@vuelto/motor";
import { describe, expect, it } from "vitest";
import {
  ETIQUETAS_CONOCIDAS,
  ETIQUETAS_DE_CATEGORIA,
  ETIQUETAS_DE_NIVEL,
  categoriasDeLasEtiquetas,
  type NombresPropios,
} from "./etiquetas.ts";

const propios = (datos: Partial<NombresPropios> = {}): NombresPropios => ({
  slug: "coto-noviembre26",
  comercio: "Coto",
  bancos: ["ICBC", "Galicia", "Banco Nación", "Banco Macro"],
  ...datos,
});

describe("tablas de etiquetas", () => {
  it("cada clave está normalizada y cada categoría existe en CATEGORIAS_MODO", () => {
    const ids = new Set(CATEGORIAS_MODO.map((c) => c.id));
    for (const [etiqueta, id] of Object.entries(ETIQUETAS_DE_CATEGORIA)) {
      expect(normalizar(etiqueta)).toBe(etiqueta);
      expect(ids.has(id as never)).toBe(true);
    }
    for (const e of [...ETIQUETAS_CONOCIDAS, ...ETIQUETAS_DE_NIVEL]) expect(normalizar(e)).toBe(e);
  });

  it("ninguna etiqueta está en dos tablas", () => {
    for (const e of Object.keys(ETIQUETAS_DE_CATEGORIA)) {
      expect(ETIQUETAS_CONOCIDAS.has(e)).toBe(false);
      expect(ETIQUETAS_DE_NIVEL.has(e)).toBe(false);
    }
    for (const e of ETIQUETAS_DE_NIVEL) expect(ETIQUETAS_CONOCIDAS.has(e)).toBe(false);
  });
});

describe("categoriasDeLasEtiquetas", () => {
  it("Coto: supermercado, con días, porcentaje y canal conocidos", () => {
    expect(categoriasDeLasEtiquetas(["coto", "supermercado", "martes", "presencial", "25%", "reintegro"], propios())).toEqual({
      ok: true,
      categorias: [1],
    });
  });

  it("compara sin mayúsculas ni acentos: «Gastronomía» y «SEG_GPS»", () => {
    const r = categoriasDeLasEtiquetas(["Gastronomía", "SEG_GPS", "Macro"], propios({ slug: "x-macro", comercio: "Bar" }));
    expect(r).toEqual({ ok: true, categorias: [2] });
  });

  it("una cadena grande de la tabla da su categoría sola (WICO no está: sale de «combustible»)", () => {
    expect(categoriasDeLasEtiquetas(["farmaplus", "15", "online", "martes"], propios({ slug: "20-farmaplus-nov26", comercio: "Farmaplus" }))).toEqual({
      ok: true,
      categorias: [4],
    });
    expect(categoriasDeLasEtiquetas(["combustible", "wico", "presencial", "reintegro", "jueves"], propios({ slug: "combustibles-wico-nov26", comercio: "WICO" }))).toEqual({
      ok: true,
      categorias: [5],
    });
  });

  it("hasta 3 categorías parten la promo, ordenadas por id", () => {
    expect(categoriasDeLasEtiquetas(["perfumeria", "supermercado", "farmacia"], propios())).toEqual({ ok: true, categorias: [1, 4] });
    expect(categoriasDeLasEtiquetas(["mascotas", "supermercado", "moda"], propios())).toEqual({ ok: true, categorias: [1, 3, 12] });
  });

  it("más de 3 categorías dan transversal", () => {
    const r = categoriasDeLasEtiquetas(["supermercado", "moda", "farmacia", "mascotas"], propios());
    expect(r).toMatchObject({ ok: false, motivo: "transversal" });
  });

  it("una etiqueta desconocida da categoria_no_determinada y la nombra", () => {
    const r = categoriasDeLasEtiquetas(["supermercado", "sorpresa", "adicional"], propios());
    expect(r).toEqual({
      ok: false,
      motivo: "categoria_no_determinada",
      detalle: "Etiquetas sin categoría conocida: sorpresa, adicional.",
      desconocidas: ["sorpresa", "adicional"],
    });
  });

  it("sin ninguna etiqueta de categoría (solo SEG_G, o vacía) da categoria_no_determinada", () => {
    expect(categoriasDeLasEtiquetas(["SEG_G"], propios())).toMatchObject({ ok: false, motivo: "categoria_no_determinada" });
    expect(categoriasDeLasEtiquetas([], propios())).toMatchObject({ ok: false, motivo: "categoria_no_determinada", detalle: expect.stringContaining("sin etiquetas") });
  });

  it("nivel de cliente: platinum, business o un segmento de Macro sin «g»", () => {
    for (const e of ["platinum", "Business", "SEG_P", "SEG_S", "SEG_E", "SEG_SE"]) {
      expect(categoriasDeLasEtiquetas(["gastronomia", e], propios())).toMatchObject({ ok: false, motivo: "nivel_de_cliente" });
    }
  });

  it("el banco del catálogo, el comercio de la tarjeta y los tokens del slug son conocidos", () => {
    const p = propios({ slug: "20-supermercadospetrelli-icbc-ene26", comercio: "Supermercados Petrelli" });
    expect(categoriasDeLasEtiquetas(["20", "supermercados", "petrelli", "presencial", "icbc", "jueves"], p)).toEqual({ ok: true, categorias: [1] });
    expect(categoriasDeLasEtiquetas(["supermercado", "Banco Nación"], p)).toEqual({ ok: true, categorias: [1] });
    expect(categoriasDeLasEtiquetas(["supermercado", "ene26"], p)).toEqual({ ok: true, categorias: [1] });
  });

  it("parte del nombre del comercio cuenta solo si tiene 4 letras o más", () => {
    const p = propios({ slug: "x", comercio: "Restaurante Casi la Boya" });
    expect(categoriasDeLasEtiquetas(["gastronomia", "casilaboya"], p)).toEqual({ ok: true, categorias: [2] });
    expect(categoriasDeLasEtiquetas(["gastronomia", "res"], p)).toMatchObject({ ok: false, motivo: "categoria_no_determinada" });
  });

  it("sin comercio en la tarjeta, una etiqueta que no está en el slug es desconocida", () => {
    expect(categoriasDeLasEtiquetas(["supermercado", "petrelli"], propios({ slug: "x", comercio: null }))).toMatchObject({
      ok: false,
      motivo: "categoria_no_determinada",
    });
  });
});
