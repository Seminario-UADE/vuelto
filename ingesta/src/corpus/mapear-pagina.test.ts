import { describe, expect, it } from "vitest";
import { LARGO_MAXIMO_FRAGMENTO, intentarMapearPagina, mapearPagina, opcionesDePagina, type OpcionesMapeoPagina } from "./mapear-pagina.ts";
import { extraerPagina } from "./pagina.ts";
import { BANCO_GALICIA, BANCO_ICBC, catalogoReal, paginaPromo } from "./test/fabricas.ts";
import { archivoDePaginas } from "./test/modo-falso.ts";
import type { BancoCatalogo, PaginaPromo } from "./tipos.ts";

const CATALOGO: BancoCatalogo[] = [
  { id: BANCO_ICBC, name: "ICBC" },
  { id: BANCO_GALICIA, name: "Galicia" },
];
const TODAS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14];
/** Con el catálogo chico de prueba, solo los alias de sus dos bancos (los reales apuntan a bancos que no están). */
const ALIAS_PRUEBA = { "Banco ICBC": "ICBC", "Banco Galicia": "Galicia" };
const opciones = (o: Partial<OpcionesMapeoPagina> = {}): OpcionesMapeoPagina => ({
  categorias: TODAS,
  hoy: "2026-11-28",
  catalogo: CATALOGO,
  alias: ALIAS_PRUEBA,
  ...o,
});

const ENTIDADES_ICBC = "7. Entidades Adheridas\nBanco ICBC\n8. Suspensión, Modificaciones, Cancelación.";
const ENTIDADES_DOS = "7. Entidades Adheridas\nBanco ICBC\nBanco Galicia\n8. Suspensión, Modificaciones, Cancelación.";

/** Coto con un solo banco (ICBC) en la sección de entidades: publica una fila. */
function pagina(cambios: { promocion?: Record<string, unknown>; disparo?: Record<string, unknown> } & Partial<Omit<PaginaPromo, "promocion" | "disparo">> = {}): PaginaPromo {
  const base = paginaPromo({ letraChica: ENTIDADES_ICBC });
  const { promocion, disparo, ...resto } = cambios;
  return { ...base, ...resto, promocion: { ...base.promocion, ...promocion }, disparo: { ...base.disparo, ...disparo } };
}

const una = (p: PaginaPromo, o = opciones()) => {
  const r = mapearPagina(p, o);
  expect(r.descartes).toEqual([]);
  expect(r.promociones).toHaveLength(1);
  return r.promociones[0]!;
};
const motivo = (p: PaginaPromo, o = opciones()) => {
  const r = mapearPagina(p, o);
  expect(r.promociones).toEqual([]);
  return r.descartes[0]?.motivo;
};
const ruta = (p: PaginaPromo): string | null => {
  const r = intentarMapearPagina(p, opciones());
  return r.ok ? null : r.ruta;
};

