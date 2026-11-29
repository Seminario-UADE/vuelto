/** Qué páginas pide cada corrida y cómo queda el registro (spec 017, US3, T031). Funciones puras. */
import { describe, expect, it } from "vitest";
import { BARRIDO_POR_DEFECTO, actualizarRegistro, inexistentesParaBaja, paginasAPedir } from "./descubrir.ts";
import type { EntradaDescubrimiento } from "./descubrir.ts";
import type { FilaPaginaModo } from "./filas.ts";
import { leerSitemap } from "./sitemap.ts";
import { filaPaginaModo, paginaPromo } from "./test/fabricas.ts";
import { archivoDePaginas } from "./test/modo-falso.ts";
import type { LecturaDePagina } from "./tipos.ts";

const HOY = "2026-11-29";
const AHORA = "2026-11-29T07:17:00.000Z";

const entrada = (datos: Partial<EntradaDescubrimiento> = {}): EntradaDescubrimiento => ({
  registro: [],
  sitemap: [],
  sitemapCompleto: true,
  destacadas: [],
  activas: [],
  barrido: BARRIDO_POR_DEFECTO,
  comparar: false,
  ...datos,
});

const fila = (slug: string, datos: Partial<FilaPaginaModo> = {}): FilaPaginaModo => filaPaginaModo({ slug, ...datos });
const slugs = (d: { pedidos: { slug: string }[] }): string[] => d.pedidos.map((p) => p.slug);
const lectura = (slug: string, resultado: LecturaDePagina["resultado"], datos: Partial<LecturaDePagina> = {}): LecturaDePagina => ({
  slug,
  resultado,
  pagina: null,
  error: null,
  ...datos,
});

