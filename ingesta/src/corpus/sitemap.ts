/**
 * Los sitemaps de MODO (spec 017, US3, R3): de dónde salen las URLs de promo que la ingesta no
 * conoce todavía. `sitemap.xml` pesa unos 8 MB y tiene unas 32.000 URLs; `promos/sitemap-ai.xml` son
 * las pocas que MODO destaca.
 *
 * Se leen los `<loc>` con una expresión regular, sin parser XML: el formato es plano y lo único que
 * se usa es la URL. Solo quedan las de la forma `https://www.modo.com.ar/promos/<slug>`, con un slug
 * que pasa `SLUG_SEGURO`, en el orden del archivo (el orden decide el barrido lento, FR-008).
 */
import { SLUG_SEGURO } from "./crudo.ts";
import { BloqueoDeMODO } from "./paginas-modo.ts";
import type { ClientePaginas } from "./paginas-modo.ts";

export const URL_SITEMAP = "https://www.modo.com.ar/sitemap.xml";
export const URL_SITEMAP_DESTACADAS = "https://www.modo.com.ar/promos/sitemap-ai.xml";

/** Lo que dice un archivo de sitemap: las promos que lista, o los sitemaps hijos si es un índice. */
export type SitemapLeido =
  | { ok: true; tipo: "urls"; slugs: string[] }
  | { ok: true; tipo: "indice"; sitemaps: string[] }
  | { ok: false; error: string };

const URL_DE_PROMO = /^https:\/\/www\.modo\.com\.ar\/promos\/([^/?#]+)\/?$/;
const LOC = /<loc>\s*([^<]*?)\s*<\/loc>/g;

/** Las entidades que pueden aparecer en un `<loc>` (protocolo de sitemaps, «entity escaping»). */
function desescapar(texto: string): string {
  return texto
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}

/** El slug de una URL de promo de MODO, o `null` si la URL es otra cosa (la home, `/beneficios`, otro sitio). */
export function slugDeUrl(url: string): string | null {
  const coincidencia = URL_DE_PROMO.exec(url);
  if (coincidencia === null) return null;
  const slug = coincidencia[1]!;
  return SLUG_SEGURO.test(slug) ? slug : null;
}

/** Lee un archivo de sitemap. Nunca lanza: un XML que no es un sitemap devuelve el error. */
export function leerSitemap(xml: string): SitemapLeido {
  const esIndice = /<sitemapindex[\s>]/.test(xml);
  if (!esIndice && !/<urlset[\s>]/.test(xml)) {
    return { ok: false, error: "No es un sitemap: no tiene <urlset> ni <sitemapindex>" };
  }
  const locs = [...xml.matchAll(LOC)].map((m) => desescapar(m[1]!));
  if (esIndice) return { ok: true, tipo: "indice", sitemaps: locs };
  const vistos = new Set<string>();
  const slugs: string[] = [];
  for (const loc of locs) {
    const slug = slugDeUrl(loc);
    if (slug === null || vistos.has(slug)) continue;
    vistos.add(slug);
    slugs.push(slug);
  }
  return { ok: true, tipo: "urls", slugs };
}

/** El resultado de bajar un sitemap entero: sus slugs en orden, o por qué no se pudo. */
export type SitemapBajado = { ok: true; slugs: string[]; avisos: string[] } | { ok: false; error: string };

/**
 * Baja un sitemap y, si es un índice, sus sitemaps hijos (un solo nivel: un índice dentro de otro se
 * saltea con un aviso). Un hijo caído deja un aviso y no frena a los demás. Nunca lanza, salvo un
 * 403 (`BloqueoDeMODO`): ahí la corrida tiene que frenar.
 */
export async function bajarSitemap(cliente: Pick<ClientePaginas, "sitemap">, url: string): Promise<SitemapBajado> {
  const leer = async (u: string): Promise<SitemapLeido> => {
    try {
      return leerSitemap(await cliente.sitemap(u));
    } catch (error) {
      if (error instanceof BloqueoDeMODO) throw error;
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  };
  const raiz = await leer(url);
  if (!raiz.ok) return { ok: false, error: `${url}: ${raiz.error}` };
  if (raiz.tipo === "urls") return { ok: true, slugs: raiz.slugs, avisos: [] };

  const vistos = new Set<string>();
  const slugs: string[] = [];
  const avisos: string[] = [];
  for (const hijo of raiz.sitemaps) {
    const leido = await leer(hijo);
    if (!leido.ok) {
      avisos.push(`No se pudo leer el sitemap ${hijo}: ${leido.error}`);
      continue;
    }
    if (leido.tipo === "indice") {
      avisos.push(`El sitemap ${hijo} es otro índice: no se sigue`);
      continue;
    }
    for (const slug of leido.slugs) {
      if (vistos.has(slug)) continue;
      vistos.add(slug);
      slugs.push(slug);
    }
  }
  if (slugs.length === 0 && avisos.length > 0) return { ok: false, error: `${url}: ningún sitemap hijo se pudo leer (${avisos.join("; ")})` };
  return { ok: true, slugs, avisos };
}