describe("mapearPagina: tabla de equivalencias fila por fila", () => {
  it("Coto con ICBC: los campos salen de la página", () => {
    const p = una(pagina());
    expect(p).toMatchObject({
      fuenteId: "coto-noviembre26",
      fuente: "modo",
      titulo: "25% en COTO",
      bancoId: BANCO_ICBC,
      categoriaId: 1,
      comercio: "COTO",
      porcentaje: 25,
      vigencia: { desde: "2026-11-01", hasta: "2027-02-28", dias: ["mar"] },
      tope: { monto: null, periodo: null, alcance: null, grupoTopeId: null },
      montoMinimo: null,
      jurisdiccion: null,
      canal: "presencial",
      acumulable: null,
    });
    expect(p.tarjetas.credito).toContain("visa");
  });

  it("estado: running y next_for_product publican; finished, inactiva o vencida se descartan", () => {
    una(pagina({ promocion: { calculated_status: "next_for_product" } }));
    expect(motivo(pagina({ promocion: { calculated_status: "finished" } }))).toBe("vencida_en_la_fuente");
    expect(motivo(pagina({ promocion: { calculated_status: "finished_for_product" } }))).toBe("vencida_en_la_fuente");
    expect(motivo(pagina({ promocion: { status: "inactive" } }))).toBe("vencida_en_la_fuente");
    expect(motivo(pagina({ promocion: { stop_date: "2026-11-27" } }))).toBe("vencida_en_la_fuente");
    expect(ruta(pagina({ promocion: { calculated_status: "scheduled" } }))).toBe("promotion.calculated_status");
  });

  it("vigencia: fechas que no son AAAA-MM-DD son formato desconocido", () => {
    expect(ruta(pagina({ promocion: { start_date: "01/11/2026" } }))).toBe("promotion.start_date");
  });

  it("días: letras L M X J V S D; las siete dan null; repetidas o desconocidas, formato desconocido", () => {
    expect(una(pagina({ promocion: { days_of_week: "XJ" } })).vigencia.dias).toEqual(["mie", "jue"]);
    expect(una(pagina({ promocion: { days_of_week: "JVSD" } })).vigencia.dias).toEqual(["jue", "vie", "sab", "dom"]);
    expect(una(pagina({ promocion: { days_of_week: "LMXJVSD" } })).vigencia.dias).toBeNull();
    expect(ruta(pagina({ promocion: { days_of_week: "MM" } }))).toBe("promotion.days_of_week");
    expect(ruta(pagina({ promocion: { days_of_week: "Z" } }))).toBe("promotion.days_of_week");
    expect(ruta(pagina({ promocion: { days_of_week: "" } }))).toBe("promotion.days_of_week");
  });

  it("canal: lista con comas; all es ambos; trip solo se descarta; desconocido es formato desconocido", () => {
    expect(una(pagina({ promocion: { payment_flow: "instore,instore_nfc,physical-card" } })).canal).toBe("presencial");
    expect(una(pagina({ promocion: { payment_flow: "online" } })).canal).toBe("online");
    expect(una(pagina({ promocion: { payment_flow: "online,instore,instore_nfc" } })).canal).toBe("ambos");
    expect(una(pagina({ promocion: { payment_flow: "all" } })).canal).toBe("ambos");
    expect(una(pagina({ promocion: { payment_flow: "trip,online" } })).canal).toBe("online");
    expect(motivo(pagina({ promocion: { payment_flow: "trip" } }))).toBe("otro");
    expect(ruta(pagina({ promocion: { payment_flow: "qr" } }))).toBe("promotion.payment_flow");
  });

  it("redes: solo las listas con apply_to_* en true; patagonia_365 se ignora con aviso; una red nueva es formato desconocido", () => {
    const p = una(pagina({ disparo: { apply_to_debit: false } }));
    expect(p.tarjetas.debito).toEqual([]);
    expect(p.tarjetas.credito.length).toBeGreaterThan(0);
    const r = mapearPagina(pagina({ disparo: { debit_list: ["visa", "patagonia_365"] } }), opciones());
    expect(r.avisos).toEqual(["coto-noviembre26: Red ignorada (el contrato no la representa): patagonia_365."]);
    expect(motivo(pagina({ disparo: { debit_list: ["patagonia_365"], apply_to_credit: false } }))).toBe("otro");
    expect(ruta(pagina({ disparo: { credit_list: ["visa", "nueva"] } }))).toBe("trigger_params.credit_list[1]");
    expect(ruta(pagina({ disparo: { apply_to_debit: "si" } }))).toBe("trigger_params.apply_to_debit");
  });

  it("monto mínimo: 0 es null; un número se copia", () => {
    expect(una(pagina({ disparo: { min_amount: 75000 } })).montoMinimo).toBe(75000);
    expect(ruta(pagina({ disparo: { min_amount: -1 } }))).toBe("trigger_params.min_amount");
  });

  it("tope mensual y semanal; day y promo se descartan; período más compra se descarta; solo compra es por_compra", () => {
    const tope = (d: Record<string, unknown>) => ({ cap_amount_period: 10000, cap_period: "month", cap_type: "user", ...d });
    expect(una(pagina({ disparo: tope({}) })).tope).toEqual({ monto: 10000, periodo: "mensual", alcance: null, grupoTopeId: null });
    expect(una(pagina({ disparo: tope({ cap_period: "week" }) })).tope.periodo).toBe("semanal");
    expect(motivo(pagina({ disparo: tope({ cap_period: "day" }) }))).toBe("tope_no_representable");
    expect(motivo(pagina({ disparo: tope({ cap_period: "promo" }) }))).toBe("tope_no_representable");
    expect(motivo(pagina({ disparo: tope({ cap_transaction: 5000 }) }))).toBe("tope_no_representable");
    expect(una(pagina({ disparo: { cap_transaction: 5000, cap_type: "user" } })).tope).toEqual({
      monto: 5000,
      periodo: "por_compra",
      alcance: null,
      grupoTopeId: null,
    });
    expect(ruta(pagina({ disparo: tope({ cap_period: "year" }) }))).toBe("trigger_params.cap_period");
  });

  it("cap_type: card, card_issuer o vacío con tope son formato desconocido; vacío sin tope no tiene tope", () => {
    const conTope = { cap_amount_period: 10000, cap_period: "month" };
    expect(ruta(pagina({ disparo: { ...conTope, cap_type: "card" } }))).toBe("trigger_params.cap_type");
    expect(ruta(pagina({ disparo: { ...conTope, cap_type: "card_issuer" } }))).toBe("trigger_params.cap_type");
    expect(ruta(pagina({ disparo: { ...conTope, cap_type: "" } }))).toBe("trigger_params.cap_type");
    expect(ruta(pagina({ disparo: { cap_type: "card" } }))).toBe("trigger_params.cap_type");
    expect(una(pagina({ disparo: { cap_type: "user" } })).tope.monto).toBeNull();
  });

  it("cap_type user en una promo partida: todas las partes comparten modo:<slug>", () => {
    const r = mapearPagina(pagina({ letraChica: ENTIDADES_DOS, disparo: { cap_amount_period: 10000, cap_period: "month", cap_type: "user" } }), opciones());
    expect(r.promociones.map((p) => p.tope)).toEqual([
      { monto: 10000, periodo: "mensual", alcance: "compartido", grupoTopeId: "modo:coto-noviembre26" },
      { monto: 10000, periodo: "mensual", alcance: "compartido", grupoTopeId: "modo:coto-noviembre26" },
    ]);
    expect(r.promociones[0]!.fragmentosFuente["tope.alcance"]).toContain("cap_type = user");
  });

  it("cap_type bank: un tope por banco; solo comparten las partes de un banco en varias categorías (modo:<slug>:<banco>)", () => {
    const porBanco = { cap_amount_period: 12000, cap_period: "week", cap_type: "bank" };
    const unaCategoria = mapearPagina(pagina({ letraChica: ENTIDADES_DOS, disparo: porBanco }), opciones());
    expect(unaCategoria.promociones.map((p) => p.tope)).toEqual([
      { monto: 12000, periodo: "semanal", alcance: null, grupoTopeId: null },
      { monto: 12000, periodo: "semanal", alcance: null, grupoTopeId: null },
    ]);
    const dosCategorias = mapearPagina(
      pagina({ letraChica: ENTIDADES_DOS, disparo: porBanco, etiquetas: ["supermercado", "farmacia"] }),
      opciones(),
    );
    expect(dosCategorias.promociones.map((p) => [p.fuenteId, p.tope.grupoTopeId])).toEqual([
      [`coto-noviembre26#b-${BANCO_ICBC.slice(0, 8)}.c-1`, `modo:coto-noviembre26:${BANCO_ICBC}`],
      [`coto-noviembre26#b-${BANCO_ICBC.slice(0, 8)}.c-4`, `modo:coto-noviembre26:${BANCO_ICBC}`],
      [`coto-noviembre26#b-${BANCO_GALICIA.slice(0, 8)}.c-1`, `modo:coto-noviembre26:${BANCO_GALICIA}`],
      [`coto-noviembre26#b-${BANCO_GALICIA.slice(0, 8)}.c-4`, `modo:coto-noviembre26:${BANCO_GALICIA}`],
    ]);
    expect(dosCategorias.promociones.every((p) => p.tope.alcance === "compartido")).toBe(true);
  });

  it("fuenteId con la regla de mapear.ts: slug, #b-<8> con más de un banco, c-<id> con más de una categoría", () => {
    expect(mapearPagina(pagina({ letraChica: ENTIDADES_DOS }), opciones()).promociones.map((p) => p.fuenteId)).toEqual([
      `coto-noviembre26#b-${BANCO_ICBC.slice(0, 8)}`,
      `coto-noviembre26#b-${BANCO_GALICIA.slice(0, 8)}`,
    ]);
    expect(mapearPagina(pagina({ etiquetas: ["supermercado", "farmacia"] }), opciones()).promociones.map((p) => p.fuenteId)).toEqual([
      "coto-noviembre26#c-1",
      "coto-noviembre26#c-4",
    ]);
  });

  it("una categoría que no se publica no se emite; si no queda ninguna, no hay filas ni descarte", () => {
    const r = mapearPagina(pagina({ etiquetas: ["supermercado", "farmacia"] }), opciones({ categorias: [4] }));
    expect(r.promociones.map((p) => p.fuenteId)).toEqual(["coto-noviembre26#c-4"]);
    expect(mapearPagina(pagina(), opciones({ categorias: [4] }))).toEqual({ promociones: [], descartes: [], avisos: [], sinResolver: { bancos: [], etiquetas: [] } });
  });

  it("devuelve lo que no resolvió: etiquetas desconocidas y renglones de entidades", () => {
    expect(mapearPagina(pagina({ etiquetas: ["coto", "sorpresa"] }), opciones()).sinResolver).toEqual({ bancos: [], etiquetas: ["sorpresa"] });
    expect(mapearPagina(pagina({ letraChica: "7. Entidades Adheridas\nBanco Desconocido\n8. Fin" }), opciones()).sinResolver).toEqual({
      bancos: ["Banco Desconocido"],
      etiquetas: [],
    });
  });

  it("categoría y banco: los descartes de etiquetas.ts y entidades.ts pasan con su motivo", () => {
    expect(motivo(pagina({ etiquetas: ["coto", "sorpresa"] }))).toBe("categoria_no_determinada");
    expect(motivo(pagina({ etiquetas: ["supermercado", "moda", "farmacia", "mascotas"] }))).toBe("transversal");
    expect(motivo(pagina({ letraChica: "7. Entidades Adheridas\nBanco Desconocido\n8. Fin" }))).toBe("banco_no_determinado");
    expect(motivo(pagina({ etiquetas: ["supermercado", "SEG_P"] }))).toBe("nivel_de_cliente");
  });
});

