import { describe, expect, it, vi } from "vitest";
import { codigoDeSalida, cosechar, informe, leerCatalogo, motivosDeFalla, opcionesDeArgumentos, resumenParaActions } from "./ingestar.ts";
import type { ResumenCosecha } from "./ingestar.ts";
import { clienteCon, detalleDe, fixture, tarjeta } from "./test/modo-falso.ts";
import type { Libre } from "./test/modo-falso.ts";

const HOY = "2026-11-03";

/** Un MODO con una sección de estas tarjetas y los detalles que se le pasen (por defecto, Petrelli con el slug). */
function modo(tarjetas: Libre[], detalles: Record<string, Libre | null | Error> = {}) {
  return clienteCon(
    { seccion: tarjetas },
    vi.fn(async (slug: string) => {
      const d = detalles[slug];
      if (d instanceof Error) throw d;
      return d === undefined ? detalleDe(slug) : d;
    }),
  );
}

describe("cosechar", () => {
  it("lista, baja el detalle, mapea y deja cada promo publicable con su captura", async () => {
    const { cosecha, resumen } = await cosechar(modo([tarjeta("a"), tarjeta("b")]), HOY);
    expect(cosecha.publicables.map((p) => p.promocion.fuenteId)).toEqual(["a", "b"]);
    expect(cosecha.publicables[0]!.promocion).toMatchObject({ fuente: "modo", categoriaId: 1, porcentaje: 20 });
    expect(cosecha.capturas.map((c) => c.origen)).toEqual([
      "https://www.modo.com.ar/promos/api/rewards/v2/benefit/a",
      "https://www.modo.com.ar/promos/api/rewards/v2/benefit/b",
    ]);
    expect(cosecha.publicables[0]!.origen).toBe(cosecha.capturas[0]!.origen);
    expect(resumen.publicables).toBe(2);
    expect(resumen.descartes).toEqual({});
  });

  it("la captura guarda la tarjeta y el detalle tal cual, en JSON canónico", async () => {
    const { cosecha } = await cosechar(modo([tarjeta("a")]), HOY);
    const guardado = JSON.parse(cosecha.capturas[0]!.contenido) as Libre;
    expect(guardado.tarjeta.benefit.publication.slug).toBe("a");
    expect(guardado.detalle.slug).toBe("a");
    expect(Object.keys(guardado)).toEqual(["detalle", "tarjeta"]);
    // Repetirlo da exactamente el mismo texto: así una captura igual no se vuelve a guardar.
    const otra = await cosechar(modo([tarjeta("a")]), HOY);
    expect(otra.cosecha.capturas[0]!.contenido).toBe(cosecha.capturas[0]!.contenido);
  });

  it("publica todas las categorías de MODO, no solo súper y farmacia", async () => {
    const t = tarjeta("nafta", { categorias: ["8"] });
    const { cosecha } = await cosechar(modo([t], { nafta: detalleDe("nafta", (d) => (d.offers[0].categories = ["8"])) }), HOY);
    expect(cosecha.publicables[0]!.promocion.categoriaId).toBe(8);
  });

  it("guarda la captura de una promo descartada y deja el motivo", async () => {
    const diario = detalleDe("diario", (d) => (d.offers[0].limits.period_cap.reset_by = "day"));
    const { cosecha, resumen } = await cosechar(modo([tarjeta("diario")], { diario }), HOY);
    expect(cosecha.publicables).toEqual([]);
    expect(cosecha.capturas).toHaveLength(1);
    expect(resumen.descartes).toEqual({ tope_no_representable: 1 });
    expect(resumen.detalleDescartes[0]).toMatchObject({ slug: "diario", motivo: "tope_no_representable" });
  });

  it("un detalle inexistente (404) es un descarte, sin captura", async () => {
    const { cosecha, resumen } = await cosechar(modo([tarjeta("a"), tarjeta("b")], { b: null }), HOY);
    expect(cosecha.capturas).toHaveLength(1);
    expect(resumen.descartes).toEqual({ detalle_inexistente: 1 });
  });

  it("un detalle que falla no frena a los demás y su slug queda marcado para no darlo de baja", async () => {
    const { cosecha, resumen } = await cosechar(modo([tarjeta("a"), tarjeta("b")], { b: new Error("MODO respondió 500") }), HOY);
    expect(cosecha.publicables.map((p) => p.promocion.fuenteId)).toEqual(["a"]);
    expect([...cosecha.slugsSinDatos]).toEqual(["b"]);
    expect(resumen.detalleConError).toEqual([{ slug: "b", error: "MODO respondió 500" }]);
  });

  it("un error que no es un Error se informa igual", async () => {
    const cliente = clienteCon({ seccion: [tarjeta("a")] }, vi.fn(async () => Promise.reject("se cortó")));
    const { resumen } = await cosechar(cliente, HOY);
    expect(resumen.detalleConError).toEqual([{ slug: "a", error: "se cortó" }]);
  });

  it("un formato que el mapeo no reconoce se informa con su ruta y no se publica", async () => {
    const raro = detalleDe("raro", (d) => (d.conditions.schedule.days_of_week = ["someday"]));
    const { cosecha, resumen } = await cosechar(modo([tarjeta("raro")], { raro }), HOY);
    expect(cosecha.publicables).toEqual([]);
    expect(resumen.formatoDesconocido).toEqual([{ slug: "raro", ruta: "conditions.schedule.days_of_week[0]" }]);
    expect(resumen.descartes).toEqual({ formato_desconocido: 1 });
  });

  it("un formato desconocido marca el slug del listado y el del detalle para no darlos de baja", async () => {
    const raro = detalleDe("otro-slug", (d) => (d.conditions.schedule.days_of_week = ["someday"]));
    const { cosecha } = await cosechar(modo([tarjeta("raro")], { raro }), HOY);
    expect([...cosecha.slugsSinDatos].sort()).toEqual(["otro-slug", "raro"]);
  });

  it("una promo que no pasa la validación (banco fuera del catálogo) tampoco se da de baja", async () => {
    const BANCO_FUERA = "00000000-0000-4000-8000-000000000000";
    const d = detalleDe("mixta", (x) => (x.offers[0].requirements.banks.list = ["bcfcac03-6f79-4995-bfab-7b8916b0747a", BANCO_FUERA]));
    const { cosecha } = await cosechar(modo([tarjeta("mixta"), tarjeta("a")], { mixta: d }), HOY);
    expect([...cosecha.slugsSinDatos]).toEqual(["mixta"]);
    expect(cosecha.publicables.map((p) => p.promocion.fuenteId)).toEqual(["a"]);
  });

  it("una promo descartada a propósito por el mapeo sí puede darse de baja", async () => {
    const { cosecha } = await cosechar(modo([tarjeta("a"), tarjeta("b")], { b: null }), HOY);
    expect([...cosecha.slugsSinDatos]).toEqual([]);
  });

  it("una promo que no pasa la validación se descarta entera, con todas sus partes", async () => {
    const BANCO_FUERA = "00000000-0000-4000-8000-000000000000";
    const d = detalleDe("mixta", (x) => (x.offers[0].requirements.banks.list = ["bcfcac03-6f79-4995-bfab-7b8916b0747a", BANCO_FUERA]));
    const { cosecha, resumen } = await cosechar(modo([tarjeta("mixta")], { mixta: d }), HOY);
    expect(cosecha.publicables).toEqual([]);
    expect(resumen.detalleDescartes[0]).toMatchObject({ motivo: "no_publicable", detalle: expect.stringContaining(BANCO_FUERA) });
  });

  it("dos promos de MODO que dan el mismo fuenteId: la segunda se descarta", async () => {
    // El listado trae dos slugs, pero el detalle de «b» dice ser «a».
    const { cosecha, resumen } = await cosechar(modo([tarjeta("a"), tarjeta("b")], { b: detalleDe("a") }), HOY);
    expect(cosecha.publicables).toHaveLength(1);
    expect(resumen.detalleDescartes[0]).toMatchObject({ slug: "b", motivo: "no_publicable", detalle: expect.stringMatching(/repetido/) });
  });

  it("una promo multibanco publica una fila por banco con el tope compartido", async () => {
    const real = fixture("dona-catalina");
    const t = { ...tarjeta("dona-catalina-nov26"), card: { validity_place: "Doña Catalina", participating_bank: "Bancos adheridos" } };
    const { cosecha } = await cosechar(modo([t], { "dona-catalina-nov26": real.detalle as Libre }), "2026-11-03");
    expect(cosecha.publicables).toHaveLength(24);
    expect(new Set(cosecha.publicables.map((p) => p.promocion.tope.grupoTopeId))).toEqual(new Set(["modo:dona-catalina-nov26"]));
  });

  it("junta los avisos del mapeo", async () => {
    const d = detalleDe("a", (x) => x.conditions.payment_methods.methods.push({ type: "credit_card", issuer: "patagonia_365" }));
    const { resumen } = await cosechar(modo([tarjeta("a")], { a: d }), HOY);
    expect(resumen.avisos.join(" ")).toMatch(/a: .*patagonia_365/);
  });
});

