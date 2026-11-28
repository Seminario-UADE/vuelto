# Research: Ingesta de MODO desde sus páginas públicas

Fase 0 de [plan.md](plan.md). Cada decisión cita el requisito de [spec.md](spec.md) que resuelve.
Muestra relevada a mano el 2026-11-27: unas 15 páginas (Coto, Farmaplus, Petrelli, WICO, Corrientes,
Comafi y otras), `robots.txt`, `sitemap.xml`, `promos/sitemap-ai.xml`, `promos/ai-feed.jsonld` y
`promos/llms.txt`.

## R1. Cómo se leen los datos embebidos de la página (FR-011, US4)

**Decisión**: la página es una app Next.js con React Server Components. El HTML trae el payload en
scripts `self.__next_f.push([1,"<texto>"])`. Se procesa así:

1. Se juntan los textos de todos esos scripts, en orden, y se decodifica cada uno como string JSON.
2. El resultado es una secuencia de filas `<id hex>:<contenido>`. Cuando el contenido empieza con
   `T<largo hex>,`, es un texto de ese largo **en bytes UTF-8**, sin salto de línea al final. Si
   no, es JSON hasta el salto de línea.
3. Se busca el único objeto con las claves `promotion.trigger_params` y `promotion.promotion`: es la
   promo. La letra chica es la fila `T` que contiene HTML del editor (`editor-`) y está referenciada
   desde `sections.tyc` (o la de mayor largo con `editor-`, si la referencia no se puede resolver).
4. La letra chica pasa a texto plano conservando los cortes de bloque (`<li>`, `<p>`, `<br>` → salto
   de línea), para poder leer listas ítem por ítem (R5).

Si falta el payload, no hay exactamente un objeto de promo o la fila `T` está mal formada, el
resultado es `formato_desconocido` (si el slug estaba activo en la base) o `no_es_promo` (si nunca se
publicó), según US4.

**Rationale**: es la misma información que la API, en el mismo formato de campos. Leer el HTML
renderizado (clases CSS, textos visibles) sería mucho más frágil. Sin dependencias: unas 80 líneas
con tests sobre páginas reales guardadas como fixtures.

**Alternativas descartadas**:
- `ai-feed.jsonld` y `sitemap-ai.xml`: solo traen las ~46 destacadas, sin redes, días ni tope.
- Un parser HTML (cheerio, parse5): agrega una dependencia para algo que no lo necesita.
- Un navegador sin interfaz (Playwright): la página ya viene armada desde el servidor.

## R2. `robots.txt` (FR-002, US1)

**Decisión**: un parser propio de RFC 9309, chico y testeado: grupos por `User-agent` (sin
distinguir mayúsculas), selección del grupo cuyo `User-agent` es el token de producto `VueltoBot` (coincidencia exacta, sin distinguir mayúsculas)
y si no `*`, reglas `Allow` y `Disallow` con `*` y `$`, gana la coincidencia más larga y `Allow` en
el empate. 4xx = todo permitido, 5xx o red = todo prohibido (la corrida falla).

**Rationale**: el `robots.txt` de MODO usa un grupo con varios `User-agent` seguidos y comodines
(`/*_error`): un "contiene `/api/`" a mano no alcanza para SC-001. Las librerías existentes
(`robots-parser`) sumarían una dependencia a `ingesta/` por unas 100 líneas.

**Hallazgo**: en el `robots.txt` actual, el primer `User-agent: *` queda en el **mismo grupo** que
los bots de IA (no hay reglas entre ellos), así que `*` recibe `Allow: /` y los `Disallow` de abajo.
`/promos/<slug>` queda permitido y `/api/` prohibido. Es el caso de prueba principal.
Ojo: `Disallow: /api/` solo alcanza rutas que **empiezan** con `/api/`; `/promos/api/…` queda
permitido por `robots.txt`. Que la ingesta no la pida lo garantiza FR-001 en el cliente, no el parser.

## R3. Sitemap y descubrimiento (FR-005 a FR-010, US3)

**Decisión**:
- Se pide `https://www.modo.com.ar/sitemap.xml` (unos 8 MB) una vez por corrida, con un tiempo máximo
  propio de 120 s. Se extraen los `<loc>` con una expresión regular, sin parser XML, y se quedan solo
  los de la forma `https://www.modo.com.ar/promos/<slug>`, con `<slug>` según `SLUG_SEGURO`, en el
  orden del archivo. Si el archivo es un índice (`<sitemapindex>`), se siguen sus sitemaps hijos.
- `promos/sitemap-ai.xml` se pide también: son pocas URLs y son las que MODO destaca.
- El orden del sitemap decide el barrido lento. En la muestra, las URLs nuevas aparecen al principio
  (`2611-…`, `…-nov26`). Si no fuera así, el barrido sigue siendo completo, solo más lento para lo
  nuevo, que igual entra por FR-007 (c).
