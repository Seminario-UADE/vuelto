/**
 * Bancos de una promo desde su página pública (spec 017, R5, FR-012).
 *
 * Dos casos, con reglas fijas y sin modelo de lenguaje:
 *
 * - **Con sección de entidades** (las organiza MODO): la letra chica trae una sección titulada
 *   «Entidades Adheridas» o «Entidades Participantes», numerada (`7. Entidades Adheridas`, hasta
 *   `8. …`) o no (hasta «Suspensión, Modificaciones, Cancelación.»). Cada renglón es un nombre que
 *   tiene que coincidir entero, normalizado, con el catálogo o un alias. Uno solo que no resuelve
 *   descarta la promo entera.
 * - **Sin esa sección** (las organiza un banco): el banco es el único que a la vez es una etiqueta
 *   de búsqueda (o un token del slug) y aparece como palabra completa en la letra chica.
 *
 * El relevamiento de 1.115 páginas mostró que «Play Digital S.A.» aparece también en la letra chica
 * de los bancos («MODO es propiedad de Play Digital…»), así que lo que distingue los casos es la
 * sección, no esa frase.
 */
import { claveComercio, normalizar } from "@vuelto/motor";
import { ALIAS_DE_LA_PAGINA } from "./bancos-alias.ts";
import { indexarCatalogo, resolverBanco } from "./bancos.ts";
import type { BancoCatalogo, PaginaPromo } from "./tipos.ts";

export type BancosDeLaPagina =
  | { ok: true; bancos: string[] }
  | {
      ok: false;
      motivo: "banco_no_determinado" | "nivel_de_cliente";
      detalle: string;
      /** Los renglones de la sección que no resolvieron, para el resumen de la corrida (FR-013). */
      sinResolver: string[];
    };

/** Señales de un nivel de cliente en un renglón de la sección (como `NIVEL_DE_CLIENTE` de `mapear.ts`). */
const NIVEL_DE_CLIENTE = /selecta|\b(?:platinum|black|signature|infinite|nivel\s*\d)\b/i;

const TITULO = /^(?:\d+(?:\.\d+)*\.?\s*)?entidades (?:adheridas|participantes)[.:]?$/;
const TITULO_NUMERADO = /^\d+(?:\.\d+)*\.?\s+\S/;
/** El título que sigue a la sección cuando los títulos no están numerados (relevamiento T014). */
const FIN_SIN_NUMERO = /^suspension, modificaciones, cancelacion\.?$/;

/** Los renglones de la sección de entidades, o `null` si la letra chica no la trae. */
export function renglonesDeEntidades(letraChica: string): string[] | null {
  const lineas = letraChica.split("\n").map((l) => l.trim());
  const inicio = lineas.findIndex((l) => TITULO.test(normalizar(l)));
  if (inicio < 0) return null;
  const numerada = /^\d/.test(lineas[inicio]!);
  const renglones: string[] = [];
  for (const linea of lineas.slice(inicio + 1)) {
    const n = normalizar(linea);
    if (numerada ? TITULO_NUMERADO.test(n) : FIN_SIN_NUMERO.test(n)) break;
    const limpio = linea.replace(/^[-•*·]\s*/, "").replace(/[.;,]$/, "").trim();
    if (limpio !== "") renglones.push(limpio);
  }
  return renglones;
}

const escapar = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** ¿`nombre` aparece como palabra (o frase) completa en el texto ya normalizado? */
function apareceEntero(nombre: string, texto: string): boolean {
  const n = normalizar(nombre);
  if (n === "") return false;
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapar(n)}(?:$|[^\\p{L}\\p{N}])`, "u").test(texto);
}

/** Los nombres con que se puede nombrar a cada banco: el del catálogo y sus alias. */
function nombresPorBanco(catalogo: readonly BancoCatalogo[], alias: Readonly<Record<string, string>>): Map<string, string[]> {
  const indice = indexarCatalogo(catalogo);
  const nombres = new Map(catalogo.map((b) => [b.id, [b.name]]));
  for (const [desde, hacia] of Object.entries(alias)) {
    const destino = indice.get(normalizar(hacia));
    if (destino !== undefined) nombres.get(destino.id)!.push(desde);
  }
  return nombres;
}

function porSeccion(renglones: readonly string[], catalogo: readonly BancoCatalogo[], alias: Readonly<Record<string, string>>): BancosDeLaPagina {
  if (renglones.length === 0) {
    return { ok: false, motivo: "banco_no_determinado", detalle: "La sección de entidades está vacía.", sinResolver: [] };
  }
  const nivel = renglones.find((r) => NIVEL_DE_CLIENTE.test(r));
  if (nivel !== undefined) {
    return { ok: false, motivo: "nivel_de_cliente", detalle: `La sección de entidades nombra un nivel de cliente («${nivel}»).`, sinResolver: [] };
  }
  const bancos: string[] = [];
  const sinResolver: string[] = [];
  for (const r of renglones) {
    const banco = resolverBanco(r, catalogo, alias);
    if (banco === null) sinResolver.push(r);
    else if (!bancos.includes(banco.id)) bancos.push(banco.id);
  }
  if (sinResolver.length > 0) {
    return {
      ok: false,
      motivo: "banco_no_determinado",
      detalle: `Entidades sin banco del catálogo: ${sinResolver.map((r) => `«${r}»`).join(", ")}.`,
      sinResolver,
    };
  }
  return { ok: true, bancos };
}

function porReglaDoble(
  pagina: PaginaPromo,
  slug: string,
  catalogo: readonly BancoCatalogo[],
  alias: Readonly<Record<string, string>>,
): BancosDeLaPagina {
  const etiquetas = new Set(pagina.etiquetas.map(normalizar));
  const tokens = new Set(slug.split("-"));
  const letraChica = normalizar(pagina.letraChica ?? "");
  const candidatos: BancoCatalogo[] = [];
  for (const [id, nombres] of nombresPorBanco(catalogo, alias)) {
    const enEtiquetas = nombres.some((n) => etiquetas.has(normalizar(n)) || tokens.has(claveComercio(n)));
    if (enEtiquetas && nombres.some((n) => apareceEntero(n, letraChica))) candidatos.push(catalogo.find((b) => b.id === id)!);
  }
  if (candidatos.length === 1) return { ok: true, bancos: [candidatos[0]!.id] };
  const detalle =
    candidatos.length === 0
      ? "Sin sección de entidades y ningún banco está a la vez en las etiquetas (o el slug) y en la letra chica."
      : `Sin sección de entidades y ${candidatos.length} bancos cumplen la regla doble (${candidatos.map((b) => b.name).join(", ")}).`;
  return { ok: false, motivo: "banco_no_determinado", detalle, sinResolver: [] };
}

/** Los ids de banco de la promo, en el orden en que aparecen, o por qué no se pueden determinar. */
export function bancosDeLaPagina(
  pagina: PaginaPromo,
  slug: string,
  catalogo: readonly BancoCatalogo[],
  alias: Readonly<Record<string, string>> = ALIAS_DE_LA_PAGINA,
): BancosDeLaPagina {
  const renglones = pagina.letraChica === null ? null : renglonesDeEntidades(pagina.letraChica);
  return renglones === null ? porReglaDoble(pagina, slug, catalogo, alias) : porSeccion(renglones, catalogo, alias);
}
