/**
 * Prueba de integración de la fuente nueva (spec 017, US1, T013): una cosecha de páginas con el
 * `fetch` falso, que registra cada pedido. SC-001: el 0 % de los pedidos va a rutas de API y el
 * 100 % está permitido por el `robots.txt` de la corrida.
 */
import { describe, expect, it, vi } from "vitest";
import { controlDeCadenas, cosecharPaginas, filasDeLaCosecha, motivosDeFallaPaginas, resumenParaActionsPaginas, slugsActivos } from "./ingestar.ts";
import { comparar as compararConLaBase } from "./comparar.ts";
import { publicar } from "./publicar.ts";
import type { ClienteBase } from "./publicar.ts";
import type { BaseParaPaginas } from "./ingestar.ts";
import { crearClientePaginas } from "./paginas-modo.ts";
import { AGENTE, leerRobots } from "./robots.ts";
import { catalogoReal, filaPaginaModo, promocion } from "./test/fabricas.ts";
import type { FilaPaginaModo } from "./filas.ts";
import { aFila } from "./filas.ts";
import { SLUGS_CON_FIXTURE, archivoDePaginas, fetchDePaginas } from "./test/modo-falso.ts";
import type { RespuestaFalsa } from "./test/modo-falso.ts";

const ROBOTS = "https://www.modo.com.ar/robots.txt";
const HOY = "2026-11-28";
const AHORA = "2026-11-28T10:17:00.000Z";

/** La base de la corrida: el catálogo real de bancos y estas filas activas. */
function base(filas: ReturnType<typeof aFila>[] = []): BaseParaPaginas {
  return {
    leerBancos: async () => catalogoReal().map((b) => ({ id: b.id, nombre: b.name })),
    leerPromociones: async () => filas,
    leerPaginas: async () => [],
  };
}
const cosechar = (cliente: Parameters<typeof cosecharPaginas>[0], slugs: readonly string[]) => cosecharPaginas(cliente, base(), HOY, { ahora: AHORA, slugs });
const sinFallas = (r: Awaited<ReturnType<typeof cosecharPaginas>>) => motivosDeFallaPaginas(r.resumen, null, null);

function corrida(respuestas: Record<string, RespuestaFalsa | RespuestaFalsa[]> = {}) {
  const { fetch, pedidos } = fetchDePaginas(respuestas);
  const momentos: number[] = [];
  let reloj = 0;
  const esperar = vi.fn(async (ms: number) => {
    reloj += ms;
  });
  const fetchConReloj = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    momentos.push(reloj);
    return fetch(url, init);
  }) as unknown as typeof globalThis.fetch;
  const cliente = crearClientePaginas({ fetch: fetchConReloj, pausaMs: 1200, esperar, hoy: "2026-11-28" });
  return { cliente, pedidos, momentos };
}

