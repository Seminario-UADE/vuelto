import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FormatoDePaginaDesconocido, extraerPagina, letraChicaATexto } from "./pagina.ts";

type Libre = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function cargar(nombre: string): string {
  return readFileSync(new URL(`./test/paginas/${nombre}.html`, import.meta.url), "utf8");
}

/** Fila JSON del payload: `<id>:<json>\n`. */
function filaJson(id: string, valor: unknown): string {
  return `${id}:${JSON.stringify(valor)}\n`;
}

/** Fila de texto del payload: `<id>:T<largo en bytes UTF-8, hex>,<texto>`, sin salto de línea al final. */
function filaTexto(id: string, texto: string, largo = Buffer.byteLength(texto, "utf8")): string {
  return `${id}:T${largo.toString(16)},${texto}`;
}

/**
 * HTML mínimo con el payload de las filas repartido en varios `self.__next_f.push([1, "…"])`,
 * cortado en las posiciones (en caracteres del payload) de `cortes`, como hace Next.js.
 */
function paginaSintetica(filas: string[], cortes: number[] = []): string {
  const payload = filas.join("");
  const bordes = [0, ...cortes, payload.length];
  const scripts = bordes
    .slice(1)
    .map((fin, i) => `<script>self.__next_f.push([1,${JSON.stringify(payload.slice(bordes[i], fin))}])</script>`);
  return `<!DOCTYPE html><html><head><title>x</title></head><body><script>(self.__next_f=self.__next_f||[]).push([0])</script>${scripts.join("")}</body></html>`;
}

/** La fila de la promo como la arma la página: `["$","$L58",null,{"promotion":{…}}]`. */
function promo(cambio: (promotion: Libre) => void = () => {}): unknown[] {
  const promotion: Libre = {
    promotion: { slug: "promo-sintetica", name: "10% en Algo", days_of_week: "L", payment_flow: "instore" },
    trigger_params: { credit_list: ["visa"], debit_list: [], min_amount: 0, cap_amount_period: 5000, cap_period: "month", cap_type: "user" },
    card: { type: "cashback", content: { row: [{ text: "Algo" }, { text: "10% de reintegro" }] } },
    meta: { search_tags: ["algo", "lunes"] },
    sections: { tyc: { contents: [{ content_type: "text", title: "", description: "$59" }] } },
    refund_caps: { offer_caps: [] },
  };
  cambio(promotion);
  return ["$", "$L58", null, { promotion }];
}

const JSON_LD = JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "MODO Promociones", description: "Un texto largo que no es letra chica ".repeat(10) });
const RUTA = filaJson("1", "/promos/_next/static/chunks/x.js");

