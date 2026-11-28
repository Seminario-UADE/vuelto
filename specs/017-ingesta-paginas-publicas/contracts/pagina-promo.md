# Contrato: de la página de una promo de MODO a una `PromocionIngestada`

Reemplaza, para `--fuente paginas`, el mapeo del detalle de la API descrito en
[`specs/011-corpus-promociones-seed/contracts/corpus.md`](../../011-corpus-promociones-seed/contracts/corpus.md).
El contrato de escritura en Supabase (columnas, ids, bajas, resguardo) no cambia, salvo FR-018 y la
tabla `paginas_modo`.

## Tabla de equivalencias (FR-011)

`P` = `promotion.promotion`, `T` = `promotion.trigger_params`, `C` = `promotion.card`.

| Campo de `Promocion` | Hoy (API, `/v2/benefit`) | Página (`/promos/<slug>`) | Valor desconocido |
|---|---|---|---|
| vigente / por empezar | `real_status` = `RUNNING` / `NEXT_FOR_PRODUCT` | `P.status = active` y `P.calculated_status` = `running` / `next_for_product` (*) | `formato_desconocido` |
| terminada | otro `real_status` o `stop_date < hoy` | `P.status ≠ active`, `P.calculated_status` = `finished` / `finished_for_product` (*) o `P.stop_date < hoy` | — |
| tipo | `type = cashback` y `amount_type = percent` | `C.type = cashback` y R7 (porcentaje) | `no_es_reintegro` |
| `porcentaje` | `offers[0].results.cashback.amount` | `C.content.row[*].text` ~ `N% de reintegro`, o `N% [de reintegro] y [hasta] M cuotas [sin interés]` (las cuotas no se modelan), contrastado con etiquetas | descarte |
| `vigencia.desde` / `hasta` | `conditions.schedule.start_date` / `stop_date` | `P.start_date` / `P.stop_date` (`AAAA-MM-DD`) | `formato_desconocido` |
| `dias` | `conditions.schedule.days` | `P.days_of_week`: letras `L M X J V S D` = lunes a domingo, sin repetir (*) | `formato_desconocido` |
| `canal` | `payment_flows` | `P.payment_flow`, lista separada por comas (`instore`, `instore_nfc`, `physical-card` → presencial; `online`; `all` → presencial y online, como la API; `trip` → descarte) | `formato_desconocido` |
| redes de débito / crédito | `conditions.payment_methods` | `T.debit_list` / `T.credit_list` si `T.apply_to_debit` / `T.apply_to_credit` | red no soportada → como hoy |
| `montoMinimo` | `conditions.min_amount` | `T.min_amount` (0 → null) | `formato_desconocido` |
| tope por período | `limits.period_cap` | `T.cap_amount_period` + `T.cap_period` (`month`, `week`; `day`, `promo` → descarte) | `formato_desconocido` |
| tope por compra | `limits.transaction_cap` | `T.cap_transaction` | — |
| alcance del tope | una oferta → compartido entre partes | `T.cap_type`: `user` → compartido (`modo:<slug>`); `bank` → uno por banco (`modo:<slug>:<banco>`); vacío con tope 0 → sin tope; `card` y `card_issuer` no figuran (*) | `formato_desconocido` |
| tope distinto por banco | — | `refund_caps.offer_caps` o la letra chica (R7) | parte descartada |
| bancos | `banks[].id` | R5 (sección de entidades o regla doble) | `banco_no_determinado` |
| categorías | `offers[0].categories[].id` | R6 (etiquetas) | `categoria_no_determinada` |
| `comercio` | tarjeta del listado, `validity_place` | `C.content.row[0].text` | null (sin comercio) |
| `titulo` | `name` | `P.name` | `formato_desconocido` |
| nivel de cliente | `name`, rótulo del banco, `short_description` | `P.name`, `P.short_description`, etiquetas, ítems de entidades | `nivel_de_cliente` |
| jurisdicción, acumulable | null | null (FR-019) | — |

(*) Fijado con el relevamiento del 2026-11-28 sobre 1.115 páginas de producción
([relevamiento.md](../relevamiento.md), T014):

- `calculated_status`: `running` (1.072), `next_for_product` (12), `finished_for_product` (21),
  `finished` (10). `scheduled` no apareció y no figura.
- `days_of_week`: cadenas de las letras `L M X J V S D` (por ejemplo `LMXJVSD`, `X`, `JVSD`). Cada
  letra coincide con el día que la API dio para la misma fila en todas las filas comparadas.
- `payment_flow`: además de los de la tabla, `all` (3 páginas), que la API daba como presencial y
  online.
- `cap_type`: `user` (910), vacío (124, siempre con tope 0), `bank` (57), `card` (11) y
  `card_issuer` (1). Los dos últimos no figuran: dan `formato_desconocido`.
- `refund_caps.offer_caps`: vacío en todas las páginas.

Un valor que no figure en la tabla da `formato_desconocido`, nunca un supuesto.

## Clasificación de una lectura

| Respuesta | Resultado |
|---|---|
| 200 con un objeto de promo | `vigente`, `por_empezar` o `terminada` |
| 200 sin objeto de promo, slug nunca publicado | `no_es_promo` |
| 200 sin objeto de promo, slug activo en la base | `no_se_pudo_leer` + `formato_desconocido` (la corrida falla) |
| 404, 410 o redirección fuera de `/promos/<slug>` | `inexistente` |
| 5xx o red tras reintentos, 429 tras el tope | `no_se_pudo_leer` (la corrida falla, como hoy un detalle caído) |
| prohibida por `robots.txt` | `no_se_pudo_leer`, sin pedirla (no falla la corrida, va al resumen) |
| 403 | la corrida falla sin escribir |
