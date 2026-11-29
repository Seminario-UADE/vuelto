import { describe, expect, it } from "vitest";
import { aFila } from "./filas.ts";
import { filasPorSlug, relevamientoAMarkdown, relevar, resolverItem, seccionesDeEntidades, sinAdornos } from "./relevar-etiquetas.ts";
import { BANCO_GALICIA, BANCO_ICBC, paginaPromo, promocion } from "./test/fabricas.ts";
import type { LecturaDePagina } from "./tipos.ts";

const CATALOGO = [
  { id: BANCO_ICBC, name: "ICBC" },
  { id: BANCO_GALICIA, name: "Galicia" },
  { id: "nqn", name: "BPN" },
];

const LETRA_MODO = [
  "1. Condiciones generales",
  "Promoción organizada por Play Digital S.A., CUIT 30-71682943-6.",
  "7. Entidades Adheridas",
  "Banco Galicia",
  "ICBC",
  "Banco Provincia del Neuquén S.A. (BPN)",
  "Ciudad / Buepp",
  "8. Suspensión, Modificaciones, Cancelación.",
].join("\n");

const lectura = (slug: string, datos: Partial<LecturaDePagina> = {}): LecturaDePagina => ({
  slug,
  resultado: "vigente",
  pagina: paginaPromo({ letraChica: LETRA_MODO }),
  error: null,
  ...datos,
});

