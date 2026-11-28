/**
 * Lectura de la página pública de una promo de MODO (`/promos/<slug>`, spec 017, R1).
 *
 * La página es una app Next.js con React Server Components: el HTML trae embebido el payload en
 * scripts `self.__next_f.push([1,"<texto>"])`. Juntando esos textos queda una secuencia de filas
 * `<id hex>:<contenido>`. Si el contenido empieza con `T<largo hex>,`, es un texto de ese largo en
 * bytes UTF-8, sin salto de línea al final; si no, es JSON hasta el salto de línea. Una de esas filas
 * trae casi el mismo objeto que la API (`promotion.promotion`, `promotion.trigger_params`), y la
 * letra chica es otra fila `T` con el HTML del editor, referenciada como `"$<id>"`.
 *
 * Sin dependencias: ni parser HTML ni navegador (R1, alternativas descartadas).
 */
import { esObjeto, type Objeto } from "./crudo.ts";
import type { PaginaPromo } from "./tipos.ts";

/** La página no trae el payload esperado: sin datos, con más de una promo o con una fila mal formada. */
export class FormatoDePaginaDesconocido extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "FormatoDePaginaDesconocido";
  }
}

interface Fila {
  id: string;
  /** `true` si es una fila de texto (`T<largo>,`). */
  esTexto: boolean;
  contenido: string;
}

const PUSH = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
const SALTO = 0x0a;
const DOS_PUNTOS = 0x3a;
const COMA = 0x2c;
const LETRA_T = 0x54;

/** Los textos de todos los `push` del payload, en orden y ya decodificados. */
function textoDelPayload(html: string): string {
  const partes: string[] = [];
  for (const m of html.matchAll(PUSH)) {
    try {
      partes.push(JSON.parse(m[1]!) as string);
    } catch {
      throw new FormatoDePaginaDesconocido("Un script del payload no es un string JSON válido");
    }
  }
  if (partes.length === 0) throw new FormatoDePaginaDesconocido("La página no trae el payload de datos (self.__next_f)");
  return partes.join("");
}

/** Parte el payload en filas. El largo de una fila `T` se cuenta en bytes UTF-8, no en caracteres. */
function filasDelPayload(texto: string): Fila[] {
  const bytes = Buffer.from(texto, "utf8");
  const filas: Fila[] = [];
  let i = 0;
  while (i < bytes.length) {
    if (bytes[i] === SALTO) {
      i++;
      continue;
    }
    const dosPuntos = bytes.indexOf(DOS_PUNTOS, i);
    if (dosPuntos < 0) throw new FormatoDePaginaDesconocido(`Fila sin id en el byte ${i} del payload`);
    const id = bytes.subarray(i, dosPuntos).toString("utf8");
    i = dosPuntos + 1;
    const largo = bytes[i] === LETRA_T ? largoDeTexto(bytes, i) : null;
    if (largo !== null) {
      const desde = largo.coma + 1;
      if (desde + largo.bytes > bytes.length) {
        throw new FormatoDePaginaDesconocido(`La fila de texto ${id} declara ${largo.bytes} bytes y el payload termina antes`);
      }
      filas.push({ id, esTexto: true, contenido: bytes.subarray(desde, desde + largo.bytes).toString("utf8") });
      i = desde + largo.bytes;
    } else {
      let fin = bytes.indexOf(SALTO, i);
      if (fin < 0) fin = bytes.length;
      filas.push({ id, esTexto: false, contenido: bytes.subarray(i, fin).toString("utf8") });
      i = fin + 1;
    }
  }
  return filas;
}

/** Si en `i` empieza `T<hex>,`, su largo en bytes y la posición de la coma; si no, `null` (es JSON que empieza con T). */
function largoDeTexto(bytes: Buffer, i: number): { bytes: number; coma: number } | null {
  const coma = bytes.indexOf(COMA, i);
  if (coma < 0) return null;
  const hex = bytes.subarray(i + 1, coma).toString("latin1");
  if (!/^[0-9a-f]+$/i.test(hex)) return null;
  return { bytes: parseInt(hex, 16), coma };
}