- Barrido lento: 200 páginas por corrida (FR-008). Con ~32.000 URLs, una vuelta completa tarda unos
  160 días. Es aceptable porque lo nuevo entra por (c) y lo vigente por (a) y (b). El barrido solo
  rescata casos raros (prórrogas, errores viejos).

**Costo estimado de una corrida diaria**: ~400 activas + ~30 nuevas + ~46 destacadas (casi todas ya
contadas) + 200 del barrido ≈ 650 páginas × 1,2 s ≈ 13 min, más el sitemap. Hoy son ~43 min.

**Alternativas descartadas**:
- Pedir las 32.000 páginas: unas 10,7 h por corrida.
- Adivinar la vigencia por el slug (`nov26`): no es comprobable y pierde promos (crítica I11).
- Seguir usando el listado de la API solo para descubrir: lo prohíbe FR-001.

## R4. Registro de páginas (FR-005, FR-006)

**Decisión**: tabla `public.paginas_modo` en una migración nueva, con RLS en la misma migración, sin
acceso para `anon` ni `authenticated` y con `grant all` a `service_role` (igual que
`capturas_crudas`). Prueba pgTAP de que `anon` y `authenticated` no la ven. El esquema está en
[data-model.md](data-model.md).

**Rationale**: la constitución §IV y ADR-013. La ingesta ya escribe con la service role.

## R5. Bancos desde la letra chica (FR-012, FR-013)

**Decisión**:
- **Organizada por MODO**: la letra chica empieza con "Promoción organizada por Play Digital S.A.".
  Los bancos están en la sección numerada cuyo título es "Entidades Adheridas" o "Entidades
  Participantes" (por ejemplo, `7. Entidades Adheridas`), desde ese título hasta el siguiente título
  numerado (`8. …`). Cada ítem de la lista es un nombre. Cada nombre se normaliza (la `normalizar`
  del motor) y tiene que coincidir **entero** con un nombre del catálogo o un alias. Las entradas
  "Billetera X" se resuelven igual, contra el catálogo. Un solo ítem que no resuelve descarta la promo
  con `banco_no_determinado`, y su texto va al resumen.
- **Organizada por un banco**: no tiene esa sección. El banco es el que cumple a la vez dos cosas:
  aparece como etiqueta de búsqueda (normalizada) o en el slug como token separado por guiones, y su
  nombre o alias aparece como palabra completa en la letra chica. Tiene que haber exactamente uno.
- **Alias**: `bancos-alias.ts` se amplía con los nombres de la letra chica ("Banco Nación" → el
  nombre del catálogo, "Banco Provincia del Neuquén S.A. (BPN)" → …). Cada alias es una decisión
  revisada por una persona, como hoy.
- **Catálogo**: se lee de la tabla `bancos` de Supabase al empezar la corrida (`leerBancos`, que ya
  existe), en vez de `GET …/banks`. La ingesta deja de escribir `bancos`.

**Rationale**: la sección de entidades es una lista estructurada en HTML, no prosa libre. Eso hace
que la comparación nombre por nombre sea determinística (crítica I1). Las promos organizadas por un
banco son una minoría y la regla doble (etiqueta + letra chica) evita falsos positivos.

**Relevamiento (T014, 2026-11-28)**: «Play Digital S.A.» aparece también en la letra chica de las
promos de los bancos («MODO es propiedad de Play Digital…», 518 de 1.103 páginas), así que lo que
distingue los dos casos es la sección de entidades, no esa frase. La sección apareció en 104 páginas:
`7. Entidades Adheridas` (95, cerrada por `8. Suspensión, Modificaciones, Cancelación.`) y
`Entidades Adheridas` sin número (9, cerrada por `Suspensión, Modificaciones, Cancelación.`).

**Riesgo abierto**: el nombre del título de la sección puede variar ("Entidades Participantes",
"Bancos adheridos"). La tarea de relevamiento (T-relevar) lista las variantes reales antes de fijar
el patrón. Una variante desconocida da `banco_no_determinado`, nunca un banco inventado.

## R6. Etiquetas y categorías (FR-014)

**Decisión**: archivo `ingesta/src/corpus/etiquetas.ts` con dos tablas revisadas a mano
(`ETIQUETAS_DE_CATEGORIA`: etiqueta normalizada → id de categoría de Vuelto; `ETIQUETAS_CONOCIDAS`:
días, porcentajes como patrón `^\d+%?$`, canales, "reintegro", "adheridos", "banco"). Los nombres de
banco y de comercio de la propia promo se aceptan como conocidos en tiempo de corrida (están en el
catálogo, en el slug o en `card.content.row[0]`). Se arman con la tarea de relevamiento: una corrida
que lee las páginas de las filas activas y emite la frecuencia de cada etiqueta junto con la
categoría que hoy tiene la fila. La persona fija las tablas con esa evidencia.

**Rationale**: la categoría que hoy está en la base (de la API) es la verdad de referencia para
construir la tabla, y el modo comparación mide si la tabla la reproduce.