describe("relevar-etiquetas (T014)", () => {
  it("sinAdornos saca Banco, Billetera, S.A. y paréntesis", () => {
    expect(sinAdornos("Banco Provincia del Neuquén S.A. (BPN)")).toBe("provincia del neuquen");
    expect(sinAdornos("Billetera Buepp")).toBe("buepp");
    expect(sinAdornos("Banco de Corrientes")).toBe("corrientes");
  });

  it("resolverItem distingue catálogo, alias y sin resolver (con candidato solo como sugerencia)", () => {
    expect(resolverItem("ICBC", CATALOGO, {})).toEqual({ texto: "ICBC", resolucion: "catalogo", banco: "ICBC" });
    expect(resolverItem("Banco Galicia", CATALOGO, { "Banco Galicia": "Galicia" }).resolucion).toBe("alias");
    expect(resolverItem("Banco Galicia", CATALOGO, {})).toEqual({ texto: "Banco Galicia", resolucion: "no_resuelve", banco: "Galicia" });
    expect(resolverItem("Banco Inventado", CATALOGO, {}).banco).toBeNull();
    expect(resolverItem("Banco", CATALOGO, {}).banco).toBeNull();
  });

  it("seccionesDeEntidades corta en la siguiente línea numerada, en una línea larga o al final", () => {
    expect(seccionesDeEntidades(LETRA_MODO)).toEqual([
      {
        titulo: "7. Entidades Adheridas",
        items: ["Banco Galicia", "ICBC", "Banco Provincia del Neuquén S.A. (BPN)", "Ciudad / Buepp"],
        cierre: "8. Suspensión, Modificaciones, Cancelación.",
      },
    ]);
    expect(seccionesDeEntidades("Entidades Participantes\nICBC")).toEqual([{ titulo: "Entidades Participantes", items: ["ICBC"], cierre: null }]);
    const larga = `Bancos adheridos\nGalicia\n${"x".repeat(81)}`;
    expect(seccionesDeEntidades(larga)[0]!.cierre).toBe("x".repeat(81));
    expect(seccionesDeEntidades("Las entidades adheridas a esta promoción, ver punto 7, son muchas y no es un título")).toEqual([]);
  });

  it("relevar junta etiquetas con la categoría de la base, valores, títulos, ítems y organizadas por banco", () => {
    const filas = [
      aFila(promocion({ fuenteId: "coto-noviembre26#b-88d8705e", bancoId: BANCO_GALICIA, categoriaId: 1 }), "x"),
      aFila(promocion({ fuenteId: "coto-noviembre26#b-bcfcac03", bancoId: BANCO_ICBC, categoriaId: 1 }), "x"),
    ];
    const petrelli = paginaPromo({ etiquetas: ["20", "Supermercados", "icbc"], letraChica: "TOPE DE REINTEGRO $10.000 POR USUARIO" });
    petrelli.topesPorOferta = [{ bank: "icbc", amount: 1 }];
    petrelli.tarjeta = { type: "cashback", content: { row: [{ text: "Petrelli" }, { text: "Hasta 20% de reintegro" }, "raro"] } };
    const r = relevar(
      [
        { slug: "coto-noviembre26", filas, lectura: lectura("coto-noviembre26") },
        { slug: "petrelli", filas: [aFila(promocion({ fuenteId: "petrelli", categoriaId: 1 }), "x")], lectura: lectura("petrelli", { pagina: petrelli }) },
        { slug: "caida", filas: [], lectura: lectura("caida", { resultado: "no_se_pudo_leer", pagina: null, error: "MODO respondió 503" }) },
      ],
      CATALOGO,
      { "Banco Galicia": "Galicia" },
    );
    expect(r.paginas).toBe(3);
    expect(r.resultados).toEqual({ vigente: 2, no_se_pudo_leer: 1 });
    expect(r.errores).toEqual([{ slug: "caida", resultado: "no_se_pudo_leer", error: "MODO respondió 503" }]);
    expect(r.etiquetas.supermercado).toEqual({ paginas: 1, categorias: { Supermercados: 1 } });
    expect(r.etiquetas.supermercados).toEqual({ paginas: 1, categorias: { Supermercados: 1 } });
    expect(r.valores["promotion.days_of_week"]).toEqual({ '"M"': 2 });
    expect(r.valores["trigger_params.cap_amount_period (signo)"]).toEqual({ '"0"': 2 });
    expect(r.titulos).toEqual({ "7. Entidades Adheridas": 1 });
    expect(r.cierres).toEqual({ "8. Suspensión, Modificaciones, Cancelación.": 1 });
    expect(r.items["banco galicia"]).toMatchObject({ resolucion: "alias", banco: "Galicia", veces: 1 });
    expect(r.items["ciudad / buepp"]).toMatchObject({ resolucion: "no_resuelve", banco: null });
    expect(r.renglones).toEqual({ "Hasta 20% de reintegro": 1, '"raro"': 1 });
    expect(r.topesPorOferta).toEqual([{ slug: "petrelli", topes: '[{"bank":"icbc","amount":1}]' }]);
    expect(r.organizadasPorBanco).toEqual([{ slug: "petrelli", bancosEnLaBase: ["ICBC"], etiquetas: ["20", "Supermercados", "icbc"] }]);

    const md = relevamientoAMarkdown(r, { fecha: "2026-11-28", base: "local" });
    expect(md).toContain("| `supermercados` | 1 | Supermercados 1 |");
    expect(md).toContain("| Ciudad / Buepp | 1 | no_resuelve | — |");
    expect(md).toContain("| caida | no_se_pudo_leer | MODO respondió 503 |");
    expect(md).toContain("| petrelli | ICBC | 20, Supermercados, icbc |");
  });

  it("el Markdown de una corrida vacía no se rompe", () => {
    const md = relevamientoAMarkdown(relevar([], CATALOGO), { fecha: "2026-11-28", base: "local" });
    expect(md).toContain("Resultados: ninguno");
    expect(md).toContain("Ninguna página.");
  });

  it("filasPorSlug agrupa las filas activas por slug y deja afuera las dadas de baja", () => {
    const a = aFila(promocion({ fuenteId: "a#b-1" }), "x");
    const b = aFila(promocion({ fuenteId: "a#b-2" }), "x");
    const baja = { ...aFila(promocion({ fuenteId: "c" }), "x"), dada_de_baja_en: "2026-11-01" };
    expect([...filasPorSlug([a, b, baja]).entries()].map(([s, f]) => [s, f.length])).toEqual([["a", 2]]);
  });
});
