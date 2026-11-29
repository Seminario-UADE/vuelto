/**
 * Cliente de las páginas públicas de MODO (spec 017, US1): `robots.txt`, los sitemaps y la página de
 * cada promo (`/promos/<slug>`). Reemplaza, para `--fuente paginas`, al cliente de la API (`modo.ts`).
 *
 * Reglas (FR-001 a FR-004):
 * - Nunca se pide una URL con `/api/` en la ruta, aunque `robots.txt` la permita: se rechaza antes.
 * - Nada que `robots.txt` prohíba: primero hay que leerlo (`robots()`), y una página prohibida queda
 *   `no_se_pudo_leer` sin pedirla.
 * - Agente con URL de contacto (R12) y al menos 1 s entre pedidos.
 * - Reintentos como la API (`reintentos.ts`). Un 403 frena la corrida: MODO nos está bloqueando.
 *
 * `fetch` y la espera se inyectan, como en `modo.ts`: los tests no usan la red ni esperan de verdad.
 */
import { SLUG_SEGURO } from "./crudo.ts";
import { FormatoDePaginaDesconocido, extraerPagina } from "./pagina.ts";
import {
  PAUSA_MINIMA_MS,
  REINTENTOS_429_POR_DEFECTO,
  REINTENTOS_POR_DEFECTO,
  TIMEOUT_POR_DEFECTO_MS,
  esperaDe429,
  motivoDeFalla,
} from "./reintentos.ts";
import { AGENTE, robotsDeRespuesta, type ReglasRobots } from "./robots.ts";
import type { Estado, LecturaDePagina, PaginaPromo } from "./tipos.ts";

const ORIGEN = "https://www.modo.com.ar";
/** El sitemap pesa unos 8 MB: tiene su propio tiempo máximo (R3). */
const TIMEOUT_SITEMAP_MS = 120_000;
/** Redirecciones a la misma página (barra final, query) que se siguen como mucho. */
const MAX_REDIRECCIONES = 3;
/** Redirecciones de robots.txt que se siguen (RFC 9309 §2.3.1.2). */
const MAX_REDIRECCIONES_ROBOTS = 5;

export const urlDePagina = (slug: string): string => `${ORIGEN}/promos/${slug}`;

/**
 * MODO respondió 403: nos está bloqueando y la corrida se frena (FR-004). Es su propia clase para que
 * quien atrapa los demás errores (un sitemap caído deja solo un aviso) no se lo trague.
 */
export class BloqueoDeMODO extends Error {
  override name = "BloqueoDeMODO";
}

export interface OpcionesPaginas {
  fetch: typeof fetch;
  /** Pausa entre pedidos, en ms. Mínimo 1000. */
  pausaMs: number;
  esperar: (ms: number) => Promise<void>;
  /** `YYYY-MM-DD` de la corrida: una promo con `stop_date` anterior está terminada. */
  hoy: string;
  /** Reintentos ante un 5xx, un corte de red o un timeout. Por defecto `REINTENTOS_POR_DEFECTO`. */
  reintentos?: number;
  /** Reintentos ante un 429. Por defecto `REINTENTOS_429_POR_DEFECTO`. */
  reintentos429?: number;
  /** Tiempo máximo de cada pedido (salvo el sitemap), en ms. Por defecto `TIMEOUT_POR_DEFECTO_MS`. */
  timeoutMs?: number;
}

/** Por dónde se le pidió algo a MODO (FR-023). */
export type Superficie = "robots" | "sitemaps" | "paginas";

/** Cuántos pedidos se hicieron por superficie: el primer intento de cada uno, y los reintentos aparte (SC-005). */
export type PedidosPorSuperficie = Record<Superficie, { pedidos: number; reintentos: number }>;

export interface ClientePaginas {
  /** Pide `robots.txt` y guarda sus reglas para los pedidos que siguen. 4xx = todo permitido; 5xx o red = todo prohibido. */
  robots(): Promise<ReglasRobots>;
  /** El XML de un sitemap de `www.modo.com.ar`. Lanza si no se pudo bajar o si está prohibido. */
  sitemap(url: string): Promise<string>;
  /** La página de una promo, ya clasificada. Solo lanza ante un 403 (la corrida tiene que frenar). */
  pagina(slug: string): Promise<LecturaDePagina>;
  /** Lo que se pidió hasta ahora, por superficie (una copia). */
  pedidos(): PedidosPorSuperficie;
}