describe("leerCatalogo", () => {
  it("se queda con las entradas que tienen id y nombre", () => {
    expect(leerCatalogo([{ id: "x", name: " ICBC " }, { id: "y" }, { name: "Sin id" }, null, { id: "z", name: "" }])).toEqual([
      { id: "x", name: "ICBC" },
    ]);
  });

  it("un catálogo vacío frena la corrida: sin bancos no se puede validar nada", () => {
    expect(() => leerCatalogo([])).toThrow(/vacío/);
  });
});

describe("codigoDeSalida", () => {
  const base: ResumenCosecha = {
    listado: {
      candidatas: 0,
      porEmpezar: 0,
      porCategoria: {},
      porBanco: {},
      secciones: [],
      soloEnElListadoAnterior: [],
      descartadas: { noVigente: 0, noEsReintegro: 0, otraCategoria: 0 },
      desglose: { porEstado: {}, porTipo: {}, porCategoria: {} },
      cadenas: {},
    },
    publicables: 0,
    descartes: { nivel_de_cliente: 3 },
    detalleDescartes: [],
    detalleConError: [],
    formatoDesconocido: [],
    avisos: [],
  };

  it("0 si todo se leyó y se publicó: un descarte no es un error", () => {
    expect(codigoDeSalida(base, { ok: true, retenidosPorCompras: [] })).toBe(0);
  });

  it("1 si un detalle falló, si hay un formato desconocido o si el resguardo frenó la escritura", () => {
    expect(codigoDeSalida({ ...base, detalleConError: [{ slug: "a", error: "x" }] }, { ok: true, retenidosPorCompras: [] })).toBe(1);
    expect(codigoDeSalida({ ...base, formatoDesconocido: [{ slug: "a", ruta: "x" }] }, { ok: true, retenidosPorCompras: [] })).toBe(1);
    expect(codigoDeSalida(base, { ok: false, retenidosPorCompras: [] })).toBe(1);
  });

  it("1 y un motivo por slug si FR-018 retuvo alguno por compras del mes", () => {
    expect(codigoDeSalida(base, { ok: true, retenidosPorCompras: ["p"] })).toBe(1);
    expect(motivosDeFalla(base, { ok: true, motivo: null, retenidosPorCompras: ["p"] })).toEqual([expect.stringContaining("No se escribió p")]);
  });

  const PUBLICADO = {
    ok: true,
    motivo: null,
    retenidosPorCompras: [],
    resumen: {
      categorias: { insertar: 0, actualizar: 0 },
      bancos: { insertar: 0, actualizar: 0 },
      capturas: { nuevas: 5, sinCambios: 10 },
      paginas: 0,
      promociones: { insertar: 51, actualizar: 2, reactivar: 0, darDeBaja: 1, sinCambios: 3100 },
    },
  };

  it("sin fallas no hay motivos; con fallas, uno por cada cosa que quedó sin leer o sin escribir", () => {
    expect(motivosDeFalla(base, { ok: true, motivo: null, retenidosPorCompras: [] })).toEqual([]);
    const motivos = motivosDeFalla(
      { ...base, detalleConError: [{ slug: "a", error: "MODO respondió 503" }], formatoDesconocido: [{ slug: "b", ruta: "offers[0].limits" }] },
      { ok: false, motivo: "menos de la mitad", retenidosPorCompras: [] },
    );
    expect(motivos).toHaveLength(3);
    expect(motivos[0]).toBe("menos de la mitad");
    expect(motivos[1]).toContain("a: MODO respondió 503");
    expect(motivos[2]).toContain("b: offers[0].limits");
    // Hay un motivo exactamente cuando el código de salida es 1.
    expect(motivosDeFalla(base, { ok: false, motivo: null, retenidosPorCompras: [] })).toHaveLength(1);
  });

  it("el resumen para Actions dice si salió bien y trae el desglose y las cadenas", () => {
    const conDatos: ResumenCosecha = {
      ...base,
      listado: {
        ...base.listado,
        candidatas: 1777,
        porEmpezar: 10,
        desglose: { porEstado: { FINISHED: 9000, FINISHED_FOR_PRODUCT: 1028 }, porTipo: { financing: 893 }, porCategoria: {} },
        cadenas: { Carrefour: { candidatas: 0, noVigentes: 2, otrasDescartadas: 0 } },
      },
    };
    const bien = resumenParaActions(conDatos, PUBLICADO);
    expect(bien).toContain("salió bien");
    expect(bien).toContain("1777 (10 todavía no empezaron)");
    expect(bien).toContain("51 nuevas, 2 cambiadas, 0 reactivadas, 1 bajas, 3100 sin cambios");
    expect(bien).toContain("por estado: FINISHED: 9000, FINISHED_FOR_PRODUCT: 1028");
    expect(bien).toContain("por categoría: ninguna");
    expect(bien).toContain("| Carrefour | 0 | 2 | 0 |");
    const mal = resumenParaActions({ ...conDatos, detalleConError: [{ slug: "a", error: "x" }] }, PUBLICADO);
    expect(mal).toContain("FALLÓ");
    expect(mal).toContain("- Falló el detalle de a: x");
  });

  it("el informe no repite la lista de descartes uno por uno", () => {
    const i = informe({ ...base, detalleDescartes: [{ slug: "a", motivo: "otro", detalle: null }] }, {} as never);
    expect(Object.keys(i.cosecha as object)).not.toContain("detalleDescartes");
  });
});

