/**
 * Prueba de integración de la fuente nueva (spec 017, US1, T013): una cosecha de páginas con el
 * `fetch` falso, que registra cada pedido. SC-001: el 0 % de los pedidos va a rutas de API y el
 * 100 % está permitido por el `robots.txt` de la corrida.
 */
import { describe, expect, it, vi } from "vitest";
import { codigoDeSalidaPaginas, cosecharPaginas, slugsActivos } from "./ingestar.ts";
import { crearClientePaginas } from "./paginas-modo.ts";
import { AGENTE, leerRobots } from "./robots.ts";
import { promocion } from "./test/fabricas.ts";
import { aFila } from "./filas.ts";
import { SLUGS_CON_FIXTURE, archivoDePaginas, fetchDePaginas } from "./test/modo-falso.ts";
import type { RespuestaFalsa } from "./test/modo-falso.ts";

const ROBOTS = "https://www.modo.com.ar/robots.txt";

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
    const cosecha = await cosecharPaginas(cliente, slugs);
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
    expect(codigoDeSalidaPaginas(cosecha)).toBe(0);
  });

  it("un robots.txt que prohíbe /promos/ frena la corrida sin pedir ninguna página", async () => {
    const { cliente, pedidos } = corrida({ [ROBOTS]: { estado: 200, cuerpo: "User-agent: *\nDisallow: /promos/\n" } });
    await expect(cosecharPaginas(cliente, ["coto-noviembre26"])).rejects.toThrow(/robots\.txt prohíbe \/promos\//);
    expect(pedidos.map((p) => p.url)).toEqual([ROBOTS]);
  });

  it("un robots.txt que prohíbe el sitemap también frena la corrida (escenario 4)", async () => {
    const { cliente, pedidos } = corrida({ [ROBOTS]: { estado: 200, cuerpo: "User-agent: VueltoBot\nDisallow: /sitemap.xml\n" } });
    await expect(cosecharPaginas(cliente, ["coto-noviembre26"])).rejects.toThrow(/sitemap/);
    expect(pedidos).toHaveLength(1);
  });

  it("un robots.txt caído (5xx) prohíbe todo y frena la corrida", async () => {
    const { cliente } = corrida({ [ROBOTS]: { estado: 503 } });
    await expect(cosecharPaginas(cliente, ["coto-noviembre26"])).rejects.toThrow(/robots\.txt/);
  });

  it("un robots.txt que prohíbe un slug deja esa promo como no_se_pudo_leer, sin pedirla, y no falla la corrida", async () => {
    const robots = { estado: 200, cuerpo: `${archivoDePaginas("robots.txt")}\nUser-agent: VueltoBot\nDisallow: /promos/20-farmaplus-nov26\n` };
    const { cliente, pedidos } = corrida({ [ROBOTS]: robots });
    const cosecha = await cosecharPaginas(cliente, ["coto-noviembre26", "20-farmaplus-nov26"]);
    const { lecturas, prohibidasPorRobots } = cosecha;
    expect(lecturas.map((l) => l.resultado)).toEqual(["vigente", "no_se_pudo_leer"]);
    expect(prohibidasPorRobots).toEqual(["20-farmaplus-nov26"]);
    expect(pedidos.map((p) => p.url)).not.toContain("https://www.modo.com.ar/promos/20-farmaplus-nov26");
    expect(codigoDeSalidaPaginas(cosecha)).toBe(0);
  });

  it("una página que no se pudo leer por un error de MODO hace fallar la corrida", async () => {
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/coto-noviembre26": { estado: 500 } });
    const cosecha = await cosecharPaginas(cliente, ["coto-noviembre26"]);
    expect(cosecha.lecturas[0]!.resultado).toBe("no_se_pudo_leer");
    expect(codigoDeSalidaPaginas(cosecha)).toBe(1);
  });

  it("un 403 frena la corrida", async () => {
    const { cliente } = corrida({ "https://www.modo.com.ar/promos/coto-noviembre26": { estado: 403 } });
    await expect(cosecharPaginas(cliente, ["coto-noviembre26"])).rejects.toThrow(/403/);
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