/** Un pedido terminado: la respuesta de MODO, o por qué no la hubo tras los reintentos. */
type Respuesta = { estado: number; texto: string; ubicacion: string | null } | { estado: null; error: string };

/**
 * `calculated_status` conocidos, fijados con el relevamiento de 1.115 páginas (T014,
 * `specs/017-ingesta-paginas-publicas/relevamiento.md`). Cualquier otro da `null`.
 */
export const ESTADO_CALCULADO: Readonly<Record<string, Estado>> = {
  running: "vigente",
  next_for_product: "por_empezar",
  finished: "terminada",
  finished_for_product: "terminada",
};

/** El estado de una promo según su página, o `null` si trae un `calculated_status` que no conocemos. */
export function estadoDeLaPagina(pagina: PaginaPromo, hoy: string): Estado | null {
  const { status, calculated_status: calculado, stop_date: fin } = pagina.promocion;
  if (status !== "active") return "terminada";
  if (typeof fin === "string" && fin < hoy) return "terminada";
  return typeof calculado === "string" && Object.hasOwn(ESTADO_CALCULADO, calculado) ? ESTADO_CALCULADO[calculado]! : null;
}

/** ¿`ubicacion` (un `Location`, relativo o absoluto) es la misma página `/promos/<slug>`, con o sin barra o query? */
function esLaMismaPagina(ubicacion: string, slug: string): URL | null {
  let destino: URL;
  try {
    destino = new URL(ubicacion, urlDePagina(slug));
  } catch {
    return null;
  }
  return destino.origin === ORIGEN && destino.pathname.replace(/\/$/, "") === `/promos/${slug}` ? destino : null;
}