describe("opcionesDeArgumentos", () => {
  it("por defecto no escribe y usa la pausa de 1,2 s", () => {
    expect(opcionesDeArgumentos([])).toEqual({ aplicar: false, pausaMs: 1200, fuente: "api", comparar: false, barrido: 200 });
  });

  it("lee --aplicar y una pausa propia", () => {
    expect(opcionesDeArgumentos(["--aplicar", "--pausa-ms", "2000"])).toEqual({ aplicar: true, pausaMs: 2000, fuente: "api", comparar: false, barrido: 200 });
  });

  it("una pausa menor a 1000 ms es un error (RNF-13)", () => {
    expect(() => opcionesDeArgumentos(["--pausa-ms", "500"])).toThrow(/1000/);
  });

  it("--fuente elige entre api (por defecto) y paginas (spec 017)", () => {
    expect(opcionesDeArgumentos(["--fuente", "api"]).fuente).toBe("api");
    expect(opcionesDeArgumentos(["--fuente", "paginas"]).fuente).toBe("paginas");
    expect(opcionesDeArgumentos(["--fuente=paginas", "--pausa-ms", "1500"])).toEqual({ aplicar: false, pausaMs: 1500, fuente: "paginas", comparar: false, barrido: 200 });
  });

  it("una fuente desconocida es un error", () => {
    expect(() => opcionesDeArgumentos(["--fuente", "listado"])).toThrow(/--fuente/);
    expect(() => opcionesDeArgumentos(["--fuente"])).toThrow(/--fuente/);
  });

  it("--fuente paginas con --aplicar publica (US2)", () => {
    expect(opcionesDeArgumentos(["--fuente", "paginas", "--aplicar"])).toMatchObject({ fuente: "paginas", aplicar: true, comparar: false });
  });

  it("--comparar va solo con --fuente paginas y nunca con --aplicar", () => {
    expect(opcionesDeArgumentos(["--fuente", "paginas", "--comparar"])).toMatchObject({ fuente: "paginas", comparar: true, aplicar: false });
    expect(() => opcionesDeArgumentos(["--comparar"])).toThrow(/solo con --fuente paginas/);
    expect(() => opcionesDeArgumentos(["--fuente", "paginas", "--comparar", "--aplicar"])).toThrow(/no se combina con --aplicar/);
  });

  it("--barrido cambia el lote del barrido lento (FR-009), sin tocar la pausa", () => {
    expect(opcionesDeArgumentos(["--fuente", "paginas", "--barrido", "5000"])).toMatchObject({ barrido: 5000, pausaMs: 1200 });
    expect(opcionesDeArgumentos(["--fuente", "paginas", "--barrido=0"])).toMatchObject({ barrido: 0 });
    for (const malo of ["-1", "1.5", "muchas"]) {
      expect(() => opcionesDeArgumentos(["--fuente", "paginas", `--barrido=${malo}`]), malo).toThrow(/entero de 0 o más/);
    }
    expect(() => opcionesDeArgumentos(["--fuente", "paginas", "--barrido"])).toThrow(/necesita un número/);
    expect(() => opcionesDeArgumentos(["--barrido", "10"])).toThrow(/solo con --fuente paginas/);
  });
});
