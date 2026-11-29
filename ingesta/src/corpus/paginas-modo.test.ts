import { describe, expect, it, vi } from "vitest";
import { crearClientePaginas, estadoDeLaPagina, urlDePagina } from "./paginas-modo.ts";
import type { OpcionesPaginas } from "./paginas-modo.ts";
import { AGENTE } from "./robots.ts";
import { paginaPromo } from "./test/fabricas.ts";
import { fetchDePaginas, archivoDePaginas, SLUGS_CON_FIXTURE } from "./test/modo-falso.ts";
import type { RespuestaFalsa } from "./test/modo-falso.ts";

const BASE = "https://www.modo.com.ar";
const ROBOTS = `${BASE}/robots.txt`;
const pagina = (slug: string) => `${BASE}/promos/${slug}`;

function cliente(respuestas: Record<string, RespuestaFalsa | RespuestaFalsa[]> = {}, extra: Partial<OpcionesPaginas> = {}) {
  const { fetch, pedidos } = fetchDePaginas(respuestas);
  const esperar = vi.fn<(ms: number) => Promise<void>>(async () => {});
  const c = crearClientePaginas({ fetch, pausaMs: 1200, esperar, hoy: "2026-11-28", ...extra });
  return { c, pedidos, esperar, fetch };
}

describe("crearClientePaginas: identificación y pausa (FR-003, RNF-13)", () => {
  it("se identifica con el agente VueltoBot y su URL de contacto en cada pedido", async () => {
    const { c, pedidos } = cliente();
    await c.robots();
    await c.pagina("coto-noviembre26");
    await c.sitemap(`${BASE}/sitemap.xml`);
    expect(AGENTE).toBe("VueltoBot/1.0 (+https://github.com/Seminario-UADE/vuelto)");
    expect(pedidos).toHaveLength(3);
    for (const p of pedidos) expect(p.cabeceras["user-agent"]).toBe(AGENTE);
  });

  it("espera la pausa antes de cada pedido salvo el primero", async () => {
    const { c, esperar } = cliente();
    await c.robots();
    await c.pagina("coto-noviembre26");
    await c.pagina("20-farmaplus-nov26");
    expect(esperar.mock.calls.map(([ms]) => ms)).toEqual([1200, 1200]);
  });

  it("una pausa menor a 1000 ms es un error", () => {
    expect(() => cliente({}, { pausaMs: 999 })).toThrow(/1000/);
  });
});