describe("paginasAPedir (FR-007)", () => {
  it("(a) a (e) en orden, sin repetir, cada una con su motivo", () => {
    const registro = [
      fila("vigente-1", { resultado: "vigente" }),
      fila("activa-y-vigente", { resultado: "vigente" }),
      fila("por-empezar", { resultado: "por_empezar" }),
      fila("fallo", { resultado: "no_se_pudo_leer" }),
      fila("inexistente-1", { resultado: "inexistente", inexistente_seguidas: 1 }),
      fila("terminada", { resultado: "terminada" }),
    ];
    const d = paginasAPedir(
      entrada({
        registro,
        activas: ["activa-sola", "activa-y-vigente"],
        sitemap: ["nueva", "vigente-1", "activa-y-vigente", "por-empezar", "terminada", "destacada-y-nueva"],
        destacadas: ["destacada-y-nueva", "destacada"],
        barrido: 5,
      }),
    );
    expect(d.pedidos).toEqual([
      { slug: "activa-sola", motivo: "activa" },
      { slug: "activa-y-vigente", motivo: "activa" },
      { slug: "vigente-1", motivo: "revision" },
      { slug: "por-empezar", motivo: "revision" },
      { slug: "fallo", motivo: "revision" },
      { slug: "inexistente-1", motivo: "revision" },
      { slug: "nueva", motivo: "nueva" },
      { slug: "destacada-y-nueva", motivo: "nueva" },
      { slug: "destacada", motivo: "destacada" },
      { slug: "terminada", motivo: "barrido" },
    ]);
    expect(d.porMotivo).toEqual({ activa: 2, revision: 4, nueva: 2, destacada: 1, barrido: 1 });
    expect(d.primeraCorrida).toBe(false);
    expect(d.avisos).toEqual([]);
  });

  it("escenario 1: una URL que aparece por primera vez en el sitemap se pide en esa corrida", () => {
    const d = paginasAPedir(entrada({ registro: [fila("vieja", { resultado: "terminada" })], sitemap: ["2611-nueva", "vieja"], barrido: 0 }));
    expect(d.pedidos).toEqual([{ slug: "2611-nueva", motivo: "nueva" }]);
  });

  it("escenario 3: una vigente o por empezar que salió del sitemap deja de revisarse a diario y pasa al barrido", () => {
    const registro = [fila("pronto", { resultado: "por_empezar" }), fila("sigue", { resultado: "vigente" })];
    const d = paginasAPedir(entrada({ registro, sitemap: ["sigue"], barrido: 0 }));
    expect(d.pedidos).toEqual([{ slug: "sigue", motivo: "revision" }]);
    expect(paginasAPedir(entrada({ registro, sitemap: ["sigue"], barrido: 5 })).pedidos).toContainEqual({ slug: "pronto", motivo: "barrido" });
  });

  it("un sitemap incompleto o caído no saca a nadie de la revisión diaria", () => {
    const registro = [fila("pronto", { resultado: "por_empezar" })];
    expect(paginasAPedir(entrada({ registro, sitemap: ["otra"], sitemapCompleto: false, barrido: 0 })).pedidos).toContainEqual({ slug: "pronto", motivo: "revision" });
    expect(paginasAPedir(entrada({ registro, sitemap: null, sitemapCompleto: false, barrido: 0 })).pedidos).toEqual([{ slug: "pronto", motivo: "revision" }]);
  });

  it("si el registro nunca vio el sitemap (la primera corrida lo tuvo caído), la corrida sigue siendo la primera", () => {
    const registro = [fila("activa", { resultado: "vigente", primera_vez_en_sitemap: null, ultima_vez_en_sitemap: null })];
    const sitemap = Array.from({ length: 1000 }, (_, i) => `promo-${i}`);
    const d = paginasAPedir(entrada({ registro, sitemap: ["activa", ...sitemap], barrido: 10 }));
    expect(d.primeraCorrida).toBe(true);
    expect(d.porMotivo).toMatchObject({ nueva: 0, barrido: 10 });
  });

  it("escenario 2: una terminada no se revisa todos los días, solo en el barrido", () => {
    const registro = [fila("terminada", { resultado: "terminada" })];
    expect(slugs(paginasAPedir(entrada({ registro, sitemap: ["terminada"], barrido: 0 })))).toEqual([]);
    expect(paginasAPedir(entrada({ registro, sitemap: ["terminada"], barrido: 1 })).pedidos).toEqual([{ slug: "terminada", motivo: "barrido" }]);
  });

  it("escenario 3: una por empezar se pide todos los días", () => {
    const d = paginasAPedir(entrada({ registro: [fila("pronto", { resultado: "por_empezar" })], sitemap: ["pronto"], barrido: 0 }));
    expect(d.pedidos).toEqual([{ slug: "pronto", motivo: "revision" }]);
  });

  it("escenario 4: con el registro vacío se piden las activas, las destacadas y el barrido; el resto del sitemap no cuenta como nuevo", () => {
    const sitemap = (() => {
      const l = leerSitemap(archivoDePaginas("sitemap.xml"));
      if (!l.ok || l.tipo !== "urls") throw new Error("fixture rota");
      return l.slugs;
    })();
    const d = paginasAPedir(entrada({ sitemap, activas: ["coto-noviembre26"], destacadas: ["20-farmaplus-nov26"], barrido: 3 }));
    expect(d.primeraCorrida).toBe(true);
    expect(d.porMotivo.nueva).toBe(0);
    expect(d.pedidos).toEqual([
      { slug: "coto-noviembre26", motivo: "activa" },
      { slug: "20-farmaplus-nov26", motivo: "destacada" },
      // El barrido arranca por el principio del sitemap, sin repetir lo ya elegido.
      { slug: "2611-comafi-restaurantes-5off", motivo: "barrido" },
      { slug: "combustibles-wico-nov26", motivo: "barrido" },
      { slug: "15off-farmacity-macro-online-nov26", motivo: "barrido" },
    ]);
  });

  it("--comparar se comporta como la primera corrida aunque haya registro", () => {
    const registro = [fila("vigente", { resultado: "vigente" })];
    const d = paginasAPedir(entrada({ registro, sitemap: ["vigente", "sin-registro"], comparar: true, barrido: 0 }));
    expect(d.primeraCorrida).toBe(true);
    expect(d.pedidos).toEqual([{ slug: "vigente", motivo: "revision" }]);
  });

  it("barrido (FR-008): primero las nunca pedidas por orden del sitemap, después la lectura más vieja, y no_es_promo al final", () => {
    const registro = [
      fila("leida-ayer", { resultado: "terminada", ultima_lectura_en: "2026-11-28T07:00:00Z", orden_en_sitemap: 0 }),
      fila("no-promo-nunca", { resultado: "no_es_promo", ultima_lectura_en: null, orden_en_sitemap: 1 }),
      fila("nunca-2", { resultado: "vista_sin_leer", ultima_lectura_en: null, orden_en_sitemap: 2 }),
      fila("leida-hace-meses", { resultado: "terminada", ultima_lectura_en: "2026-06-01T07:00:00Z", orden_en_sitemap: 3 }),
      fila("nunca-1", { resultado: "vista_sin_leer", ultima_lectura_en: null, orden_en_sitemap: 4 }),
      fila("baja-confirmada", { resultado: "inexistente", inexistente_seguidas: 2, ultima_lectura_en: "2026-11-01T07:00:00Z" }),
    ];
    // El orden que vale es el del sitemap de hoy: nunca-1 subió al principio.
    const sitemap = ["nunca-1", "leida-ayer", "no-promo-nunca", "nunca-2", "leida-hace-meses"];
    const d = paginasAPedir(entrada({ registro, sitemap, barrido: 10 }));
    expect(slugs(d)).toEqual(["nunca-1", "nunca-2", "leida-hace-meses", "baja-confirmada", "leida-ayer", "no-promo-nunca"]);
    expect(slugs(paginasAPedir(entrada({ registro, sitemap, barrido: 2 })))).toEqual(["nunca-1", "nunca-2"]);
  });

  it("compara las lecturas como instantes aunque vengan en formatos distintos", () => {
    const registro = [
      fila("tarde", { resultado: "terminada", ultima_lectura_en: "2026-06-01T10:00:00.000Z" }),
      fila("temprano", { resultado: "terminada", ultima_lectura_en: "2026-06-01T09:00:00+00:00" }),
    ];
    expect(slugs(paginasAPedir(entrada({ registro, barrido: 2 })))).toEqual(["temprano", "tarde"]);
  });

  it("escenario 5: con todo leído, el barrido vuelve a empezar por la lectura más vieja (que fue la más reciente del sitemap)", () => {
    const registro = ["a", "b", "c"].map((slug, i) =>
      fila(slug, { resultado: "terminada", orden_en_sitemap: i, ultima_lectura_en: `2026-06-0${i + 1}T07:00:00Z` }),
    );
    expect(slugs(paginasAPedir(entrada({ registro, sitemap: ["a", "b", "c"], barrido: 3 })))).toEqual(["a", "b", "c"]);
  });

  it("transiciones: inexistente con 1 se pide al día siguiente; con 2 pasa al barrido", () => {
    const una = paginasAPedir(entrada({ registro: [fila("x", { resultado: "inexistente", inexistente_seguidas: 1 })], barrido: 0 }));
    expect(una.pedidos).toEqual([{ slug: "x", motivo: "revision" }]);
    const dos = paginasAPedir(entrada({ registro: [fila("x", { resultado: "inexistente", inexistente_seguidas: 2 })], barrido: 0 }));
    expect(dos.pedidos).toEqual([]);
  });

  it("un sitemap caído deja un aviso y sigue con las conocidas", () => {
    const d = paginasAPedir(
      entrada({ registro: [fila("vigente", { resultado: "vigente" })], activas: ["activa"], sitemap: null, destacadas: null, barrido: 0 }),
    );
    expect(slugs(d)).toEqual(["activa", "vigente"]);
    expect(d.avisos).toHaveLength(2);
  });

  it("SC-005: una corrida normal pide (a) a (d) más el lote del barrido, no el sitemap entero", () => {
    const sitemap = Array.from({ length: 32_000 }, (_, i) => `promo-${i}`);
    const registro = sitemap.map((slug, i) =>
      fila(slug, { resultado: i < 400 ? "vigente" : "vista_sin_leer", orden_en_sitemap: i, ultima_lectura_en: i < 400 ? AHORA : null }),
    );
    const d = paginasAPedir(entrada({ registro, sitemap: ["2611-nueva", ...sitemap], activas: sitemap.slice(0, 380), barrido: 200 }));
    expect(d.porMotivo).toEqual({ activa: 380, revision: 20, nueva: 1, destacada: 0, barrido: 200 });
    expect(d.pedidos).toHaveLength(601);
  });

  it("rechaza un lote de barrido negativo o no entero", () => {
    expect(() => paginasAPedir(entrada({ barrido: -1 }))).toThrow(/barrido/);
    expect(() => paginasAPedir(entrada({ barrido: 1.5 }))).toThrow(/barrido/);
  });
});

