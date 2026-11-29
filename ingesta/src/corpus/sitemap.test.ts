/** Lectura de los sitemaps de MODO (spec 017, US3, T029). Sin red: fixture y `fetch` falso. */
import { describe, expect, it, vi } from "vitest";
import { BloqueoDeMODO, crearClientePaginas } from "./paginas-modo.ts";
import { URL_SITEMAP, bajarSitemap, leerSitemap, slugDeUrl } from "./sitemap.ts";
import { archivoDePaginas, fetchDePaginas } from "./test/modo-falso.ts";
import type { RespuestaFalsa } from "./test/modo-falso.ts";

const urlset = (...locs: string[]): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs
    .map((l) => `  <url><loc>${l}</loc></url>`)
    .join("\n")}\n</urlset>`;
const indice = (...locs: string[]): string =>
  `<?xml version="1.0"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locs
    .map((l) => `<sitemap><loc>${l}</loc></sitemap>`)
    .join("")}</sitemapindex>`;

describe("slugDeUrl", () => {
  it("acepta solo https://www.modo.com.ar/promos/<slug>, con o sin barra final", () => {
    expect(slugDeUrl("https://www.modo.com.ar/promos/coto-noviembre26")).toBe("coto-noviembre26");
    expect(slugDeUrl("https://www.modo.com.ar/promos/coto-noviembre26/")).toBe("coto-noviembre26");
    for (const otra of [
      "https://www.modo.com.ar/",
      "https://www.modo.com.ar/beneficios",
      "https://www.modo.com.ar/promos/",
      "https://www.modo.com.ar/promos/a/b",
      "https://www.modo.com.ar/promos/coto?x=1",
      "http://www.modo.com.ar/promos/coto",
      "https://modo.com.ar/promos/coto",
      "https://www.modo.com.ar/promos/-empieza-con-guion",
      "https://www.modo.com.ar/promos/con%20espacio",
    ]) {
      expect(slugDeUrl(otra), otra).toBeNull();
    }
  });
});

describe("leerSitemap", () => {
  it("con la fixture se queda con las 18 URLs de promo, en el orden del archivo", () => {
    const leido = leerSitemap(archivoDePaginas("sitemap.xml"));
    expect(leido.ok && leido.tipo === "urls").toBe(true);
    if (!leido.ok || leido.tipo !== "urls") return;
    expect(leido.slugs).toHaveLength(18);
    expect(leido.slugs.slice(0, 4)).toEqual(["2611-comafi-restaurantes-5off", "combustibles-wico-nov26", "20-farmaplus-nov26", "coto-noviembre26"]);
    expect(leido.slugs.at(-1)).toBe("30-credicoop-cooperativaobrera-oct25");
    expect(leido.slugs).not.toContain("beneficios");
  });

  it("descarta repetidos (se queda con la primera aparición) y tolera espacios y entidades en <loc>", () => {
    const xml = urlset(
      "https://www.modo.com.ar/promos/b",
      "  https://www.modo.com.ar/promos/a  ",
      "https://www.modo.com.ar/promos/b",
      "https://www.modo.com.ar/promos/x?utm=1&amp;y=2",
    );
    expect(leerSitemap(xml)).toEqual({ ok: true, tipo: "urls", slugs: ["b", "a"] });
  });

  it("un <sitemapindex> devuelve sus sitemaps hijos", () => {
    expect(leerSitemap(indice("https://www.modo.com.ar/sitemap-1.xml", "https://www.modo.com.ar/sitemap-2.xml"))).toEqual({
      ok: true,
      tipo: "indice",
      sitemaps: ["https://www.modo.com.ar/sitemap-1.xml", "https://www.modo.com.ar/sitemap-2.xml"],
    });
  });

  it("un XML que no es un sitemap (o una página de error) devuelve el error, sin lanzar", () => {
    for (const malo of ["", "<html><body>Error</body></html>", "<?xml version='1.0'?><rss></rss>"]) {
      const leido = leerSitemap(malo);
      expect(leido.ok).toBe(false);
    }
  });

  it("un urlset vacío es un sitemap válido sin promos", () => {
    expect(leerSitemap(urlset())).toEqual({ ok: true, tipo: "urls", slugs: [] });
  });
});

describe("bajarSitemap", () => {
  async function cliente(respuestas: Record<string, RespuestaFalsa | RespuestaFalsa[]> = {}) {
    const { fetch, pedidos } = fetchDePaginas(respuestas);
    const c = crearClientePaginas({ fetch, pausaMs: 1000, esperar: vi.fn(async () => {}), hoy: "2026-11-28", reintentos: 0 });
    await c.robots();
    return { cliente: c, pedidos };
  }

  it("baja sitemap.xml y devuelve sus slugs", async () => {
    const { cliente: c } = await cliente();
    const bajado = await bajarSitemap(c, URL_SITEMAP);
    expect(bajado.ok && bajado.slugs.length).toBe(18);
  });

  it("sigue un índice: junta los hijos en orden, sin repetidos, y un hijo caído deja un aviso", async () => {
    const { cliente: c, pedidos } = await cliente({
      [URL_SITEMAP]: {
        estado: 200,
        cuerpo: indice(
          "https://www.modo.com.ar/sitemap-1.xml",
          "https://www.modo.com.ar/sitemap-2.xml",
          "https://www.modo.com.ar/sitemap-3.xml",
          "https://www.modo.com.ar/sitemap-4.xml",
        ),
      },
      "https://www.modo.com.ar/sitemap-1.xml": { estado: 200, cuerpo: urlset("https://www.modo.com.ar/promos/a", "https://www.modo.com.ar/promos/b") },
      "https://www.modo.com.ar/sitemap-2.xml": { estado: 500 },
      "https://www.modo.com.ar/sitemap-3.xml": { estado: 200, cuerpo: urlset("https://www.modo.com.ar/promos/b", "https://www.modo.com.ar/promos/c") },
      "https://www.modo.com.ar/sitemap-4.xml": { estado: 200, cuerpo: indice("https://www.modo.com.ar/sitemap-5.xml") },
    });
    const bajado = await bajarSitemap(c, URL_SITEMAP);
    expect(bajado.ok).toBe(true);
    if (!bajado.ok) return;
    expect(bajado.slugs).toEqual(["a", "b", "c"]);
    expect(bajado.avisos).toHaveLength(2);
    expect(bajado.avisos[0]).toMatch(/sitemap-2\.xml/);
    expect(bajado.avisos[1]).toMatch(/sitemap-4\.xml es otro índice/);
    // Un solo nivel: sitemap-5 no se pide.
    expect(pedidos.map((p) => p.url)).not.toContain("https://www.modo.com.ar/sitemap-5.xml");
  });

  it("un índice cuyos hijos fallan todos es un sitemap caído", async () => {
    const { cliente: c } = await cliente({
      [URL_SITEMAP]: { estado: 200, cuerpo: indice("https://www.modo.com.ar/sitemap-1.xml") },
      "https://www.modo.com.ar/sitemap-1.xml": { estado: 404 },
    });
    const bajado = await bajarSitemap(c, URL_SITEMAP);
    expect(bajado.ok).toBe(false);
  });

  it("un sitemap caído o que no es XML de sitemap devuelve el error, sin lanzar", async () => {
    const caido = await cliente({ [URL_SITEMAP]: { estado: 503 } });
    expect(await bajarSitemap(caido.cliente, URL_SITEMAP)).toMatchObject({ ok: false, error: expect.stringMatching(/503/) });
    const roto = await cliente({ [URL_SITEMAP]: { estado: 200, cuerpo: "<html>mantenimiento</html>" } });
    expect(await bajarSitemap(roto.cliente, URL_SITEMAP)).toMatchObject({ ok: false });
  });

  it("un hijo de otro sitio no se pide: queda como aviso", async () => {
    const { cliente: c, pedidos } = await cliente({
      [URL_SITEMAP]: { estado: 200, cuerpo: indice("https://otro.example/sitemap.xml", "https://www.modo.com.ar/sitemap-1.xml") },
      "https://www.modo.com.ar/sitemap-1.xml": { estado: 200, cuerpo: urlset("https://www.modo.com.ar/promos/a") },
    });
    const bajado = await bajarSitemap(c, URL_SITEMAP);
    expect(bajado).toMatchObject({ ok: true, slugs: ["a"] });
    expect(pedidos.map((p) => p.url)).not.toContain("https://otro.example/sitemap.xml");
  });

  it("un 403 sí lanza: MODO nos está bloqueando y la corrida frena", async () => {
    const { cliente: c } = await cliente({ [URL_SITEMAP]: { estado: 403 } });
    await expect(bajarSitemap(c, URL_SITEMAP)).rejects.toBeInstanceOf(BloqueoDeMODO);
  });
});