describe("extraerPagina — páginas reales de MODO", () => {
  describe("COTO (presencial, sin tope)", () => {
    const p = extraerPagina(cargar("coto-noviembre26"));

    it("lee promotion.promotion: nombre, estado, días, fechas y canal", () => {
      expect(p.promocion).toMatchObject({
        slug: "coto-noviembre26",
        name: "25% en COTO",
        calculated_status: "running",
        days_of_week: "M",
        start_date: "2026-11-01",
        stop_date: "2027-02-28",
        payment_flow: "instore",
      });
    });

    it("lee trigger_params sin tope", () => {
      expect(p.disparo).toMatchObject({ cap_type: "", cap_amount_period: 0, min_amount: 0 });
    });

    it("lee la tarjeta, las etiquetas y los topes por oferta", () => {
      const filas = (p.tarjeta as Libre).content.row as Libre[];
      expect(filas.map((f) => f.text as unknown)).toEqual(["COTO", "25% de reintegro"]);
      expect(p.etiquetas).toEqual(["coto", "supermercado", "martes", "presencial", "25%", "reintegro"]);
      expect(p.topesPorOferta).toEqual([]);
    });

    it("la letra chica es texto plano, con los <li> y los <p> como renglones", () => {
      const renglones = (p.letraChica ?? "").split("\n");
      expect(p.letraChica).toContain("Promoción organizada por Play Digital S.A.");
      expect(renglones).toContain("Condiciones generales");
      expect(renglones).toContain("Vigencia");
      expect(renglones).toContain("Elegibilidad");
      expect(p.letraChica).not.toMatch(/editor-|&nbsp;|<p|<li/);
      expect(renglones.every((r) => r.length > 0 && r === r.trim())).toBe(true);
    });

    it("no confunde la letra chica con la fila T del JSON-LD del sitio", () => {
      expect(p.letraChica).not.toContain("schema.org");
      expect(p.letraChica).not.toContain("MODO Promociones");
    });
  });

  describe("Farmaplus (online, tope semanal por banco)", () => {
    const p = extraerPagina(cargar("20-farmaplus-nov26"));

    it("lee la promo y el disparo", () => {
      expect(p.promocion).toMatchObject({ slug: "20-farmaplus-nov26", name: "15% en Farmaplus", payment_flow: "online" });
      expect(p.disparo).toMatchObject({ min_amount: 75000, cap_amount_period: 12000, cap_period: "week", cap_type: "bank" });
    });

    it("la lista de Entidades Adheridas queda con un banco por renglón", () => {
      const renglones = (p.letraChica ?? "").split("\n");
      const titulo = renglones.indexOf("7. Entidades Adheridas");
      expect(titulo).toBeGreaterThan(-1);
      expect(renglones.slice(titulo + 1, titulo + 4)).toEqual(["Banco Nación", "Banco Santander", "Banco Galicia"]);
      expect(renglones).toContain("Banco ICBC");
      expect(renglones).toContain("Banco Provincia del Neuquén S.A. (BPN)");
    });

    it("&nbsp; pasa a espacio y los espacios seguidos se juntan", () => {
      expect((p.letraChica ?? "").split("\n")[0]).toBe("1. Condiciones generales");
    });
  });

  describe("Petrelli (ICBC, jueves, tope semanal por usuario)", () => {
    const p = extraerPagina(cargar("20-supermercadospetrelli-icbc-ene26"));

    it("lee la promo, el disparo y las etiquetas", () => {
      expect(p.promocion).toMatchObject({ slug: "20-supermercadospetrelli-icbc-ene26", name: "20% en Petrelli", days_of_week: "J" });
      expect(p.disparo).toMatchObject({ cap_type: "user", cap_amount_period: 10000, cap_period: "week" });
      expect(p.etiquetas).toContain("icbc");
    });

    it("la letra chica se resuelve por la referencia $58", () => {
      expect(p.letraChica).toContain("VALIDA EN LA REPUBLICA ARGENTINA TODOS LOS JUEVES");
      expect(p.letraChica).toContain("TARJETAS DE CRÉDITO VISA Y MASTERCARD ICBC");
    });
  });

  describe("WICO (combustibles, sin tope)", () => {
    const p = extraerPagina(cargar("combustibles-wico-nov26"));

    it("lee la promo sin tope", () => {
      expect(p.promocion).toMatchObject({ slug: "combustibles-wico-nov26", name: "15% en Combustibles WICO", days_of_week: "J" });
      expect(p.disparo).toMatchObject({ cap_amount_period: 0, cap_period: "", cap_type: "" });
      expect(p.etiquetas).toEqual(["combustible", "wico", "presencial", "reintegro", "jueves"]);
    });

    it("trae la letra chica", () => {
      expect(p.letraChica).toContain("Desde las 00:00 horas del día 19 de noviembre de 2026");
    });
  });

  describe("Banco de Corrientes (dos días, varios canales, tope mensual)", () => {
    const p = extraerPagina(cargar("30-corrientes-supermercados-ene26"));

    it("lee días, canales y tope", () => {
      expect(p.promocion).toMatchObject({ slug: "30-corrientes-supermercados-ene26", days_of_week: "XJ", payment_flow: "instore,online,instore_nfc" });
      expect(p.disparo).toMatchObject({ cap_amount_period: 20000, cap_period: "month", cap_type: "user" });
    });

    it("trae la letra chica", () => {
      expect(p.letraChica).toContain("PROMOCION SUPERMERCADOS 2026");
      expect(p.letraChica).toContain("TOPE DE REINTEGRO DE $20.000 POR MES");
    });
  });

  describe("Comafi (solo crédito Mastercard)", () => {
    const p = extraerPagina(cargar("2611-comafi-restaurantes-5off"));

    it("lee las redes de trigger_params", () => {
      expect(p.promocion).toMatchObject({ slug: "2611-comafi-restaurantes-5off", name: "Restaurantes 5% MC", days_of_week: "S" });
      expect(p.disparo).toMatchObject({ debit_list: [], apply_to_debit: false, credit_list: ["master"] });
      expect(p.etiquetas).toEqual(["Restaurantes", "5", "mc", "comafi"]);
    });

    it("trae la letra chica", () => {
      expect(p.letraChica).toContain("Oferta exclusiva para la cartera de consumo.");
    });
  });
});

