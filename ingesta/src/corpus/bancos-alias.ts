/**
 * Alias de bancos: nombres que trae el listado de MODO (`name_bank`) y que no
 * coinciden con el `name` del catálogo (`GET /promos/api/rewards/banks`) más
 * que por el formato. Clave = nombre del listado; valor = nombre del catálogo.
 * Ambos se comparan normalizados (minúsculas, sin acentos, sin espacios de más).
 *
 * Relevado el 2026-11-02 sobre las promos vigentes de Supermercados y
 * Farmacias contra el catálogo de 82 bancos. Cada alias es una decisión
 * revisada por una persona: la comparación nunca es por coincidencia parcial.
 *
 * Lo que NO está acá a propósito, porque no es un alias:
 *  - «Bancos adheridos»: no es un banco.
 *  - «Ciudad / Buepp»: son dos bancos del catálogo (ambiguo).
 *  - «Macro Selecta» (y sus niveles): es un nivel de cliente de Macro; el perfil
 *    del usuario no distingue niveles, así que esas promos se excluyen.
 *
 * `ALIAS_ENTIDADES` (2026-11-28) suma los ítems de las secciones «Entidades Adheridas» de la
 * letra chica (spec 017, R5), con el relevamiento de 1.115 páginas
 * (`specs/017-ingesta-paginas-publicas/relevamiento.md`). Siguen sin alias, a
 * propósito, y la promo se descarta con `banco_no_determinado`:
 *  - «Banco X (Visa y Mastercard)», «Banco X (Sólo Visa)»: cada banco acepta redes
 *    distintas dentro de la misma promo, y la fila tiene una sola lista de redes.
 *  - «Banco Columbia (Sólo en app bancaria)»: el reintegro vale solo pagando con la
 *    app del banco, no con MODO.
 *  - «Para pagos con QR:» y similares: la lista de bancos cambia según el canal.
 *  - «Banco HipotecarioBanco Montemar»: dos nombres pegados en el texto.
 */
export const ALIAS_BANCOS: Readonly<Record<string, string>> = {
  "Banco Macro": "Macro",
  "Banco Hipotecario": "Hipotecario",
  "Banco Comafi": "Comafi",
  "Banco Credicoop": "Credicoop",
  BNA: "Banco Nación",
  Columbia: "Banco Columbia",
};

/**
 * Alias de los ítems de las secciones «Entidades Adheridas» de la letra chica (spec 017, R5).
 * Van aparte del listado de la API para que cada camino valide solo los suyos contra el catálogo.
 */
export const ALIAS_ENTIDADES: Readonly<Record<string, string>> = {
  "Banco Ciudad": "Ciudad",
  "Banco Bancor": "BANCOR",
  "Banco BBVA": "BBVA",
  "Banco Galicia": "Galicia",
  "Banco ICBC": "ICBC",
  "Banco Santander": "Santander",
  "Banco Supervielle": "Supervielle",
  "Banco Patagonia": "Patagonia",
  "Banco Montemar": "Montemar",
  "Banco de Corrientes": "Banco Corrientes",
  "Banco Provincia del Neuquén S.A. (BPN)": "BPN",
  // En el catálogo, «Banco Santiago» tiene código BCRA 0321 y hub_bank_id «bse»: Banco de Santiago del Estero.
  "Banco de Santiago del Estero": "Banco Santiago",
  "Billetera Buepp": "Buepp",
  "Billetera YOY": "YOY",
};

/** Los alias que usa la ingesta por páginas: los del listado más los de la letra chica. */
export const ALIAS_DE_LA_PAGINA: Readonly<Record<string, string>> = { ...ALIAS_BANCOS, ...ALIAS_ENTIDADES };
