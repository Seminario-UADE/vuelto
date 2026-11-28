/**
 * `robots.txt` según RFC 9309 (spec 017, FR-002, R2), sin dependencias.
 *
 * - Un grupo son una o más líneas `User-agent` seguidas y las reglas que vienen después; termina
 *   cuando aparece otra `User-agent` después de una regla. Las líneas que no son de grupo
 *   (`Sitemap`, `Crawl-delay`) no lo cortan.
 * - Aplican los grupos cuyo `User-agent` es el token de producto del agente (`VueltoBot`, sin
 *   distinguir mayúsculas), todos juntos; si no hay ninguno, los de `*`; si tampoco, todo permitido.
 * - `Allow` y `Disallow` admiten `*` (cualquier secuencia) y `$` (fin de la ruta). Gana la regla que
 *   coincide con el patrón más largo y, en el empate, `Allow`. Sin coincidencia, permitido.
 *
 * Ojo: `Disallow: /api/` solo alcanza rutas que **empiezan** con `/api/`. Que la ingesta no pida
 * ninguna ruta con `/api/` en el medio (FR-001) lo controla el cliente, no este archivo.
 */

/** El agente con el que la ingesta se identifica ante MODO (R12). */
export const AGENTE = "VueltoBot/1.0 (+https://github.com/Seminario-UADE/vuelto)";

export interface ReglasRobots {
  /** `ruta` = camino más query, empezando con `/`. */
  permitido(ruta: string): boolean;
}

interface Regla {
  permite: boolean;
  patron: string;
  coincide: RegExp;
}

interface Grupo {
  agentes: string[];
  reglas: Regla[];
}

const TODO_PERMITIDO: ReglasRobots = { permitido: () => true };
const TODO_PROHIBIDO: ReglasRobots = { permitido: (ruta) => ruta === "/robots.txt" };

/** El patrón de una regla como expresión regular anclada al principio. */
function aExpresion(patron: string): RegExp {
  const anclado = patron.endsWith("$");
  const cuerpo = (anclado ? patron.slice(0, -1) : patron)
    .split("*")
    .map((parte) => parte.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${cuerpo}${anclado ? "$" : ""}`);
}

function gruposDe(texto: string): Grupo[] {
  const grupos: Grupo[] = [];
  let actual: Grupo | null = null;
  let ultimaFueRegla = false;
  for (const cruda of texto.split(/\r\n|\r|\n/)) {
    const linea = cruda.replace(/#.*$/, "").trim();
    const separador = linea.indexOf(":");
    if (separador < 0) continue;
    const campo = linea.slice(0, separador).trim().toLowerCase();
    const valor = linea.slice(separador + 1).trim();
    if (campo === "user-agent") {
      if (actual === null || ultimaFueRegla) {
        actual = { agentes: [], reglas: [] };
        grupos.push(actual);
        ultimaFueRegla = false;
      }
      actual.agentes.push(valor.toLowerCase());
    } else if (campo === "allow" || campo === "disallow") {
      if (actual === null) continue; // regla antes de cualquier User-agent: no pertenece a ningún grupo
      ultimaFueRegla = true;
      if (valor === "") continue; // `Disallow:` vacío no prohíbe nada
      actual.reglas.push({ permite: campo === "allow", patron: valor, coincide: aExpresion(valor) });
    }
  }
  return grupos;
}

/** Las reglas de `robots.txt` que valen para `agente` (un User-Agent completo; se usa su token de producto). */
export function leerRobots(texto: string, agente: string): ReglasRobots {
  const token = (agente.split("/")[0] ?? "").trim().toLowerCase();
  const grupos = gruposDe(texto);
  let elegidos = grupos.filter((g) => g.agentes.includes(token));
  if (elegidos.length === 0) elegidos = grupos.filter((g) => g.agentes.includes("*"));
  const reglas = elegidos.flatMap((g) => g.reglas);
  return {
    permitido(ruta) {
      if (ruta === "/robots.txt") return true;
      let mejor: Regla | null = null;
      for (const regla of reglas) {
        if (!regla.coincide.test(ruta)) continue;
        if (
          mejor === null ||
          regla.patron.length > mejor.patron.length ||
          (regla.patron.length === mejor.patron.length && regla.permite && !mejor.permite)
        ) {
          mejor = regla;
        }
      }
      return mejor === null || mejor.permite;
    },
  };
}

/**
 * Las reglas según cómo respondió el pedido de `robots.txt` (RFC 9309 §2.3.1): 2xx se lee; 4xx
 * (no hay `robots.txt`) permite todo; 5xx o un corte de red (`estado` 0) prohíbe todo.
 */
export function robotsDeRespuesta(estado: number, texto: string, agente: string): ReglasRobots {
  if (estado >= 200 && estado < 300) return leerRobots(texto, agente);
  if (estado >= 400 && estado < 500) return TODO_PERMITIDO;
  return TODO_PROHIBIDO;
}