describe("crearClientePaginas: rutas que no se piden (FR-001, FR-002)", () => {
  it("una página antes de leer robots.txt es un error de programación", async () => {
    const { c, pedidos } = cliente();
    await expect(c.pagina("coto-noviembre26")).rejects.toThrow(/robots/);
    expect(pedidos).toHaveLength(0);
  });

  it("rechaza cualquier URL con /api/ antes de pedirla, aunque robots.txt la permita", async () => {
    const { c, pedidos } = cliente();
    await c.robots();
    await expect(c.sitemap(`${BASE}/promos/api/rewards/banks`)).rejects.toThrow(/\/api\//);
    await expect(c.sitemap(`${BASE}/api/sitemap.xml`)).rejects.toThrow(/\/api\//);
    expect(pedidos.map((p) => p.url)).toEqual([ROBOTS]);
  });

  it("un slug llamado api tampoco se pide", async () => {
    const { c, pedidos } = cliente();
    await c.robots();
    const lectura = await c.pagina("api");
    expect(lectura).toMatchObject({ slug: "api", resultado: "no_se_pudo_leer", pagina: null });
    expect(pedidos).toHaveLength(1);
    expect(urlDePagina("x")).toBe(`${BASE}/promos/x`);
  });

  it("rechaza un sitemap fuera de www.modo.com.ar", async () => {
    const { c } = cliente();
    await c.robots();
    await expect(c.sitemap("https://otro.com/sitemap.xml")).rejects.toThrow(/modo\.com\.ar/);
  });

  it("una página prohibida por robots.txt queda como no_se_pudo_leer, sin pedirla", async () => {
    const robots = { estado: 200, cuerpo: "User-agent: *\nDisallow: /promos/coto-noviembre26\n" };
    const { c, pedidos } = cliente({ [ROBOTS]: robots });
    await c.robots();
    const lectura = await c.pagina("coto-noviembre26");
    expect(lectura).toMatchObject({ resultado: "no_se_pudo_leer", pagina: null, error: expect.stringContaining("robots.txt") });
    expect(pedidos.map((p) => p.url)).toEqual([ROBOTS]);
  });

  it("un sitemap prohibido por robots.txt lanza sin pedirlo", async () => {
    const { c, pedidos } = cliente({ [ROBOTS]: { estado: 200, cuerpo: "User-agent: *\nDisallow: /sitemap\n" } });
    await c.robots();
    await expect(c.sitemap(`${BASE}/sitemap.xml`)).rejects.toThrow(/robots/);
    expect(pedidos).toHaveLength(1);
  });

  it("un slug inseguro no se pide", async () => {
    const { c, pedidos } = cliente();
    await c.robots();
    expect((await c.pagina("../x")).resultado).toBe("no_se_pudo_leer");
    expect(pedidos).toHaveLength(1);
  });
});

describe("crearClientePaginas: robots.txt (RFC 9309)", () => {
  it("con el robots.txt real de MODO las páginas de promo están permitidas", async () => {
    const { c } = cliente();
    const reglas = await c.robots();
    expect(reglas.permitido("/promos/coto-noviembre26")).toBe(true);
    expect(reglas.permitido("/api/x")).toBe(false);
  });

  it("un 404 de robots.txt permite todo", async () => {
    const { c } = cliente({ [ROBOTS]: { estado: 404 } });
    expect((await c.robots()).permitido("/promos/x")).toBe(true);
  });

  it("un 5xx de robots.txt se reintenta y, si sigue, prohíbe todo", async () => {
    const { c, pedidos } = cliente({ [ROBOTS]: { estado: 503 } });
    const reglas = await c.robots();
    expect(reglas.permitido("/promos/x")).toBe(false);
    expect(pedidos).toHaveLength(3);
  });

  it("un 403 de robots.txt es un 4xx: permite todo y no frena la corrida (FR-002)", async () => {
    const { c } = cliente({ [ROBOTS]: { estado: 403 } });
    expect((await c.robots()).permitido("/promos/x")).toBe(true);
  });

  it("una redirección de robots.txt dentro de MODO se sigue", async () => {
    const { c, pedidos } = cliente({
      [ROBOTS]: { estado: 301, cabeceras: { Location: "/robots-nuevo.txt" } },
      [`${BASE}/robots-nuevo.txt`]: { estado: 200, cuerpo: "User-agent: *\nDisallow: /promos/\n" },
    });
    expect((await c.robots()).permitido("/promos/x")).toBe(false);
    expect(pedidos.map((p) => p.url)).toEqual([ROBOTS, `${BASE}/robots-nuevo.txt`]);
  });

  it("una redirección de robots.txt fuera de MODO o más de 5 seguidas cuentan como no disponible (todo permitido)", async () => {
    const afuera = cliente({ [ROBOTS]: { estado: 302, cabeceras: { Location: "https://otro.com/robots.txt" } } });
    expect((await afuera.c.robots()).permitido("/promos/x")).toBe(true);
    expect(afuera.pedidos).toHaveLength(1);
    const enCirculo = cliente({ [ROBOTS]: { estado: 302, cabeceras: { Location: "/robots.txt" } } });
    expect((await enCirculo.c.robots()).permitido("/promos/x")).toBe(true);
    expect(enCirculo.pedidos).toHaveLength(6);
  });

  it("un corte de red al pedir robots.txt prohíbe todo", async () => {
    const esperar = vi.fn(async () => {});
    const fetch = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof globalThis.fetch;
    const c = crearClientePaginas({ fetch, pausaMs: 1000, esperar, hoy: "2026-11-28" });
    expect((await c.robots()).permitido("/promos/x")).toBe(false);
  });
});

describe("crearClientePaginas: lectura de una página", () => {
  it.each(SLUGS_CON_FIXTURE)("lee la fixture de %s como vigente", async (slug) => {
    const { c } = cliente();
    await c.robots();
    const lectura = await c.pagina(slug);
    expect(lectura.resultado).toBe("vigente");
    expect(lectura.error).toBeNull();
    expect(lectura.pagina?.promocion.slug).toBe(slug);
  });

  it("404 y 410 dan inexistente", async () => {
    const { c } = cliente({ [pagina("vieja")]: { estado: 410 } });
    await c.robots();
    expect((await c.pagina("no-existe")).resultado).toBe("inexistente");
    expect((await c.pagina("vieja")).resultado).toBe("inexistente");
  });

  it("una redirección fuera de /promos/<slug> da inexistente, sin seguirla", async () => {
    const { c, pedidos } = cliente({ [pagina("se-fue")]: { estado: 308, cabeceras: { Location: "https://www.modo.com.ar/promos" } } });
    await c.robots();
    expect((await c.pagina("se-fue")).resultado).toBe("inexistente");
    expect(pedidos.map((p) => p.url)).toEqual([ROBOTS, pagina("se-fue")]);
  });

  it("una redirección a otro sitio o a otro slug da inexistente", async () => {
    const { c } = cliente({
      [pagina("a")]: { estado: 302, cabeceras: { Location: "https://otro.com/promos/a" } },
      [pagina("b")]: { estado: 301, cabeceras: { Location: "/promos/otro-slug" } },
      [pagina("c")]: { estado: 302 },
    });
    await c.robots();
    expect((await c.pagina("a")).resultado).toBe("inexistente");
    expect((await c.pagina("b")).resultado).toBe("inexistente");
    expect((await c.pagina("c")).resultado).toBe("inexistente");
  });

  it("una redirección a la misma página (con barra o query) se sigue", async () => {
    const { c, pedidos } = cliente({
      [pagina("coto")]: { estado: 308, cabeceras: { Location: "/promos/coto-noviembre26/" } },
      [`${pagina("coto-noviembre26")}/`]: { estado: 200, cuerpo: archivoDePaginas("coto-noviembre26.html") },
    });
    await c.robots();
    // `coto` redirige a otro slug: inexistente. La que redirige a sí misma con barra se sigue.
    expect((await c.pagina("coto")).resultado).toBe("inexistente");
    const c2 = cliente({
      [pagina("coto-noviembre26")]: { estado: 308, cabeceras: { Location: "/promos/coto-noviembre26/?ref=x" } },
      [`${pagina("coto-noviembre26")}/?ref=x`]: { estado: 200, cuerpo: archivoDePaginas("coto-noviembre26.html") },
    });
    await c2.c.robots();
    expect((await c2.c.pagina("coto-noviembre26")).resultado).toBe("vigente");
    expect(c2.pedidos.map((p) => p.url)).toEqual([ROBOTS, pagina("coto-noviembre26"), `${pagina("coto-noviembre26")}/?ref=x`]);
    expect(pedidos).toHaveLength(2);
  });

  it("los pedidos de página no siguen redirecciones solos", async () => {
    const { c, fetch } = cliente();
    await c.robots();
    await c.pagina("coto-noviembre26");
    const init = vi.mocked(fetch).mock.calls[1]![1]!;
    expect(init.redirect).toBe("manual");
  });

  it("un 200 sin payload de promo da no_es_promo con el motivo", async () => {
    const { c } = cliente({ [pagina("institucional")]: { estado: 200, cuerpo: "<html><body>Hola</body></html>" } });
    await c.robots();
    expect(await c.pagina("institucional")).toMatchObject({ resultado: "no_es_promo", pagina: null, error: expect.stringContaining("payload") });
  });

  it("un 5xx se reintenta y, si se recupera, la página se lee", async () => {
    const { c, pedidos } = cliente({ [pagina("coto-noviembre26")]: [{ estado: 502 }, { estado: 200, cuerpo: archivoDePaginas("coto-noviembre26.html") }] });
    await c.robots();
    expect((await c.pagina("coto-noviembre26")).resultado).toBe("vigente");
    expect(pedidos).toHaveLength(3);
  });

  it("cuenta los pedidos por superficie y los reintentos aparte (FR-023)", async () => {
    const { c } = cliente({ [pagina("coto-noviembre26")]: [{ estado: 502 }, { estado: 200, cuerpo: archivoDePaginas("coto-noviembre26.html") }] });
    expect(c.pedidos()).toEqual({ robots: { pedidos: 0, reintentos: 0 }, sitemaps: { pedidos: 0, reintentos: 0 }, paginas: { pedidos: 0, reintentos: 0 } });
    await c.robots();
    await c.sitemap(`${BASE}/sitemap.xml`);
    await c.pagina("coto-noviembre26");
    await c.pagina("no-existe-nov26");
    const cuenta = c.pedidos();
    expect(cuenta).toEqual({ robots: { pedidos: 1, reintentos: 0 }, sitemaps: { pedidos: 1, reintentos: 0 }, paginas: { pedidos: 2, reintentos: 1 } });
    // Es una copia: modificarla no cambia la cuenta del cliente.
    cuenta.paginas.pedidos = 99;
    expect(c.pedidos().paginas.pedidos).toBe(2);
  });

  it("un 5xx que no se recupera da no_se_pudo_leer tras los reintentos (2 por defecto)", async () => {
    const { c, pedidos } = cliente({ [pagina("x")]: { estado: 500 } });
    await c.robots();
    expect(await c.pagina("x")).toMatchObject({ resultado: "no_se_pudo_leer", error: expect.stringContaining("500") });
    expect(pedidos).toHaveLength(4);
  });

  it("un corte de red o un timeout se reintentan", async () => {
    let llamadas = 0;
    const { fetch: base } = fetchDePaginas();
    const fetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      if (String(url).endsWith("/x") && llamadas++ < 5) {
        throw Object.assign(new Error("se agotó"), { name: "TimeoutError" });
      }
      return base(url, init);
    }) as unknown as typeof globalThis.fetch;
    const c = crearClientePaginas({ fetch, pausaMs: 1000, esperar: async () => {}, hoy: "2026-11-28" });
    await c.robots();
    expect(await c.pagina("x")).toMatchObject({ resultado: "no_se_pudo_leer", error: expect.stringMatching(/ms/) });
    expect(llamadas).toBe(3);
  });

  it("un 429 espera lo que pide Retry-After, con tope de 60 s, y después reintenta", async () => {
    const { c, esperar } = cliente({
      [pagina("coto-noviembre26")]: [
        { estado: 429, cabeceras: { "Retry-After": "5" } },
        { estado: 429, cabeceras: { "Retry-After": "600" } },
        { estado: 200, cuerpo: archivoDePaginas("coto-noviembre26.html") },
      ],
    });
    await c.robots();
    expect((await c.pagina("coto-noviembre26")).resultado).toBe("vigente");
    expect(esperar.mock.calls.map(([ms]) => ms)).toEqual([1200, 5000, 60_000]);
  });

  it("un 429 que no se va da no_se_pudo_leer tras el tope de reintentos (4 por defecto)", async () => {
    const { c, pedidos } = cliente({ [pagina("x")]: { estado: 429 } });
    await c.robots();
    expect(await c.pagina("x")).toMatchObject({ resultado: "no_se_pudo_leer", error: expect.stringContaining("429") });
    expect(pedidos).toHaveLength(6);
  });

  it("un 403 lanza un error que frena la corrida", async () => {
    const { c } = cliente({ [pagina("x")]: { estado: 403 } });
    await c.robots();
    await expect(c.pagina("x")).rejects.toThrow(/403/);
  });

  it("otro 4xx da no_se_pudo_leer", async () => {
    const { c } = cliente({ [pagina("x")]: { estado: 400 } });
    await c.robots();
    expect(await c.pagina("x")).toMatchObject({ resultado: "no_se_pudo_leer", error: expect.stringContaining("400") });
  });
});