describe("porcentaje (FR-015)", () => {
  const conRenglon = (texto: string, extra: Partial<PaginaPromo> = {}) =>
    pagina({ tarjeta: { type: "cashback", content: { row: [{ text: "COTO" }, { text: texto }] } }, etiquetas: ["coto", "supermercado"], promocion: { name: "Promo COTO" }, ...extra });

  it("«N% de reintegro», sin distinguir mayúsculas", () => {
    expect(una(conRenglon("15% DE REINTEGRO")).porcentaje).toBe(15);
  });

  it("con cuotas al final: «y 3 cuotas», «y hasta 6 cuotas sin interés», «y 2 a 3 CSI»", () => {
    expect(una(conRenglon("20% de reintegro y 3 cuotas")).porcentaje).toBe(20);
    expect(una(conRenglon("20% y hasta 6 cuotas sin interés")).porcentaje).toBe(20);
    expect(una(conRenglon("20% de reintegro y 2 a 3 CSI")).porcentaje).toBe(20);
  });

  it("una etiqueta numérica tiene que ser el porcentaje o una cantidad de cuotas", () => {
    expect(una(conRenglon("20% y 3 cuotas", { etiquetas: ["coto", "supermercado", "20%", "3"] })).porcentaje).toBe(20);
    expect(motivo(conRenglon("20% de reintegro", { etiquetas: ["coto", "supermercado", "30"] }))).toBe("otro");
  });

  it("«hasta», dos porcentajes o ninguno se descartan", () => {
    expect(motivo(conRenglon("Hasta 20% de reintegro"))).toBe("otro");
    expect(motivo(pagina({ tarjeta: { type: "cashback", content: { row: [{ text: "COTO" }, { text: "20% de reintegro" }, { text: "10% de reintegro" }] } }, promocion: { name: "COTO" } }))).toBe("otro");
    expect(motivo(conRenglon("10% de reintegro en 3 cuotas sin interés"))).toBe("no_es_reintegro");
    expect(motivo(conRenglon("Bodega Septima con Macro"))).toBe("no_es_reintegro");
  });

  it("si el nombre de la promo dice otro porcentaje, se descarta", () => {
    expect(motivo(conRenglon("30% de reintegro", { promocion: { name: "10% en Top Farma" } }))).toBe("otro");
  });

  it("card.type distinto de cashback no es reintegro", () => {
    expect(motivo(pagina({ tarjeta: { type: "discount", content: { row: [{ text: "COTO" }, { text: "25% de reintegro" }] } } }))).toBe("no_es_reintegro");
  });

  it("nivel de cliente en el nombre, la descripción interna o la tarjeta («Business»)", () => {
    expect(motivo(pagina({ promocion: { short_description: "2611-Macro-Platinum" } }))).toBe("nivel_de_cliente");
    expect(motivo(conRenglon("30% de reintegro Business"))).toBe("nivel_de_cliente");
  });

  it("offer_caps no vacío es formato desconocido (no apareció en el relevamiento); has_differential_amount no se usa", () => {
    expect(ruta(pagina({ topesPorOferta: [{ bank: "ICBC", amount: 1000 }] }))).toBe("refund_caps.offer_caps");
    expect(una(pagina({ promocion: { has_differential_amount: true } })).porcentaje).toBe(25);
  });
});

