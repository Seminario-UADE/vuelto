/** Un MODO falso para los tests del listado y de la ingesta. No es código de producción. */
import { readFileSync } from "node:fs";
import { vi } from "vitest";
import type { Crudo } from "../mapear.ts";
import type { ClienteMODO } from "../modo.ts";
import { catalogoReal } from "./fabricas.ts";

export type Libre = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export function fixture(nombre: string): Crudo {
  return JSON.parse(readFileSync(new URL(`./detalles/${nombre}.json`, import.meta.url), "utf8")) as Crudo;
}

export interface OpcionesTarjeta {
  estado?: string;
  tipo?: string;
  categorias?: string[];
  promoId?: string;
}

/** Tarjeta de `/v2/slots` mínima, con lo que usa el listado: slug, id, estado, tipo, categorías y banco. */
export function tarjeta(slug: string, o: OpcionesTarjeta = {}): Libre {
  return {
    card: { validity_place: "Comercio", participating_bank: "ICBC" },
    benefit: { id: o.promoId ?? `promo-${slug}`, type: o.tipo ?? "cashback", publication: { slug } },
    offer: { categories: o.categorias ?? ["1"] },
    calculated_status: o.estado ?? "RUNNING",
  };
}

/** Tarjeta del listado anterior (`/slots`), que trae el slug, el id y el banco (fila 5) en otra forma. */
export function tarjetaAnterior(slug: string, extra: Libre = {}): Libre {
  return {
    slug,
    promo_id: `promo-${slug}`,
    calculated_status: "RUNNING",
    trigger_type: "payment_promotion",
    content: { row: [{ text: "Comercio" }, {}, {}, {}, {}, { text: "BNA" }] },
    ...extra,
  };
}

/** Detalle de Petrelli (ICBC, categoría 1, tope semanal) con otro slug. */
export function detalleDe(slug: string, cambio: (d: Libre) => void = () => {}): Libre {
  const d = structuredClone(fixture("petrelli").detalle) as Libre;
  d.slug = slug;
  cambio(d);
  return d;
}

/** Un cliente que sirve estas secciones, en este orden, el listado anterior por categoría y el catálogo real de bancos. */
export function clienteCon(
  listados: Record<string, Libre[]>,
  detalle: ClienteMODO["detalle"] = vi.fn(async (slug: string) => detalleDe(slug)),
  porCategoria: Record<number, Libre[]> = {},
): ClienteMODO {
  return {
    secciones: vi.fn(async () => Object.keys(listados)),
    listarPagina: vi.fn(),
    listarSeccion: vi.fn(async (s: string) => listados[s] ?? []),
    listarCategoria: vi.fn(async (c: number) => porCategoria[c] ?? []),
    detalle,
    bancos: vi.fn(async () => catalogoReal()),
  };
}

/** Las páginas reales guardadas en `test/paginas/` (T001). */
export const SLUGS_CON_FIXTURE = [
  "coto-noviembre26",
  "20-farmaplus-nov26",
  "20-supermercadospetrelli-icbc-ene26",
  "combustibles-wico-nov26",
  "30-corrientes-supermercados-ene26",
  "2611-comafi-restaurantes-5off",
] as const;

/** El contenido de un archivo de `test/paginas/` (`coto-noviembre26.html`, `robots.txt`, `sitemap.xml`). */
export function archivoDePaginas(nombre: string): string {
  return readFileSync(new URL(`./paginas/${nombre}`, import.meta.url), "utf8");
}

/** Un pedido que recibió el `fetch` falso, con sus cabeceras en minúsculas. */
export interface PedidoRegistrado {
  url: string;
  cabeceras: Record<string, string>;
}

/** Una respuesta armada a mano para una URL: pisa la fixture. */
export type RespuestaFalsa = { estado: number; cuerpo?: string; cabeceras?: Record<string, string> };

/**
 * Un `fetch` falso del sitio público de MODO: sirve `robots.txt`, `sitemap.xml` y las páginas de
 * `test/paginas/` por URL, y registra cada pedido con sus cabeceras. Lo que no tiene fixture da 404.
 * `respuestas` pisa una URL con otra respuesta (o con una lista, una por pedido, para reintentos).
 */
export function fetchDePaginas(respuestas: Record<string, RespuestaFalsa | RespuestaFalsa[]> = {}): {
  fetch: typeof fetch;
  pedidos: PedidoRegistrado[];
} {
  const pedidos: PedidoRegistrado[] = [];
  const base = "https://www.modo.com.ar";
  const fixtures: Record<string, string> = {
    [`${base}/robots.txt`]: "robots.txt",
    [`${base}/sitemap.xml`]: "sitemap.xml",
    ...Object.fromEntries(SLUGS_CON_FIXTURE.map((s) => [`${base}/promos/${s}`, `${s}.html`])),
  };
  const falso = vi.fn(async (entrada: string | URL | Request, init?: RequestInit) => {
    const url = typeof entrada === "string" ? entrada : entrada instanceof URL ? entrada.href : entrada.url;
    const cabeceras = Object.fromEntries([...new Headers(init?.headers).entries()].map(([k, v]) => [k.toLowerCase(), v]));
    pedidos.push({ url, cabeceras });
    const pisada = respuestas[url];
    const respuesta = Array.isArray(pisada) ? (pisada.length > 1 ? pisada.shift() : pisada[0]) : pisada;
    if (respuesta !== undefined) {
      return new Response(respuesta.cuerpo ?? "", { status: respuesta.estado, headers: respuesta.cabeceras });
    }
    const archivo = fixtures[url];
    if (archivo === undefined) return new Response("No encontrada", { status: 404 });
    const tipo = archivo.endsWith(".html") ? "text/html; charset=utf-8" : archivo.endsWith(".xml") ? "application/xml" : "text/plain";
    return new Response(archivoDePaginas(archivo), { status: 200, headers: { "Content-Type": tipo } });
  });
  return { fetch: falso as unknown as typeof fetch, pedidos };
}