/** El objeto `{ promotion: { promotion, trigger_params, … } }` de una fila JSON, si lo es. */
function promoDeLaFila(fila: Fila): Objeto | null {
  if (fila.esTexto || !fila.contenido.includes('"trigger_params"')) return null;
  let valor: unknown;
  try {
    valor = JSON.parse(fila.contenido);
  } catch {
    return null;
  }
  // Un elemento de React serializado: ["$", tipo, key, props].
  const props = Array.isArray(valor) ? (valor[3] as unknown) : valor;
  if (!esObjeto(props) || !esObjeto(props.promotion)) return null;
  const p = props.promotion;
  return esObjeto(p.promotion) && esObjeto(p.trigger_params) ? p : null;
}

const ENTIDADES: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodificarEntidades(texto: string): string {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entera, nombre: string) => {
    if (nombre.startsWith("#")) {
      const codigo = nombre[1] === "x" || nombre[1] === "X" ? parseInt(nombre.slice(2), 16) : parseInt(nombre.slice(1), 10);
      return Number.isFinite(codigo) && codigo > 0 && codigo <= 0x10ffff ? String.fromCodePoint(codigo) : entera;
    }
    return ENTIDADES[nombre.toLowerCase()] ?? entera;
  });
}

/**
 * HTML del editor de MODO a texto plano. Cada `<p>`, `<li>` y `<br>` corta la línea (así la lista de
 * entidades adheridas queda ítem por ítem, R5); las demás etiquetas se borran y las entidades se
 * decodifican. Los espacios de cada línea se colapsan y las líneas vacías se descartan.
 */
export function letraChicaATexto(html: string): string {
  const conCortes = html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?(?:p|li|ol|ul|div|h[1-6])\b[^>]*>/gi, "\n");
  return decodificarEntidades(conCortes.replace(/<[^>]*>/g, ""))
    .split("\n")
    .map((linea) => linea.replace(/\s+/g, " ").trim())
    .filter((linea) => linea !== "")
    .join("\n");
}

/** La fila de texto de la letra chica: la que referencia `sections.tyc` o, si no se resuelve, la más larga del editor. */
function filaDeLetraChica(promo: Objeto, filas: Fila[]): Fila | null {
  const tyc = (promo.sections as { tyc?: { contents?: { description?: unknown }[] } } | undefined)?.tyc?.contents?.[0]?.description;
  if (typeof tyc === "string" && /^\$[0-9a-f]+$/i.test(tyc)) {
    const referida = filas.find((f) => f.esTexto && f.id === tyc.slice(1));
    if (referida !== undefined) return referida;
  }
  const delEditor = filas.filter((f) => f.esTexto && f.contenido.includes("editor-"));
  return delEditor.reduce<Fila | null>((mayor, f) => (mayor === null || f.contenido.length > mayor.contenido.length ? f : mayor), null);
}

/** Lo que la ingesta usa de la página de una promo. Lanza `FormatoDePaginaDesconocido` si no la encuentra exactamente una vez. */
export function extraerPagina(html: string): PaginaPromo {
  const filas = filasDelPayload(textoDelPayload(html));
  const promos = filas.map(promoDeLaFila).filter((p): p is Objeto => p !== null);
  if (promos.length !== 1) {
    throw new FormatoDePaginaDesconocido(
      promos.length === 0 ? "El payload no trae ningún objeto de promo (promotion.trigger_params)" : `El payload trae ${promos.length} objetos de promo`,
    );
  }
  const promo = promos[0]!;
  const etiquetas = (promo.meta as { search_tags?: unknown } | undefined)?.search_tags;
  const topes = (promo.refund_caps as { offer_caps?: unknown } | undefined)?.offer_caps;
  const letra = filaDeLetraChica(promo, filas);
  return {
    promocion: promo.promotion as Objeto,
    disparo: promo.trigger_params as Objeto,
    topesPorOferta: Array.isArray(topes) ? topes : [],
    tarjeta: esObjeto(promo.card) ? promo.card : {},
    etiquetas: Array.isArray(etiquetas) ? etiquetas.filter((e): e is string => typeof e === "string") : [],
    letraChica: letra === null ? null : letraChicaATexto(letra.contenido),
  };
}