describe("fragmentos de origen (FR-020)", () => {
  it("cada fragmento tiene como mucho 200 caracteres, aunque las etiquetas sean muchas", () => {
    const etiquetas = ["coto", "supermercado", ...Array<string>(60).fill("martes")];
    const p = una(pagina({ etiquetas, disparo: { cap_amount_period: 10000, cap_period: "month", cap_type: "user" } }));
    for (const f of Object.values(p.fragmentosFuente)) expect((f ?? "").length).toBeLessThanOrEqual(LARGO_MAXIMO_FRAGMENTO);
    expect(p.fragmentosFuente.porcentaje).toBe("card.content.row: «25% de reintegro»");
    expect(p.fragmentosFuente.comercio).toBe("card.content.row[0]: «COTO»");
    expect(p.fragmentosFuente["tope.monto"]).toContain("10000");
  });
});

describe("tope distinto por banco (FR-016)", () => {
  const conLetraChica = (lineas: string[]) => pagina({ letraChica: [ENTIDADES_DOS, ...lineas].join("\n") });

  it("«<banco>: tope de $X por mes» da a cada banco su tope, sin grupo entre bancos", () => {
    const r = mapearPagina(conLetraChica(["Banco ICBC: tope de reintegro $10.000 por mes.", "Banco Galicia: tope de $5.000 por semana."]), opciones());
    expect(r.descartes).toEqual([]);
    expect(r.promociones.map((p) => [p.bancoId, p.tope])).toEqual([
      [BANCO_ICBC, { monto: 10000, periodo: "mensual", alcance: null, grupoTopeId: null }],
      [BANCO_GALICIA, { monto: 5000, periodo: "semanal", alcance: null, grupoTopeId: null }],
    ]);
    expect(r.promociones[0]!.fragmentosFuente["tope.monto"]).toContain("Banco ICBC: tope de reintegro $10.000 por mes");
  });

  it("un banco sin tope legible descarta solo esa parte con tope_no_representable y publica el resto", () => {
    const catalogo: BancoCatalogo[] = [...CATALOGO, { id: "id-macro", name: "Macro" }];
    const alias = { ...ALIAS_PRUEBA, "Banco Macro": "Macro" };
    const p = pagina({
      letraChica: [
        "7. Entidades Adheridas\nBanco ICBC\nBanco Galicia\nBanco Macro\n8. Fin",
        "Banco ICBC: tope de $10.000 por mes.",
        "Banco Galicia: tope de $5.000 por mes.",
      ].join("\n"),
    });
    const r = mapearPagina(p, opciones({ catalogo, alias }));
    expect(r.promociones.map((x) => x.bancoId)).toEqual([BANCO_ICBC, BANCO_GALICIA]);
    expect(r.descartes).toEqual([{ slug: "coto-noviembre26", motivo: "tope_no_representable", detalle: "La letra chica da topes distintos por banco y Macro tiene 0." }]);
  });

  it("montos iguales para todos los bancos no son un tope distinto: vale el estructurado", () => {
    const r = mapearPagina(conLetraChica(["Banco ICBC: tope de $10.000 por mes.", "Banco Galicia: tope de $10.000 por mes."]), opciones());
    expect(r.promociones.every((p) => p.tope.monto === null)).toBe(true);
  });

  it("un porcentaje distinto por banco descarta la promo entera", () => {
    expect(motivo(conLetraChica(["Banco ICBC: 20% de reintegro.", "Banco Galicia: 15% de reintegro."]))).toBe("otro");
  });
});