describe("extraerPagina — payloads sintéticos", () => {
  it("lee una página sintética con la letra chica referenciada", () => {
    const html = paginaSintetica([RUTA, filaTexto("2d", JSON_LD), filaTexto("59", '<p class="editor-paragraph">Hola</p>'), filaJson("54", promo())]);
    const p = extraerPagina(html);
    expect(p.promocion).toMatchObject({ slug: "promo-sintetica" });
    expect(p.disparo).toMatchObject({ cap_amount_period: 5000 });
    expect(p.tarjeta).toMatchObject({ type: "cashback" });
    expect(p.etiquetas).toEqual(["algo", "lunes"]);
    expect(p.topesPorOferta).toEqual([]);
    expect(p.letraChica).toBe("Hola");
  });

  it("el largo de la fila T se cuenta en bytes UTF-8: con tildes y ñ la fila siguiente se lee bien", () => {
    const letra = '<p class="editor-paragraph">Año 2026: reintegro en Ñandú, válido sólo los miércoles</p>';
    expect(Buffer.byteLength(letra, "utf8")).toBeGreaterThan(letra.length);
    const html = paginaSintetica([RUTA, filaTexto("59", letra), filaJson("54", promo())]);
    const p = extraerPagina(html);
    expect(p.letraChica).toBe("Año 2026: reintegro en Ñandú, válido sólo los miércoles");
    expect(p.promocion).toMatchObject({ slug: "promo-sintetica" });
  });

  it("junta los push en orden aunque corten a mitad de una fila T con tildes y a mitad de la promo", () => {
    const letra = '<p class="editor-paragraph">Condición única: pagá con MODO en España 123</p>';
    const fila59 = filaTexto("59", letra);
    const filas = [RUTA, fila59, filaJson("54", promo())];
    const inicioLetra = RUTA.length;
    const inicioPromo = inicioLetra + fila59.length;
    const html = paginaSintetica(filas, [inicioLetra + 40, inicioPromo + 30]);
    const p = extraerPagina(html);
    expect(p.letraChica).toBe("Condición única: pagá con MODO en España 123");
    expect(p.promocion).toMatchObject({ slug: "promo-sintetica" });
  });

  it("la letra chica sale de la referencia $<id>, aunque haya otra fila editor- más larga", () => {
    const corta = '<p class="editor-paragraph">La referenciada</p>';
    const larga = `<p class="editor-paragraph">${"Otra letra chica más larga. ".repeat(20)}</p>`;
    const html = paginaSintetica([filaTexto("2d", JSON_LD), filaTexto("5a", larga), filaTexto("59", corta), filaJson("54", promo())]);
    expect(extraerPagina(html).letraChica).toBe("La referenciada");
  });

  it("sin la referencia en sections.tyc, usa la fila T más larga que tiene editor- (no el JSON-LD)", () => {
    const corta = '<p class="editor-paragraph">Corta</p>';
    const larga = '<p class="editor-paragraph">La más larga de las dos</p>';
    const sinTyc = promo((p) => {
      delete p.sections;
    });
    const html = paginaSintetica([filaTexto("2d", JSON_LD), filaTexto("58", corta), filaTexto("59", larga), filaJson("54", sinTyc)]);
    expect(JSON_LD.length).toBeGreaterThan(larga.length);
    expect(extraerPagina(html).letraChica).toBe("La más larga de las dos");
  });

  it("si la referencia apunta a una fila que no existe, también cae en la fila editor- más larga", () => {
    const refRota = promo((p) => {
      p.sections.tyc.contents[0].description = "$ff";
    });
    const html = paginaSintetica([filaTexto("2d", JSON_LD), filaTexto("59", '<p class="editor-paragraph">Única</p>'), filaJson("54", refRota)]);
    expect(extraerPagina(html).letraChica).toBe("Única");
  });

  it("letraChica es null si la página no trae ninguna fila T de letra chica", () => {
    const sinTyc = promo((p) => {
      delete p.sections;
    });
    const html = paginaSintetica([RUTA, filaTexto("2d", JSON_LD), filaJson("54", sinTyc)]);
    expect(extraerPagina(html).letraChica).toBeNull();
  });

  it("topesPorOferta toma refund_caps.offer_caps, y [] si no viene", () => {
    const conTopes = promo((p) => {
      p.refund_caps = { offer_caps: [{ cap: 1000 }] };
    });
    const sinTopes = promo((p) => {
      delete p.refund_caps;
    });
    expect(extraerPagina(paginaSintetica([filaJson("54", conTopes)])).topesPorOferta).toEqual([{ cap: 1000 }]);
    expect(extraerPagina(paginaSintetica([filaJson("54", sinTopes)])).topesPorOferta).toEqual([]);
  });

  it("etiquetas guarda solo los textos de meta.search_tags, y [] si no viene", () => {
    const mezcladas = promo((p) => {
      p.meta = { search_tags: ["algo", 5, null, "lunes"] };
    });
    const sinMeta = promo((p) => {
      delete p.meta;
    });
    expect(extraerPagina(paginaSintetica([filaJson("54", mezcladas)])).etiquetas).toEqual(["algo", "lunes"]);
    expect(extraerPagina(paginaSintetica([filaJson("54", sinMeta)])).etiquetas).toEqual([]);
  });
});