describe("crearClientePaginas: sitemap", () => {
  it("devuelve el XML del sitemap", async () => {
    const { c } = cliente();
    await c.robots();
    expect(await c.sitemap(`${BASE}/sitemap.xml`)).toContain("<urlset");
  });

  it("usa un tiempo máximo propio de 120 s", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const { c } = cliente();
    await c.robots();
    await c.sitemap(`${BASE}/sitemap.xml`);
    await c.pagina("coto-noviembre26");
    expect(timeout.mock.calls.map(([ms]) => ms)).toEqual([30_000, 120_000, 30_000]);
    timeout.mockRestore();
  });

  it("un sitemap que no está (404) o un 5xx persistente lanzan", async () => {
    const { c } = cliente({ [`${BASE}/sitemap-ai.xml`]: { estado: 500 } });
    await c.robots();
    await expect(c.sitemap(`${BASE}/no-hay.xml`)).rejects.toThrow(/404/);
    await expect(c.sitemap(`${BASE}/sitemap-ai.xml`)).rejects.toThrow(/500/);
  });
});

describe("estadoDeLaPagina", () => {
  const conPromocion = (cambios: Record<string, unknown>) => {
    const p = paginaPromo();
    return paginaPromo({ promocion: { ...p.promocion, ...cambios } });
  };

  it("running y activa: vigente; next_for_product: por_empezar (relevamiento T014)", () => {
    expect(estadoDeLaPagina(paginaPromo(), "2026-11-28")).toBe("vigente");
    expect(estadoDeLaPagina(conPromocion({ calculated_status: "next_for_product" }), "2026-11-28")).toBe("por_empezar");
  });

  it("finished y finished_for_product: terminada aunque stop_date no haya pasado", () => {
    expect(estadoDeLaPagina(conPromocion({ calculated_status: "finished" }), "2026-11-28")).toBe("terminada");
    expect(estadoDeLaPagina(conPromocion({ calculated_status: "finished_for_product" }), "2026-11-28")).toBe("terminada");
  });

  it("no activa o con stop_date pasado: terminada", () => {
    expect(estadoDeLaPagina(conPromocion({ status: "inactive" }), "2026-11-28")).toBe("terminada");
    expect(estadoDeLaPagina(conPromocion({ stop_date: "2026-11-27" }), "2026-11-28")).toBe("terminada");
    expect(estadoDeLaPagina(conPromocion({ stop_date: "2026-11-28" }), "2026-11-28")).toBe("vigente");
  });

  it("un calculated_status desconocido da null (formato desconocido), nunca un supuesto", () => {
    expect(estadoDeLaPagina(conPromocion({ calculated_status: "scheduled" }), "2026-11-28")).toBeNull();
    expect(estadoDeLaPagina(conPromocion({ calculated_status: undefined }), "2026-11-28")).toBeNull();
  });

  it("una promo activa con calculated_status desconocido queda no_se_pudo_leer en el cliente", async () => {
    const html = archivoDePaginas("coto-noviembre26.html").replace('\\"calculated_status\\":\\"running\\"', '\\"calculated_status\\":\\"rara\\"');
    const { c } = cliente({ [pagina("coto-noviembre26")]: { estado: 200, cuerpo: html } });
    await c.robots();
    expect(await c.pagina("coto-noviembre26")).toMatchObject({ resultado: "no_se_pudo_leer", error: expect.stringContaining("rara") });
  });
});
