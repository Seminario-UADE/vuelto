/**
 * Política de reintentos que comparten los clientes de MODO (la API, `modo.ts`, y las páginas
 * públicas, `paginas-modo.ts`, spec 017): un 5xx, un corte de red o un timeout se reintentan con la
 * misma pausa; un 429 espera lo que pida `Retry-After` o un backoff exponencial, con tope.
 */

/** Pausa mínima entre pedidos a MODO (RNF-13). */
export const PAUSA_MINIMA_MS = 1000;
/** Tiempo máximo de un pedido entero (respuesta y cuerpo). Sin esto, una conexión colgada consume el job de 90 minutos. */
export const TIMEOUT_POR_DEFECTO_MS = 30_000;
/** Reintentos por defecto ante un 5xx, un corte de red o un timeout. */
export const REINTENTOS_POR_DEFECTO = 2;
/** Reintentos por defecto ante un 429, aparte de los anteriores. */
export const REINTENTOS_429_POR_DEFECTO = 4;
/** Lo máximo que se espera por un 429, pida lo que pida `Retry-After`: el job tiene tope de tiempo. */
const ESPERA_MAXIMA_429_MS = 60_000;

/**
 * Cuánto esperar antes de reintentar un 429: el mayor entre `Retry-After` (segundos o fecha HTTP) y un
 * backoff exponencial (pausa × 2^intento), con tope. `intento` empieza en 1.
 */
export function esperaDe429(retryAfter: string | null, intento: number, pausaMs: number, ahora: () => number = Date.now): number {
  const backoff = pausaMs * 2 ** intento;
  let pedido = 0;
  if (retryAfter !== null && retryAfter.trim() !== "") {
    const segundos = Number(retryAfter);
    if (Number.isFinite(segundos) && segundos >= 0) pedido = segundos * 1000;
    else {
      const fecha = Date.parse(retryAfter);
      if (!Number.isNaN(fecha)) pedido = Math.max(0, fecha - ahora());
    }
  }
  return Math.min(ESPERA_MAXIMA_429_MS, Math.max(backoff, pedido));
}

/** El motivo legible de un error de `fetch` (timeout o corte de red). */
export function motivoDeFalla(error: unknown, timeoutMs: number): string {
  if (error instanceof Error && error.name === "TimeoutError") return `Se agotaron los ${timeoutMs} ms`;
  return error instanceof Error ? error.message : String(error);
}