describe("extraerPagina — formato desconocido", () => {
  const espera = (html: string) => expect(() => extraerPagina(html)).toThrow(FormatoDePaginaDesconocido);

  it("un HTML sin payload de React Server Components", () => {
    espera("<!DOCTYPE html><html><head><title>MODO</title></head><body><p>Hola</p></body></html>");
  });

  it("un payload sin ningún objeto de promo", () => {
    espera(paginaSintetica([RUTA, filaTexto("2d", JSON_LD)]));
  });

  it("un payload con dos objetos de promo", () => {
    espera(paginaSintetica([RUTA, filaJson("54", promo()), filaJson("55", promo())]));
  });

  it("una fila T truncada: el largo declarado es mayor que los bytes que quedan", () => {
    const letra = '<p class="editor-paragraph">Texto cortado</p>';
    espera(paginaSintetica([RUTA, filaJson("54", promo()), filaTexto("59", letra, Buffer.byteLength(letra) + 50)]));
  });

  it("el error tiene el nombre FormatoDePaginaDesconocido y es un Error", () => {
    try {
      extraerPagina("<html></html>");
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(Error);
      expect((e as Error).name).toBe("FormatoDePaginaDesconocido");
    }
  });
});

describe("letraChicaATexto", () => {
  it("cada <p> es un renglón", () => {
    expect(letraChicaATexto('<p class="editor-paragraph">Uno</p><p class="editor-paragraph">Dos</p>')).toBe("Uno\nDos");
  });

  it("cada <li> es un renglón, también dentro de <ol> y <ul>", () => {
    expect(letraChicaATexto('<ol class="editor-list-ol"><li class="editor-listitem">A</li><li>B</li></ol><ul><li>C</li></ul>')).toBe("A\nB\nC");
  });

  it("<br> y <br/> cortan el renglón", () => {
    expect(letraChicaATexto("<p>Uno<br>Dos<br/>Tres</p>")).toBe("Uno\nDos\nTres");
  });

  it("saca las etiquetas en línea sin cortar el renglón", () => {
    expect(letraChicaATexto('<p><b><strong class="editor-text-bold">Negrita</strong></b> y <span>normal</span></p>')).toBe("Negrita y normal");
  });

  it("decodifica las entidades", () => {
    expect(letraChicaATexto("<p>&amp; &lt;x&gt; &quot;hola&quot; &#39;a&#39; &#241; &#xF1;</p>")).toBe("& <x> \"hola\" 'a' ñ ñ");
  });

  it("&nbsp; es un espacio común y los espacios de un renglón se juntan", () => {
    expect(letraChicaATexto("<p>1.&nbsp; Condiciones&nbsp;&nbsp;   generales  </p>")).toBe("1. Condiciones generales");
  });

  it("descarta los renglones vacíos y recorta cada renglón", () => {
    expect(letraChicaATexto("<p><br></p><p>   </p><p>  Hola </p><p>&nbsp;</p><li> Chau</li>")).toBe("Hola\nChau");
  });

  it("un texto vacío da un texto vacío", () => {
    expect(letraChicaATexto("")).toBe("");
  });
});