describe("actualizarRegistro", () => {
  it("una URL nueva del sitemap entra como vista_sin_leer, con su primera vez y su orden", () => {
    expect(actualizarRegistro({ registro: [], sitemap: ["a", "b"], lecturas: [], hoy: HOY, ahora: AHORA })).toEqual([
      {
        slug: "a",
        primera_vez_en_sitemap: HOY,
        ultima_vez_en_sitemap: HOY,
        orden_en_sitemap: 0,
        ultima_lectura_en: null,
        resultado: "vista_sin_leer",
        inexistente_seguidas: 0,
        fin_de_vigencia: null,
      },
      expect.objectContaining({ slug: "b", orden_en_sitemap: 1, resultado: "vista_sin_leer" }),
    ]);
  });

  it("una lectura deja su resultado, su hora y el fin de vigencia; la primera vez en el sitemap no cambia", () => {
    const registro = [fila("coto-noviembre26", { resultado: "por_empezar", fin_de_vigencia: null, orden_en_sitemap: 7 })];
    const pagina = paginaPromo();
    const [actualizada] = actualizarRegistro({
      registro,
      sitemap: ["otra", "coto-noviembre26"],
      lecturas: [lectura("coto-noviembre26", "vigente", { pagina })],
      hoy: HOY,
      ahora: AHORA,
    }).filter((f) => f.slug === "coto-noviembre26");
    expect(actualizada).toEqual({
      ...registro[0],
      ultima_vez_en_sitemap: HOY,
      orden_en_sitemap: 1,
      ultima_lectura_en: AHORA,
      resultado: "vigente",
      fin_de_vigencia: "2027-02-28",
    });
  });

  it("inexistente suma una a las seguidas; cualquier otro resultado la vuelve a 0", () => {
    const registro = [fila("x", { resultado: "inexistente", inexistente_seguidas: 1 }), fila("y", { resultado: "inexistente", inexistente_seguidas: 1 })];
    const filas = actualizarRegistro({
      registro,
      sitemap: null,
      lecturas: [lectura("x", "inexistente"), lectura("y", "no_se_pudo_leer")],
      hoy: HOY,
      ahora: AHORA,
    });
    expect(filas.map((f) => [f.slug, f.resultado, f.inexistente_seguidas])).toEqual([
      ["x", "inexistente", 2],
      ["y", "no_se_pudo_leer", 0],
    ]);
  });

  it("una lectura sin página conserva el fin de vigencia anterior", () => {
    const [f] = actualizarRegistro({
      registro: [fila("x", { fin_de_vigencia: "2026-12-31" })],
      sitemap: null,
      lecturas: [lectura("x", "no_se_pudo_leer")],
      hoy: HOY,
      ahora: AHORA,
    });
    expect(f!.fin_de_vigencia).toBe("2026-12-31");
  });

  it("un slug leído que no estaba en el registro (una activa que entró por la base) se registra sin fechas de sitemap", () => {
    const [f] = actualizarRegistro({ registro: [], sitemap: null, lecturas: [lectura("activa", "vigente")], hoy: HOY, ahora: AHORA });
    expect(f).toMatchObject({ slug: "activa", primera_vez_en_sitemap: null, ultima_vez_en_sitemap: null, resultado: "vigente", ultima_lectura_en: AHORA });
  });

  it("con el sitemap caído no toca lo que el registro sabía del sitemap, y devuelve solo lo que cambió", () => {
    const registro = [fila("a"), fila("b")];
    const filas = actualizarRegistro({ registro, sitemap: null, lecturas: [lectura("b", "vigente")], hoy: HOY, ahora: AHORA });
    expect(filas).toEqual([{ ...registro[1], ultima_lectura_en: AHORA }]);
  });

  it("sin cambios no devuelve nada", () => {
    const registro = [fila("a", { ultima_vez_en_sitemap: HOY, orden_en_sitemap: 0 })];
    expect(actualizarRegistro({ registro, sitemap: ["a"], lecturas: [], hoy: HOY, ahora: AHORA })).toEqual([]);
  });

  it("no modifica el registro que recibe", () => {
    const registro = [fila("a", { resultado: "inexistente", inexistente_seguidas: 1 })];
    const copia = structuredClone(registro);
    actualizarRegistro({ registro, sitemap: ["a"], lecturas: [lectura("a", "inexistente")], hoy: HOY, ahora: AHORA });
    expect(registro).toEqual(copia);
  });
});

describe("inexistentesParaBaja (FR-022)", () => {
  it("da de baja solo lo que hoy dio inexistente por segunda vez seguida", () => {
    const registro = [
      fila("primera", { resultado: "vigente" }),
      fila("segunda", { resultado: "inexistente", inexistente_seguidas: 1 }),
      fila("vieja", { resultado: "inexistente", inexistente_seguidas: 5 }),
    ];
    const lecturas = [lectura("primera", "inexistente"), lectura("segunda", "inexistente")];
    const actualizado = actualizarRegistro({ registro, sitemap: null, lecturas, hoy: HOY, ahora: AHORA });
    expect([...inexistentesParaBaja(actualizado, lecturas)]).toEqual(["segunda"]);
  });
});