## R7. Porcentaje, tope y tope por banco (FR-015, FR-016)

**Decisión**:
- Porcentaje: `card.content.row[*].text` con `^(\d{1,2})% de reintegro$`, o con cuotas al final
  (`20% de reintegro y 3 cuotas`, `20% y hasta 6 cuotas sin interés`, `20% de reintegro y 2 a 3 CSI`),
  sin distinguir mayúsculas ni acentos. Las cuotas no se modelan. Exactamente una coincidencia. Si alguna etiqueta es un número, tiene que ser el mismo.
- Tope estructurado (tabla de equivalencias en [contracts/pagina-promo.md](contracts/pagina-promo.md)):
  `cap_amount_period` + `cap_period` (`month` → mensual, `week` → semanal, `day` y `promo` →
  descarte, como hoy), `cap_transaction` → por compra, los dos a la vez → descarte. `cap_type =
  bank` → el tope es por banco: cada parte por banco tiene su propio tope, sin grupo compartido entre
  bancos.
- Tope por banco distinto: (a) `refund_caps.offer_caps` no vacío → un tope por entrada, si cada
  entrada identifica un banco del catálogo; (b) en la letra chica, líneas de la forma `<banco>:
  tope … $<monto> … por <mes|semana>` o una tabla banco-monto. El patrón exacto se fija con la
  evidencia de la tarea de relevamiento (en la muestra no apareció ningún caso).
  **Relevamiento (T014)**: `offer_caps` vino vacío en las 1.115 páginas, así que su forma no se
  conoce: uno no vacío da `formato_desconocido` hasta que aparezca y se pueda mapear sin suponer
  (T021 lo prueba así). Se implementó el caso (b) con la forma `<banco>: tope … $X … por mes|semana`.
- Si los datos estructurados y la letra chica se contradicen (Petrelli), mandan los estructurados y
  se agrega un aviso con los dos fragmentos.

## R8. Ids estables con compras en el período (FR-018)

**Decisión**: antes de escribir, `publicar` calcula, para cada slug con filas activas, el conjunto de
`fuente_id` nuevo. Si difiere del de la base, consulta `compras` con
`promocion_id in (ids que se darían de baja) and fecha >= primer día del mes en curso`. Si hay alguna,
el slug pasa a `slugsSinDatos` (no se escribe, no se da de baja) y va al resumen. La service role
puede leer `compras`. Solo se consulta en ese caso raro, no en cada corrida.

**Rationale**: evita inflar el tope restante de alguien a mitad de mes (constitución §V) sin
cambiar la regla del `fuente_id`.

## R9. Capturas crudas (FR-021)

**Decisión**: el contenido de la captura es la `PaginaPromo` extraída en JSON canónico
(`promocion`, `disparo`, `topesPorOferta`, `tarjeta`, `etiquetas`, `letraChica`), con la letra chica
en texto plano (R1, paso 4). `disparo` va porque de ahí salen redes, mínimo y tope (T023). El campo `origen` es la URL de la
página. Las imágenes, los colores y el resto del HTML no se guardan.

**Rationale**: con el HTML entero, cada pedido sería una captura nueva (crítica I9).

## R10. Cambio de fuente en dos etapas (FR-024 a FR-026)

**Decisión**:
- **Etapa A** (este PR): la ingesta suma la fuente nueva detrás de `--fuente paginas`. Por defecto
  sigue `--fuente api`. `--comparar` (solo con `--fuente paginas`) no escribe nada y emite el reporte
  de FR-024. El workflow suma una entrada manual `fuente`/`comparar` para correrlo en Actions, con los
  secrets de producción y sin escribir. Las dos fuentes nunca se combinan en una corrida (FR-001: la
  API no es respaldo de las páginas).
- **Etapa B** (PR aparte, solo si el reporte pasa FR-025): `--fuente paginas` pasa a ser el valor por
  defecto y se borran `modo.ts` (cliente de la API), `listado.ts`, el mapeo del detalle de la API y
  sus pruebas, más la opción `--fuente`. Se aplican las enmiendas de FR-027.

**Rationale**: la comparación necesita la base tal como la dejó la API, y el cambio solo ocurre si
pasa el umbral. Dos PRs dejan la decisión del cambio separada del código y fácil de revertir.

**Alternativa descartada**: correr las dos fuentes en paralelo y comparar entre sí. Pide a la API
justo lo que se quiere dejar de pedir.

## R11. Fragmentos de fuente (FR-020)

**Decisión**: cada fragmento se recorta al pasaje mínimo (el ítem de la lista de entidades, la
oración del tope) y se corta en 200 caracteres con `…`. Para los datos estructurados, el fragmento es
la ruta y el valor (`trigger_params.cap_period = week`), como hoy con la API.

## R12. Agente y URL de contacto (FR-003)

**Decisión**: `VueltoBot/1.0 (+https://github.com/Seminario-UADE/vuelto)`. La versión se sube cuando
cambia el comportamiento de la ingesta frente a MODO.
