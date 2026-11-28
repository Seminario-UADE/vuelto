# Contrato: de la página de una promo de MODO a una `PromocionIngestada`

Reemplaza, para `--fuente paginas`, el mapeo del detalle de la API descrito en
[`specs/011-corpus-promociones-seed/contracts/corpus.md`](../../011-corpus-promociones-seed/contracts/corpus.md).
El contrato de escritura en Supabase (columnas, ids, bajas, resguardo) no cambia, salvo FR-018 y la
tabla `paginas_modo`.

## Tabla de equivalencias (FR-011)

`P` = `promotion.promotion`, `T` = `promotion.trigger_params`, `C` = `promotion.card`.

| Campo de `Promocion` | Hoy (API, `/v2/benefit`) | Página (`/promos/<slug>`) | Valor desconocido |
|---|---|---|---|
| vigente / por empezar | `real_status` = `RUNNING` / `NEXT_FOR_PRODUCT` | `P.status = active` y `P.calculated_status` = `running` / `scheduled` (*) | `formato_desconocido` |
| terminada | otro `real_status` o `stop_date < hoy` | `P.status ≠ active`, otro `calculated_status` o `P.stop_date < hoy` | — |
| tipo | `type = cashback` y `amount_type = percent` | `C.type = cashback` y R7 (porcentaje) | `no_es_reintegro` |
| `porcentaje` | `offers[0].results.cashback.amount` | `C.content.row[*].text` ~ `N% de reintegro`, contrastado con etiquetas | descarte |
| `vigencia.desde` / `hasta` | `conditions.schedule.start_date` / `stop_date` | `P.start_date` / `P.stop_date` (`AAAA-MM-DD`) | `formato_desconocido` |
| `dias` | `conditions.schedule.days` | `P.days_of_week`: letras `L M X J V S D` (*) | `formato_desconocido` |
| `canal` | `payment_flows` | `P.payment_flow` (`instore`, `instore_nfc`, `physical-card` → presencial; `online`; `trip` → descarte) | `formato_desconocido` |
| redes de débito / crédito | `conditions.payment_methods` | `T.debit_list` / `T.credit_list` si `T.apply_to_debit` / `T.apply_to_credit` | red no soportada → como hoy |
| `montoMinimo` | `conditions.min_amount` | `T.min_amount` (0 → null) | `formato_desconocido` |
| tope por período | `limits.period_cap` | `T.cap_amount_period` + `T.cap_period` (`month`, `week`; `day`, `promo` → descarte) | `formato_desconocido` |
| tope por compra | `limits.transaction_cap` | `T.cap_transaction` | — |
| alcance del tope | una oferta → compartido entre partes | `T.cap_type`: `user` → compartido (`modo:<slug>`); `bank` → uno por banco (`modo:<slug>:<banco>`); vacío con tope 0 → sin tope | `formato_desconocido` |
| tope distinto por banco | — | `refund_caps.offer_caps` o la letra chica (R7) | parte descartada |
| bancos | `banks[].id` | R5 (sección de entidades o regla doble) | `banco_no_determinado` |
| categorías | `offers[0].categories[].id` | R6 (etiquetas) | `categoria_no_determinada` |
| `comercio` | tarjeta del listado, `validity_place` | `C.content.row[0].text` | null (sin comercio) |
| `titulo` | `name` | `P.name` | `formato_desconocido` |
| nivel de cliente | `name`, rótulo del banco, `short_description` | `P.name`, `P.short_description`, etiquetas, ítems de entidades | `nivel_de_cliente` |
| jurisdicción, acumulable | null | null (FR-019) | — |

(*) Los valores de `calculated_status` distintos de `running` y el código exacto de cada día en
`days_of_week` se fijan con la tarea de relevamiento: en la muestra solo aparecieron `running` y `M`
(martes). Un valor que no figure en la tabla final da `formato_desconocido`, nunca un supuesto.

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