describe("páginas reales", () => {
  const real = (nombre: string) => extraerPagina(archivoDePaginas(`${nombre}.html`));
  const opcionesReales = () => opcionesDePagina({ categorias: TODAS, hoy: "2026-11-28", catalogo: catalogoReal() });

  it("Petrelli: semana en los datos y día en la letra chica publica semanal y avisa con los dos fragmentos", () => {
    const r = mapearPagina(real("20-supermercadospetrelli-icbc-ene26"), opcionesReales());
    expect(r.promociones).toHaveLength(1);
    expect(r.promociones[0]!.tope).toMatchObject({ monto: 10000, periodo: "semanal" });
    expect(r.avisos).toHaveLength(1);
    expect(r.avisos[0]).toContain('trigger_params.cap_period = "week"');
    expect(r.avisos[0]).toMatch(/POR USUARIO POR DÍA/);
  });

  it("Farmaplus publica una fila por banco de la sección, con tope por banco y sin grupo", () => {
    const r = mapearPagina(real("20-farmaplus-nov26"), opcionesReales());
    expect(r.descartes).toEqual([]);
    expect(r.promociones.length).toBeGreaterThan(5);
    expect(r.promociones.every((p) => p.categoriaId === 4 && p.porcentaje === 15 && p.canal === "online" && p.tope.alcance === null)).toBe(true);
  });

  it("Comafi «5 off» se descarta (etiqueta «mc» sin categoría conocida)", () => {
    expect(motivo(real("2611-comafi-restaurantes-5off"), opcionesReales())).toBe("categoria_no_determinada");
  });
});