describe("cosecharPaginas (US1)", () => {
  it("SC-001: ningún pedido va a /api/, todos están permitidos por robots.txt y llevan el agente", async () => {
    const { cliente, pedidos, momentos } = corrida();
    const slugs = [...SLUGS_CON_FIXTURE, "no-existe-nov26"];
    const cosecha = await cosechar(cliente, slugs);
    const { lecturas } = cosecha;

    expect(lecturas.map((l) => [l.slug, l.resultado])).toEqual([
      ...SLUGS_CON_FIXTURE.map((s) => [s, "vigente"]),
      ["no-existe-nov26", "inexistente"],
    ]);
    // robots.txt primero, después una página por slug, en orden.
    expect(pedidos.map((p) => p.url)).toEqual([ROBOTS, ...slugs.map((s) => `https://www.modo.com.ar/promos/${s}`)]);
    const reglas = leerRobots(archivoDePaginas("robots.txt"), AGENTE);
    for (const p of pedidos) {
      const url = new URL(p.url);
      expect(url.pathname).not.toContain("/api/");
      expect(reglas.permitido(url.pathname + url.search)).toBe(true);
      expect(p.cabeceras["user-agent"]).toMatch(/^VueltoBot\/.*https:\/\/github\.com\/Seminario-UADE\/vuelto/);
    }
    // Al menos 1 s entre dos pedidos seguidos (escenario 3).
    for (let i = 1; i < momentos.length; i++) expect(momentos[i]! - momentos[i - 1]!).toBeGreaterThanOrEqual(1000);
    expect(sinFallas(cosecha)).toEqual([]);
  });

  it("un robots.txt que prohíbe /promos/ frena la corrida sin pedir ninguna página", async () => {
    const { cliente, pedidos } = corrida({ [ROBOTS]: { estado: 200, cuerpo: "User-agent: *\nDisallow: /promos/\n" } });
    await expect(cosechar(cliente, ["coto-noviembre26"])).rejects.toThrow(/robots\.txt prohíbe \/promos\//);
    expect(pedidos.map((p) => p.url)).toEqual([ROBOTS]);
  });

  it("un robots.txt que prohíbe el sitemap también frena la corrida (escenario 4)", async () => {
    const { cliente, pedidos } = corrida({ [ROBOTS]: { estado: 200, cuerpo: "User-agent: VueltoBot\nDisallow: /sitemap.xml\n" } });
    await expect(cosechar(cliente, ["coto-noviembre26"])).rejects.toThrow(/sitemap/);
    expect(pedidos).toHaveLength(1);
  });

  it("un robots.txt caído (5xx) prohíbe todo y frena la corrida", async () => {
    const { cliente } = corrida({ [ROBOTS]: { estado: 503 } });
    await expect(cosechar(cliente, ["coto-noviembre26"])).rejects.toThrow(/robots\.txt/);
  });

  it("un robots.txt que prohíbe un slug deja esa promo como no_se_pudo_leer, sin pedirla, y no falla la corrida", async () => {
    const robots = { estado: 200, cuerpo: `${archivoDePaginas("robots.txt")}\nUser-agent: VueltoBot\nDisallow: /promos/20-farmaplus-nov26\n` };
    const { cliente, pedidos } = corrida({ [ROBOTS]: robots });
    const cosecha = await cosechar(cliente, ["coto-noviembre26", "20-farmaplus-nov26"]);
    expect(cosecha.lecturas.map((l) => l.resultado)).toEqual(["vigente", "no_se_pudo_leer"]);
    expect(cosecha.resumen.prohibidasPorRobots).toEqual(["20-farmaplus-nov26"]);
    expect(cosecha.cosecha.slugsSinDatos.has("20-farmaplus-nov26")).toBe(true);
    expect(pedidos.map((p) => p.url)).not.toContain("https://www.modo.com.ar/promos/20-farmaplus-nov26");
    expect(sinFallas(cosecha)).toEqual([]);
  });

  it("una página que no se pudo leer por un error de MODO hace fallar la corrida", async () => {
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/coto-noviembre26": { estado: 500 } });
    const cosecha = await cosechar(cliente, ["coto-noviembre26"]);
    expect(cosecha.lecturas[0]!.resultado).toBe("no_se_pudo_leer");
    expect(sinFallas(cosecha)).toEqual([expect.stringContaining("No se pudo leer la página de coto-noviembre26")]);
  });

  it("un 403 frena la corrida", async () => {
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/coto-noviembre26": { estado: 403 } });
    await expect(cosechar(cliente, ["coto-noviembre26"])).rejects.toThrow(/403/);
  });
});

describe("cosecharPaginas (US2): mapeo, capturas y catálogo de la base", () => {
  it("mapea las fixtures con el catálogo de la base, sin pedirle bancos a MODO, y no escribe bancos", async () => {
    const { cliente, pedidos } = corrida();
    const r = await cosechar(cliente, SLUGS_CON_FIXTURE);
    expect(pedidos.some((p) => p.url.includes("/banks"))).toBe(false);
    expect(r.cosecha.bancos).toBeNull();
    // Farmaplus y WICO (sección de entidades) y Petrelli (regla doble) publican; los demás se descartan con su motivo.
    const slugs = new Set(r.cosecha.publicables.map((p) => p.promocion.fuenteId.split("#")[0]));
    expect(slugs).toEqual(new Set(["20-farmaplus-nov26", "20-supermercadospetrelli-icbc-ene26", "combustibles-wico-nov26"]));
    // Coto nombra «Banco Columbia (Sólo en app bancaria)», que a propósito no tiene alias.
    expect(r.motivoPorSlug.get("coto-noviembre26")).toBe("banco_no_determinado");
    expect(r.resumen.bancosSinResolver).toMatchObject({ "Banco Columbia (Sólo en app bancaria)": 1 });
    expect(r.resumen.publicables).toBe(r.cosecha.publicables.length);
    expect(r.motivoPorSlug.get("2611-comafi-restaurantes-5off")).toBe("categoria_no_determinada");
    expect(r.resumen.etiquetasSinResolver).toMatchObject({ mc: 1 });
    expect(r.resumen.avisos.some((a) => a.startsWith("20-supermercadospetrelli-icbc-ene26:"))).toBe(true);
  });

  it("una captura por página leída: origen = URL de la página, contenido = la página extraída en JSON canónico (FR-021)", async () => {
    const { cliente } = corrida();
    const r = await cosechar(cliente, ["coto-noviembre26"]);
    expect(r.cosecha.capturas).toHaveLength(1);
    const captura = r.cosecha.capturas[0]!;
    expect(captura.origen).toBe("https://www.modo.com.ar/promos/coto-noviembre26");
    expect(Object.keys(JSON.parse(captura.contenido))).toEqual(["disparo", "etiquetas", "letraChica", "promocion", "tarjeta", "topesPorOferta"]);
    expect(captura.contenido).not.toContain("<html");
    expect(r.cosecha.publicables.every((p) => p.origen === captura.origen)).toBe(true);
  });

  it("sin lista de slugs, revisa los slugs activos de la base y descubre con el sitemap (FR-007)", async () => {
    const { cliente, pedidos } = corrida();
    const filas = [aFila(promocion({ fuenteId: "coto-noviembre26" }), "c")];
    const r = await cosecharPaginas(cliente, base(filas), HOY, { ahora: AHORA, barrido: 2 });
    expect(pedidos.map((p) => p.url)).toEqual([
      ROBOTS,
      "https://www.modo.com.ar/sitemap.xml",
      "https://www.modo.com.ar/promos/sitemap-ai.xml",
      "https://www.modo.com.ar/promos/coto-noviembre26",
      // Primera corrida: el sitemap no cuenta como nuevo, entra al barrido por su orden.
      "https://www.modo.com.ar/promos/2611-comafi-restaurantes-5off",
      "https://www.modo.com.ar/promos/combustibles-wico-nov26",
    ]);
    expect(r.resumen.pedidosPorMotivo).toEqual({ activa: 1, revision: 0, nueva: 0, destacada: 0, barrido: 2 });
    // sitemap-ai.xml no existe en el fetch falso: queda un aviso y la corrida sigue.
    expect(r.resumen.avisos.some((a) => a.includes("sitemap-ai.xml"))).toBe(true);
  });

  it("una página inexistente no da de baja sus filas (FR-022: hacen falta dos corridas); una terminada sí", async () => {
    const html = archivoDePaginas("coto-noviembre26.html").replace('\\"calculated_status\\":\\"running\\"', '\\"calculated_status\\":\\"finished\\"');
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/coto-noviembre26": { estado: 200, cuerpo: html } });
    const r = await cosechar(cliente, ["coto-noviembre26", "no-existe-nov26"]);
    expect(r.lecturas.map((l) => l.resultado)).toEqual(["terminada", "inexistente"]);
    expect([...r.cosecha.slugsSinDatos]).toEqual(["no-existe-nov26"]);
    expect(r.motivoPorSlug.get("coto-noviembre26")).toBe("terminada");
    expect(r.cosecha.publicables).toEqual([]);
  });

  it("un campo que la tabla no contempla es formato desconocido: no se da de baja y la corrida falla", async () => {
    const html = archivoDePaginas("20-farmaplus-nov26.html").replace('\\"days_of_week\\":\\"M\\"', '\\"days_of_week\\":\\"Q\\"');
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/20-farmaplus-nov26": { estado: 200, cuerpo: html } });
    const r = await cosechar(cliente, ["20-farmaplus-nov26"]);
    expect(r.resumen.formatoDesconocido).toEqual([{ slug: "20-farmaplus-nov26", ruta: "promotion.days_of_week" }]);
    expect(r.cosecha.slugsSinDatos.has("20-farmaplus-nov26")).toBe(true);
    expect(sinFallas(r)).toEqual([expect.stringContaining("Formato desconocido en 20-farmaplus-nov26")]);
  });

  it("una promo que no pasa la validación (banco fuera del catálogo de la corrida) queda no_publicable y sin baja", async () => {
    const { cliente } = corrida();
    const soloICBC: BaseParaPaginas = {
      leerBancos: async () => catalogoReal().map((b) => ({ id: b.id, nombre: b.name })),
      leerPromociones: async () => [],
      leerPaginas: async () => [],
    };
    const r = await cosecharPaginas(cliente, soloICBC, HOY, { ahora: AHORA, slugs: ["20-supermercadospetrelli-icbc-ene26", "20-supermercadospetrelli-icbc-ene26"] });
    expect(r.resumen.descartes.no_publicable).toBe(1);
    expect(r.cosecha.slugsSinDatos.has("20-supermercadospetrelli-icbc-ene26")).toBe(true);
  });

  it("filasDeLaCosecha da las filas como quedarían en la base", async () => {
    const { cliente } = corrida();
    const r = await cosechar(cliente, ["20-supermercadospetrelli-icbc-ene26"]);
    expect(filasDeLaCosecha(r.cosecha).map((f) => [f.fuente_id, f.tope_periodo, f.categoria_id])).toEqual([["20-supermercadospetrelli-icbc-ene26", "semanal", 1]]);
  });
});

describe("motivosDeFallaPaginas", () => {
  it("suma la publicación frenada, los slugs retenidos por compras y la comparación que no pasa", async () => {
    const { cliente } = corrida();
    const r = await cosechar(cliente, ["coto-noviembre26"]);
    const motivos = motivosDeFallaPaginas(
      r.resumen,
      { ok: false, motivo: "menos de la mitad", retenidosPorCompras: ["p"] },
      { pasa: false, reproducidas: 1, filasBase: 10, umbral: 0.9 } as never,
    );
    expect(motivos).toEqual([
      "menos de la mitad",
      expect.stringContaining("No se escribió p"),
      expect.stringContaining("La comparación no pasa: 1 de 10"),
    ]);
  });
});

describe("slugsActivos", () => {
  it("los slugs de las filas activas, sin repetir y sin el sufijo de la promo partida", () => {
    const filas = [
      aFila(promocion({ fuenteId: "coto-noviembre26" }), "c"),
      aFila(promocion({ fuenteId: "20-farmaplus-nov26#b-88d8705e" }), "c"),
      aFila(promocion({ fuenteId: "20-farmaplus-nov26#b-bcfcac03" }), "c"),
      { ...aFila(promocion({ fuenteId: "vieja-oct25" }), "c"), dada_de_baja_en: "2026-11-01T00:00:00Z" },
    ];
    expect(slugsActivos(filas)).toEqual(["coto-noviembre26", "20-farmaplus-nov26"]);
  });
});

describe("cosecharPaginas (US3): descubrimiento y registro de páginas", () => {
  const SITEMAP = "https://www.modo.com.ar/sitemap.xml";
  const NO_EXISTE = "no-existe-nov26";
  const conRegistro = (filas: ReturnType<typeof aFila>[], registro: FilaPaginaModo[]): BaseParaPaginas => ({
    ...base(filas),
    leerPaginas: async () => registro,
  });
  const activa = (slug: string) => aFila(promocion({ fuenteId: slug }), "c");

  it("la primera corrida registra todo el sitemap: lo leído con su resultado y el resto como vista_sin_leer", async () => {
    const { cliente } = corrida();
    const r = await cosecharPaginas(cliente, base([activa("coto-noviembre26")]), HOY, { ahora: "2026-11-28T07:17:00.000Z", barrido: 0 });
    expect(r.cosecha.paginas).toHaveLength(18);
    const coto = r.cosecha.paginas.find((f) => f.slug === "coto-noviembre26")!;
    expect(coto).toMatchObject({ resultado: "vigente", ultima_lectura_en: "2026-11-28T07:17:00.000Z", primera_vez_en_sitemap: HOY, orden_en_sitemap: 3 });
    expect(r.cosecha.paginas.filter((f) => f.resultado === "vista_sin_leer")).toHaveLength(17);
  });

  it("con --comparar no devuelve registro para escribir (FR-010)", async () => {
    const { cliente } = corrida();
    const r = await cosecharPaginas(cliente, base([activa("coto-noviembre26")]), HOY, { ahora: AHORA, barrido: 0, comparar: true });
    expect(r.cosecha.paginas).toEqual([]);
    expect(r.resumen.inexistentesDadosDeBaja).toEqual([]);
  });

  it("con registro, una URL nueva del sitemap se pide en esa corrida (escenario 1)", async () => {
    const primera = await cosecharPaginas(corrida().cliente, base([]), HOY, { ahora: AHORA, barrido: 0 });
    const sitemap = archivoDePaginas("sitemap.xml").replace(
      "<url>",
      "<url><loc>https://www.modo.com.ar/promos/coto-noviembre26-bis</loc></url>\n  <url>",
    );
    const { cliente, pedidos } = corrida({ [SITEMAP]: { estado: 200, cuerpo: sitemap } });
    const r = await cosecharPaginas(cliente, conRegistro([], primera.cosecha.paginas), HOY, { ahora: AHORA, barrido: 0 });
    expect(r.resumen.pedidosPorMotivo).toMatchObject({ nueva: 1, barrido: 0 });
    expect(pedidos.map((p) => p.url)).toContain("https://www.modo.com.ar/promos/coto-noviembre26-bis");
  });

  it("T034: una página inexistente se da de baja recién la segunda corrida seguida (FR-022)", async () => {
    const filas = [activa(NO_EXISTE)];
    const primera = await cosecharPaginas(corrida().cliente, base(filas), HOY, { ahora: AHORA, barrido: 0 });
    expect(primera.cosecha.slugsSinDatos.has(NO_EXISTE)).toBe(true);
    expect(primera.resumen.inexistentesDadosDeBaja).toEqual([]);
    const registro = primera.cosecha.paginas;
    expect(registro.find((f) => f.slug === NO_EXISTE)).toMatchObject({ resultado: "inexistente", inexistente_seguidas: 1 });

    const segunda = await cosecharPaginas(corrida().cliente, conRegistro(filas, registro), HOY, { ahora: AHORA, barrido: 0 });
    expect(segunda.cosecha.slugsSinDatos.has(NO_EXISTE)).toBe(false);
    expect(segunda.resumen.inexistentesDadosDeBaja).toEqual([NO_EXISTE]);
    expect(segunda.cosecha.paginas.find((f) => f.slug === NO_EXISTE)).toMatchObject({ inexistente_seguidas: 2 });
  });

  it("si entre los dos 404 la página respondió bien, la cuenta vuelve a empezar", async () => {
    const filas = [activa("coto-noviembre26")];
    const registro = [filaPaginaModo({ slug: "coto-noviembre26", resultado: "inexistente", inexistente_seguidas: 1 })];
    const r = await cosecharPaginas(corrida().cliente, conRegistro(filas, registro), HOY, { ahora: AHORA, barrido: 0 });
    expect(r.resumen.inexistentesDadosDeBaja).toEqual([]);
    expect(r.cosecha.paginas.find((f) => f.slug === "coto-noviembre26")).toMatchObject({ resultado: "vigente", inexistente_seguidas: 0 });
  });

  it("un sitemap caído deja un aviso y la corrida sigue con las páginas conocidas", async () => {
    const { cliente, pedidos } = corrida({ [SITEMAP]: { estado: 503 } });
    const r = await cosecharPaginas(cliente, base([activa("coto-noviembre26")]), HOY, { ahora: AHORA, barrido: 5 });
    expect(r.lecturas.map((l) => l.slug)).toEqual(["coto-noviembre26"]);
    expect(r.resumen.avisos.some((a) => a.includes("sitemap.xml"))).toBe(true);
    expect(pedidos.filter((p) => p.url === SITEMAP).length).toBeGreaterThan(0);
  });

  it("un 403 en el sitemap frena la corrida", async () => {
    const { cliente } = corrida({ [SITEMAP]: { estado: 403 } });
    await expect(cosecharPaginas(cliente, base([]), HOY, { ahora: AHORA })).rejects.toThrow(/403/);
  });
});

describe("cosecharPaginas (US4): cambios de formato de MODO", () => {
  const SIN_PAYLOAD = { estado: 200, cuerpo: "<!doctype html><html><head><title>MODO</title></head><body>Promos</body></html>" };
  const activa = (slug: string) => aFila(promocion({ fuenteId: slug }), "c");
  const COTO = "https://www.modo.com.ar/promos/coto-noviembre26";

  it("T035: un slug activo cuya página perdió el payload es formato desconocido, no se da de baja y la corrida falla", async () => {
    const { cliente } = corrida({ [COTO]: SIN_PAYLOAD });
    const r = await cosecharPaginas(cliente, base([activa("coto-noviembre26")]), HOY, { ahora: AHORA, slugs: ["coto-noviembre26"] });
    expect(r.lecturas[0]).toMatchObject({ slug: "coto-noviembre26", resultado: "no_se_pudo_leer", error: expect.stringContaining("ya no trae la promo") });
    expect(r.cosecha.slugsSinDatos.has("coto-noviembre26")).toBe(true);
    expect(r.resumen.formatoDesconocido).toEqual([{ slug: "coto-noviembre26", ruta: "página sin objeto de promo" }]);
    expect(r.motivoPorSlug.get("coto-noviembre26")).toBe("formato_desconocido");
    expect(motivosDeFallaPaginas(r.resumen, null, null)).toEqual([expect.stringContaining("Formato desconocido en coto-noviembre26")]);
    // El registro la deja «no se pudo leer»: se revisa mañana.
    expect(r.cosecha.paginas.find((f) => f.slug === "coto-noviembre26")).toMatchObject({ resultado: "no_se_pudo_leer", inexistente_seguidas: 0 });
  });

  it("también es formato desconocido si el registro la tenía vigente, aunque no esté activa en la base", async () => {
    const { cliente } = corrida({ [COTO]: SIN_PAYLOAD });
    const conRegistro: BaseParaPaginas = { ...base([]), leerPaginas: async () => [filaPaginaModo({ slug: "coto-noviembre26", resultado: "vigente" })] };
    const r = await cosecharPaginas(cliente, conRegistro, HOY, { ahora: AHORA, slugs: ["coto-noviembre26"] });
    expect(r.resumen.formatoDesconocido).toHaveLength(1);
  });

  it("el aviso no se apaga al día siguiente: una promo que solo el registro conocía sigue fallando", async () => {
    const registro = [filaPaginaModo({ slug: "coto-noviembre26", resultado: "vigente" })];
    const conRegistro = (filas: FilaPaginaModo[]): BaseParaPaginas => ({ ...base([]), leerPaginas: async () => filas });
    const primera = await cosecharPaginas(corrida({ [COTO]: SIN_PAYLOAD }).cliente, conRegistro(registro), HOY, { ahora: AHORA, slugs: ["coto-noviembre26"] });
    expect(primera.cosecha.paginas[0]).toMatchObject({ resultado: "no_se_pudo_leer", fin_de_vigencia: "2027-02-28" });
    const segunda = await cosecharPaginas(corrida({ [COTO]: SIN_PAYLOAD }).cliente, conRegistro(primera.cosecha.paginas), HOY, {
      ahora: AHORA,
      slugs: ["coto-noviembre26"],
    });
    expect(segunda.resumen.formatoDesconocido).toHaveLength(1);
    expect(motivosDeFallaPaginas(segunda.resumen, null, null)).toHaveLength(1);
  });

  it("una página que nunca trajo una promo y no se pudo leer no cuenta como conocida", async () => {
    const registro = [filaPaginaModo({ slug: "landing-verano", resultado: "no_se_pudo_leer", fin_de_vigencia: null })];
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/landing-verano": SIN_PAYLOAD });
    const r = await cosecharPaginas(cliente, { ...base([]), leerPaginas: async () => registro }, HOY, { ahora: AHORA, slugs: ["landing-verano"] });
    expect(r.lecturas[0]!.resultado).toBe("no_es_promo");
    expect(r.resumen.formatoDesconocido).toEqual([]);
  });

  it("T035: una URL nueva sin payload es no_es_promo y la corrida no falla", async () => {
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/landing-verano": SIN_PAYLOAD });
    const r = await cosecharPaginas(cliente, base([]), HOY, { ahora: AHORA, slugs: ["landing-verano"] });
    expect(r.lecturas[0]!.resultado).toBe("no_es_promo");
    expect(r.resumen.formatoDesconocido).toEqual([]);
    expect(motivosDeFallaPaginas(r.resumen, null, null)).toEqual([]);
    expect(r.cosecha.paginas.find((f) => f.slug === "landing-verano")).toMatchObject({ resultado: "no_es_promo" });
  });

  it("T035: si publicaría menos de la mitad de las filas activas, no escribe nada (el resguardo vale con la fuente nueva)", async () => {
    const { cliente } = corrida();
    const filas = [activa("coto-noviembre26"), ...Array.from({ length: 39 }, (_, i) => activa(`vieja-${i}`))];
    const r = await cosecharPaginas(cliente, base(filas), HOY, { ahora: AHORA, slugs: ["coto-noviembre26"] });
    const escrituras: string[] = [];
    const anotar = (nombre: string) => async () => {
      escrituras.push(nombre);
    };
    const clienteBase: ClienteBase = {
      leerCategorias: async () => [],
      leerBancos: async () => [],
      leerPromociones: async () => filas,
      leerUltimasCapturas: async () => [],
      leerPaginas: async () => [],
      comprasEnElPeriodo: async () => [],
      guardarCategorias: anotar("categorias"),
      guardarBancos: anotar("bancos"),
      guardarCapturas: async () => {
        escrituras.push("capturas");
        return [];
      },
      guardarPromociones: anotar("promociones"),
      guardarPaginas: anotar("paginas"),
      darDeBaja: anotar("bajas"),
    };
    const publicacion = await publicar(r.cosecha, clienteBase, { aplicar: true, ahora: () => AHORA });
    expect(publicacion).toMatchObject({ ok: false, aplicado: false, motivo: expect.stringMatching(/menos de la mitad/) });
    expect(escrituras).toEqual([]);
    expect(motivosDeFallaPaginas(r.resumen, publicacion, null)).toContainEqual(expect.stringMatching(/menos de la mitad/));
  });

  it("una página prohibida por robots.txt no hace fallar la corrida", async () => {
    const robots = { estado: 200, cuerpo: `${archivoDePaginas("robots.txt")}\nUser-agent: VueltoBot\nDisallow: /promos/coto-noviembre26\n` };
    const { cliente } = corrida({ [ROBOTS]: robots });
    const r = await cosecharPaginas(cliente, base([activa("coto-noviembre26")]), HOY, { ahora: AHORA, slugs: ["coto-noviembre26"] });
    expect(r.resumen.prohibidasPorRobots).toEqual(["coto-noviembre26"]);
    expect(motivosDeFallaPaginas(r.resumen, null, null)).toEqual([]);
  });
});

describe("resumen de la corrida de páginas (FR-023, T037)", () => {
  const publicacionVacia = (aplicado: boolean) => ({
    ok: true,
    aplicado,
    motivo: null,
    retenidosPorCompras: [],
    resumen: {
      categorias: { insertar: 0, actualizar: 0 },
      bancos: { insertar: 0, actualizar: 0 },
      capturas: { nuevas: 1, sinCambios: 0 },
      paginas: 21,
      promociones: { insertar: 3, actualizar: 1, reactivar: 0, darDeBaja: 2, sinCambios: 7 },
    },
  });

  it("cuenta los pedidos por superficie, incluidos los reintentos", async () => {
    const coto = "https://www.modo.com.ar/promos/coto-noviembre26";
    const { cliente } = corrida({ [coto]: [{ estado: 503 }, { estado: 200, cuerpo: archivoDePaginas("coto-noviembre26.html") }] });
    const r = await cosecharPaginas(cliente, base([aFila(promocion({ fuenteId: "coto-noviembre26" }), "c")]), HOY, { ahora: AHORA, barrido: 1 });
    expect(r.resumen.pedidosPorSuperficie).toEqual({
      robots: { pedidos: 1, reintentos: 0 },
      sitemaps: { pedidos: 2, reintentos: 0 },
      paginas: { pedidos: 2, reintentos: 1 },
    });
  });

  it("controla las cadenas grandes por comercio: activas en la base y filas de la corrida", () => {
    const filas = [
      aFila(promocion({ fuenteId: "a", comercio: "Carrefour Hiper" }), "c"),
      { ...aFila(promocion({ fuenteId: "b", comercio: "Coto" }), "c"), dada_de_baja_en: "2026-11-01T00:00:00Z" },
    ];
    const cadenas = controlDeCadenas(filas, { publicables: [{ promocion: promocion({ comercio: "COTO" }), origen: "o" }] });
    expect(cadenas.Carrefour).toEqual({ activasEnBase: 1, publicables: 0 });
    expect(cadenas.Coto).toEqual({ activasEnBase: 0, publicables: 1 });
    expect(Object.keys(cadenas)).toContain("La Anónima");
  });

  it("el Markdown trae superficies, descubrimiento, publicación, sin resolver, avisos y cadenas", async () => {
    const { cliente } = corrida();
    const r = await cosecharPaginas(cliente, base([aFila(promocion({ fuenteId: "coto-noviembre26" }), "c")]), HOY, { ahora: AHORA, barrido: 2 });
    const resumen = {
      ...r.resumen,
      bancosSinResolver: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`Banco ${i}`, i + 1])),
      avisos: Array.from({ length: 25 }, (_, i) => `aviso ${i}`),
      cadenas: { ...r.resumen.cadenas, Coto: { activasEnBase: 4, publicables: 3 } },
    };
    const md = resumenParaActionsPaginas(resumen, publicacionVacia(true), null);
    expect(md).toContain("páginas públicas, escribe): salió bien");
    expect(md).toContain("| robots | 1 | 0 |");
    expect(md).toContain("| sitemaps | 2 | 0 |");
    expect(md).toContain("activas 1, revisadas 0, nuevas 0, destacadas 0, del barrido 2");
    expect(md).toContain("3 nuevas, 1 cambiadas, 0 reactivadas, 2 bajas, 7 sin cambios");
    expect(md).toContain("Banco 11 (12), Banco 10 (11)");
    expect(md).toContain("y 2 más");
    expect(md).toContain("### Avisos (25)");
    expect(md).toContain("… y 5 más en el registro de la corrida");
    expect(md).toContain("| Coto | 4 | 3 |");
    expect(md).toContain("| Carrefour | 0 | 0 |");

    // Un reporte real: sin filas en la base, la comparación no pasa.
    const comparacion = resumenParaActionsPaginas(r.resumen, null, compararConLaBase([], [], () => null));
    expect(comparacion).toContain("comparación, no escribe): FALLÓ");
    expect(comparacion).toContain("no se publica en modo comparación");
    expect(comparacion).toContain("Etiquetas sin resolver: ");
  });

  it("con una lista fija de slugs lo dice, y en prueba marca que no escribe", async () => {
    const { cliente } = corrida();
    const r = await cosechar(cliente, ["coto-noviembre26"]);
    const md = resumenParaActionsPaginas({ ...r.resumen, etiquetasSinResolver: {} }, publicacionVacia(false), null);
    expect(md).toContain("prueba, no escribe");
    expect(md).toContain("Etiquetas sin resolver: ninguno");
    expect(md).toContain("lista de slugs fija");
    expect(md).toContain("Avisos (0)");
  });
});
