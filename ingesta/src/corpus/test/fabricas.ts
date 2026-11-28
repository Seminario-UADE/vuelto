/** Datos de prueba compartidos por los tests de la ingesta. No es código de producción. */
import { readFileSync } from "node:fs";
import type { FilaPaginaModo } from "../filas.ts";
import type { BancoCatalogo, PaginaPromo, PromocionIngestada } from "../tipos.ts";

export const BANCO_ICBC = "bcfcac03-6f79-4995-bfab-7b8916b0747a";
export const BANCO_GALICIA = "88d8705e-2dda-46f9-8411-bb4916af858e";
export const CATALOGO_PRUEBA: ReadonlySet<string> = new Set([BANCO_ICBC, BANCO_GALICIA]);

/** Una promo válida: los tests la rompen de a una regla por vez. */
export function promocion(datos: Partial<PromocionIngestada> = {}): PromocionIngestada {
  return {
    fuenteId: "20-paladini-icbc-ago26",
    fuente: "modo",
    titulo: "20% en Paladini",
    bancoId: BANCO_ICBC,
    categoriaId: 1,
    comercio: "Paladini",
    porcentaje: 20,
    tarjetas: { debito: ["visa"], credito: ["visa", "master"] },
    vigencia: { desde: "2026-08-07", hasta: "2027-01-30", dias: ["vie"] },
    tope: { monto: 10000, periodo: "mensual", alcance: null, grupoTopeId: null },
    montoMinimo: null,
    jurisdiccion: null,
    canal: "presencial",
    acumulable: null,
    fragmentosFuente: {},
    ...datos,
  };
}

/** El catálogo real de 82 bancos de MODO (`docs/product/data/modo-bancos-raw.json`). */
export function catalogoReal(): BancoCatalogo[] {
  const archivo = JSON.parse(
    readFileSync(new URL("../../../../docs/product/data/modo-bancos-raw.json", import.meta.url), "utf8"),
  ) as { bancos: BancoCatalogo[] };
  return archivo.bancos.map((b) => ({ id: b.id, name: b.name }));
}

/**
 * Una página de promo válida, armada como la de Coto (`test/paginas/coto-noviembre26.html`): presencial,
 * los martes, 25 %, sin tope. Los tests cambian lo que necesitan con `datos` o mutando el resultado.
 */
export function paginaPromo(datos: Partial<PaginaPromo> = {}): PaginaPromo {
  return {
    promocion: {
      slug: "coto-noviembre26",
      name: "25% en COTO",
      short_description: "2611-COTO-Presencial-25off",
      status: "active",
      calculated_status: "running",
      days_of_week: "M",
      start_date: "2026-11-01",
      stop_date: "2027-02-28",
      payment_flow: "instore",
    },
    disparo: {
      credit_list: ["cabal", "confiable", "dinners_club", "maestro", "master", "visa"],
      debit_list: ["cabal", "dinners_club", "maestro", "master", "visa"],
      apply_to_credit: true,
      apply_to_debit: true,
      min_amount: 0,
      cap_transaction: 0,
      cap_amount_period: 0,
      cap_period: "",
      cap_type: "",
    },
    topesPorOferta: [],
    tarjeta: { type: "cashback", content: { row: [{ text: "COTO" }, { text: "25% de reintegro" }] } },
    etiquetas: ["coto", "supermercado", "martes", "presencial", "25%", "reintegro"],
    letraChica: "Promoción organizada por Play Digital S.A.",
    ...datos,
  };
}

/** Una fila de `paginas_modo` de una promo vigente leída ayer. */
export function filaPaginaModo(datos: Partial<FilaPaginaModo> = {}): FilaPaginaModo {
  return {
    slug: "coto-noviembre26",
    primera_vez_en_sitemap: "2026-11-01",
    ultima_vez_en_sitemap: "2026-11-27",
    orden_en_sitemap: 3,
    ultima_lectura_en: "2026-11-27T07:17:00.000Z",
    resultado: "vigente",
    inexistente_seguidas: 0,
    fin_de_vigencia: "2027-02-28",
    ...datos,
  };
}