export function crearClientePaginas(opciones: OpcionesPaginas): ClientePaginas {
  if (opciones.pausaMs < PAUSA_MINIMA_MS) {
    throw new Error(`La pausa entre pedidos tiene que ser de al menos ${PAUSA_MINIMA_MS} ms (RNF-13).`);
  }
  const reintentos = opciones.reintentos ?? REINTENTOS_POR_DEFECTO;
  const reintentos429 = opciones.reintentos429 ?? REINTENTOS_429_POR_DEFECTO;
  const timeoutMs = opciones.timeoutMs ?? TIMEOUT_POR_DEFECTO_MS;
  let reglas: ReglasRobots | null = null;
  let hizoPedidos = false;
  const cuenta: PedidosPorSuperficie = {
    robots: { pedidos: 0, reintentos: 0 },
    sitemaps: { pedidos: 0, reintentos: 0 },
    paginas: { pedidos: 0, reintentos: 0 },
  };

  /** La ruta de una URL de MODO, o un error si no se puede pedir (otro sitio, `/api/`, prohibida). */
  function rutaPedible(url: string): { ruta: string } | { error: string } {
    const destino = new URL(url);
    if (destino.origin !== ORIGEN) return { error: `${url} no es de www.modo.com.ar` };
    if (destino.pathname.includes("/api/") || destino.pathname.endsWith("/api")) {
      return { error: `${url} tiene /api/ en la ruta: la ingesta no pide rutas de API (FR-001)` };
    }
    const ruta = destino.pathname + destino.search;
    if (reglas === null) throw new Error("Hay que leer robots.txt (robots()) antes de pedir cualquier otra cosa a MODO");
    if (!reglas.permitido(ruta)) return { error: `${ruta} está prohibida por robots.txt` };
    return { ruta };
  }

  /** Un pedido con la pausa y los reintentos de siempre. No sigue redirecciones. */
  async function pedir(url: string, superficie: Superficie, tiempoMaximo: number, frenarCon403 = true): Promise<Respuesta> {
    let fallas = 0;
    let fallas429 = 0;
    let espera = opciones.pausaMs;
    for (let intento = 0; ; intento++) {
      if (hizoPedidos) await opciones.esperar(espera);
      hizoPedidos = true;
      cuenta[superficie][intento === 0 ? "pedidos" : "reintentos"]++;
      espera = opciones.pausaMs;
      let respuesta: Response;
      let texto: string;
      try {
        respuesta = await opciones.fetch(url, {
          headers: { "User-Agent": AGENTE, Accept: "text/html,application/xml;q=0.9,text/plain;q=0.8" },
          redirect: "manual",
          signal: AbortSignal.timeout(tiempoMaximo),
        });
        texto = await respuesta.text();
      } catch (error) {
        if (++fallas > reintentos) {
          return { estado: null, error: `Falló la conexión con ${url}: ${motivoDeFalla(error, tiempoMaximo)} (después de ${reintentos + 1} intentos)` };
        }
        continue;
      }
      if (respuesta.status === 429) {
        if (++fallas429 > reintentos429) return { estado: null, error: `MODO respondió 429 en ${url} (después de ${reintentos429 + 1} intentos)` };
        espera = esperaDe429(respuesta.headers.get("Retry-After"), fallas429, opciones.pausaMs);
        continue;
      }
      if (respuesta.status >= 500) {
        if (++fallas > reintentos) return { estado: null, error: `MODO respondió ${respuesta.status} en ${url} (después de ${reintentos + 1} intentos)` };
        continue;
      }
      if (respuesta.status === 403 && frenarCon403) {
        throw new BloqueoDeMODO(`MODO respondió 403 en ${url}: nos está bloqueando, la corrida se frena sin escribir`);
      }
      return { estado: respuesta.status, texto, ubicacion: respuesta.headers.get("Location") };
    }
  }

  const sinLeer = (slug: string, error: string): LecturaDePagina => ({ slug, resultado: "no_se_pudo_leer", pagina: null, error });

  return {
    pedidos() {
      return structuredClone(cuenta);
    },

    async robots() {
      // RFC 9309 §2.3.1: un 4xx (también un 403) es «no hay robots.txt» y permite todo (FR-002); las
      // redirecciones se siguen hasta 5 veces, solo dentro de www.modo.com.ar. Más que eso, o fuera
      // del sitio, cuenta como no disponible (como un 4xx).
      let url = `${ORIGEN}/robots.txt`;
      for (let redirecciones = 0; ; redirecciones++) {
        const r = await pedir(url, "robots", timeoutMs, false);
        if (r.estado === null) {
          reglas = robotsDeRespuesta(0, "", AGENTE);
          return reglas;
        }
        if (r.estado >= 300 && r.estado < 400) {
          const destino = r.ubicacion === null ? null : new URL(r.ubicacion, url);
          if (destino === null || destino.origin !== ORIGEN || destino.pathname.includes("/api/") || redirecciones >= MAX_REDIRECCIONES_ROBOTS) {
            reglas = robotsDeRespuesta(404, "", AGENTE);
            return reglas;
          }
          url = destino.href;
          continue;
        }
        reglas = robotsDeRespuesta(r.estado, r.texto, AGENTE);
        return reglas;
      }
    },

    async sitemap(url) {
      const pedible = rutaPedible(url);
      if ("error" in pedible) throw new Error(`No se pide el sitemap: ${pedible.error}`);
      const r = await pedir(url, "sitemaps", TIMEOUT_SITEMAP_MS);
      if (r.estado === null) throw new Error(r.error);
      if (r.estado !== 200) throw new Error(`MODO respondió ${r.estado} en ${url}`);
      return r.texto;
    },

    async pagina(slug) {
      if (!SLUG_SEGURO.test(slug)) return sinLeer(slug, `Slug inseguro: ${JSON.stringify(slug)}`);
      let url = urlDePagina(slug);
      for (let redirecciones = 0; ; redirecciones++) {
        const pedible = rutaPedible(url);
        if ("error" in pedible) return sinLeer(slug, pedible.error);
        const r = await pedir(url, "paginas", timeoutMs);
        if (r.estado === null) return sinLeer(slug, r.error);
        if (r.estado === 404 || r.estado === 410) return { slug, resultado: "inexistente", pagina: null, error: `MODO respondió ${r.estado}` };
        if (r.estado >= 300 && r.estado < 400) {
          const misma = r.ubicacion === null ? null : esLaMismaPagina(r.ubicacion, slug);
          if (misma === null || redirecciones >= MAX_REDIRECCIONES) {
            return { slug, resultado: "inexistente", pagina: null, error: `Redirige a ${r.ubicacion ?? "(sin Location)"}` };
          }
          url = misma.href;
          continue;
        }
        if (r.estado !== 200) return sinLeer(slug, `MODO respondió ${r.estado} en ${url}`);
        let pagina: PaginaPromo;
        try {
          pagina = extraerPagina(r.texto);
        } catch (error) {
          if (error instanceof FormatoDePaginaDesconocido) return { slug, resultado: "no_es_promo", pagina: null, error: error.message };
          throw error;
        }
        const estado = estadoDeLaPagina(pagina, opciones.hoy);
        if (estado === null) {
          return sinLeer(slug, `calculated_status desconocido: ${JSON.stringify(pagina.promocion.calculated_status)}`);
        }
        return { slug, resultado: estado, pagina, error: null };
      }
    },
  };
}
