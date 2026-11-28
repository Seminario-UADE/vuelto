import { describe, expect, it } from "vitest";
import { bancosDeLaPagina, renglonesDeEntidades } from "./entidades.ts";
import { extraerPagina } from "./pagina.ts";
import { catalogoReal, paginaPromo } from "./test/fabricas.ts";
import { archivoDePaginas } from "./test/modo-falso.ts";
import type { BancoCatalogo, PaginaPromo } from "./tipos.ts";

const catalogo = catalogoReal();
const id = (nombre: string): string => catalogo.find((b) => b.name === nombre)!.id;
const pagina = (nombre: string): PaginaPromo => extraerPagina(archivoDePaginas(`${nombre}.html`));

describe("con sección de entidades (organizada por MODO)", () => {
  it("Farmaplus: «7. Entidades Adheridas» da sus bancos, nombre por nombre y en orden", () => {
    const r = bancosDeLaPagina(pagina("20-farmaplus-nov26"), "20-farmaplus-nov26", catalogo);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.bancos.slice(0, 9)).toEqual(
      ["Banco Nación", "Santander", "Galicia", "BBVA", "Macro", "Patagonia", "Credicoop", "ICBC", "Supervielle"].map(id),
    );
    expect(new Set(r.bancos).size).toBe(r.bancos.length);
  });

  it("Coto: la sección sin número termina en «Suspensión, Modificaciones, Cancelación.»", () => {
    const renglones = renglonesDeEntidades(pagina("coto-noviembre26").letraChica!);
    expect(renglones).not.toBeNull();
    expect(renglones![0]).toBe("Banco Nación");
    expect(renglones!.some((r) => /suspensi/i.test(r))).toBe(false);
    expect(renglones!.some((r) => r.length > 80)).toBe(false);
  });

  it("un renglón que no resuelve descarta la promo entera y devuelve su texto", () => {
    const p = paginaPromo({ letraChica: "7. Entidades Adheridas\nBanco Nación\nBanco Columbia (Sólo en app bancaria)\n8. Suspensión" });
    expect(bancosDeLaPagina(p, "x", catalogo)).toEqual({
      ok: false,
      motivo: "banco_no_determinado",
      detalle: "Entidades sin banco del catálogo: «Banco Columbia (Sólo en app bancaria)».",
      sinResolver: ["Banco Columbia (Sólo en app bancaria)"],
    });
  });

  it("las menciones fuera de la sección (razón social, BCRA, «No participan …») no cuentan", () => {
    const p = paginaPromo({
      etiquetas: ["galicia"],
      letraChica: [
        "Promoción organizada por Play Digital S.A., con domicilio en CABA. Banco Galicia no participa.",
        "7. Entidades Adheridas",
        "Banco ICBC",
        "8. Suspensión, Modificaciones, Cancelación.",
        "No participan Banco Galicia ni Banco Macro. Consultá el BCRA.",
      ].join("\n"),
    });
    expect(bancosDeLaPagina(p, "x-galicia", catalogo)).toEqual({ ok: true, bancos: [id("ICBC")] });
  });

  it("«Selecta», «Black», «Signature» o «Platinum» en un renglón dan nivel_de_cliente", () => {
    for (const nivel of ["Macro Selecta", "Banco Galicia Black", "Banco ICBC Signature", "Banco BBVA Platinum", "Macro Business"]) {
      const p = paginaPromo({ letraChica: `Entidades Adheridas\nBanco Nación\n${nivel}\nSuspensión, Modificaciones, Cancelación.` });
      expect(bancosDeLaPagina(p, "x", catalogo)).toMatchObject({ ok: false, motivo: "nivel_de_cliente" });
    }
  });

  it("una sección sin renglones da banco_no_determinado", () => {
    const p = paginaPromo({ letraChica: "7. Entidades Adheridas\n8. Suspensión" });
    expect(bancosDeLaPagina(p, "x", catalogo)).toMatchObject({ ok: false, motivo: "banco_no_determinado", sinResolver: [] });
  });

  it("acepta «Entidades Participantes» y viñetas al principio del renglón", () => {
    expect(renglonesDeEntidades("3. Entidades Participantes:\n- Banco Nación.\n• Billetera YOY\n4. Fin")).toEqual(["Banco Nación", "Billetera YOY"]);
  });
});

describe("sin sección de entidades (organizada por un banco): regla doble", () => {
  it("Petrelli da ICBC: etiqueta «icbc» y «ICBC» en la letra chica", () => {
    const slug = "20-supermercadospetrelli-icbc-ene26";
    expect(bancosDeLaPagina(pagina(slug), slug, catalogo)).toEqual({ ok: true, bancos: [id("ICBC")] });
  });

  it("Corrientes se descarta: «corrientes» no es el nombre entero de «Banco Corrientes» ni un alias", () => {
    const slug = "30-corrientes-supermercados-ene26";
    expect(bancosDeLaPagina(pagina(slug), slug, catalogo)).toMatchObject({ ok: false, motivo: "banco_no_determinado" });
  });

  it("un token del slug vale como etiqueta", () => {
    const p = paginaPromo({ etiquetas: [], letraChica: "Promoción de Banco Comafi S.A." });
    expect(bancosDeLaPagina(p, "2611-comafi-restaurantes-5off", catalogo)).toEqual({ ok: true, bancos: [id("Comafi")] });
  });

  it("dos candidatos dan descarte", () => {
    const p = paginaPromo({ etiquetas: ["ciudad", "buepp"], letraChica: "Promoción de Banco Ciudad y Buepp." });
    expect(bancosDeLaPagina(p, "x", catalogo)).toMatchObject({ ok: false, motivo: "banco_no_determinado", detalle: expect.stringContaining("2 bancos") });
  });

  it("la etiqueta sola, sin el nombre en la letra chica, no alcanza (y sin letra chica tampoco)", () => {
    expect(bancosDeLaPagina(paginaPromo({ etiquetas: ["icbc"], letraChica: "Promoción del banco." }), "x", catalogo)).toMatchObject({ ok: false });
    expect(bancosDeLaPagina(paginaPromo({ etiquetas: ["icbc"], letraChica: null }), "x", catalogo)).toMatchObject({ ok: false });
  });

  it("el nombre tiene que estar entero en la letra chica: «ICBCX» no es «ICBC»", () => {
    expect(bancosDeLaPagina(paginaPromo({ etiquetas: ["icbc"], letraChica: "Código ICBCX." }), "x", catalogo)).toMatchObject({ ok: false });
  });

  it("un alias cuenta en las etiquetas y en la letra chica", () => {
    const chico: BancoCatalogo[] = [{ id: "id-nacion", name: "Banco Nación" }];
    const p = paginaPromo({ etiquetas: ["bna"], letraChica: "Beneficio exclusivo BNA." });
    expect(bancosDeLaPagina(p, "x", chico, { BNA: "Banco Nación" })).toEqual({ ok: true, bancos: ["id-nacion"] });
  });
});
