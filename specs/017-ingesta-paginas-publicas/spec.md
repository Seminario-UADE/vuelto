# Feature Specification: Ingesta de MODO desde sus páginas públicas, no desde su API

**Feature Branch**: `claude/audit-promotion-ingestion-bbf019`

**Created**: 2026-11-27

**Status**: Draft (v2, después de `critica.md`)

**Input**: User description: "Cambiar la fuente de la ingesta automática de promociones de MODO: dejar de consumir la API JSON interna (`www.modo.com.ar/promos/api/rewards/*`, que `robots.txt` marca como no deseada con `Disallow: /api/`) y pasar a leer las páginas públicas de cada promo que MODO publica para bots. Motivo: auditoría legal (`docs/product/auditoria-legal-ingesta.md`, hallazgo 2, recomendación 5). Mantener todo lo de ADR-011. Si las páginas no traen algún dato, la promo se descarta o el campo queda `null` según las reglas actuales; no se vuelve a la API como respaldo."

> **Corrección (2026-11-28, implementación de #177)**: la premisa entre paréntesis del pedido no se
> sostiene. Según RFC 9309, la regla `Disallow: /api/` del `robots.txt` de MODO solo alcanza las rutas
> que **empiezan** con `/api/`, así que `/promos/api/rewards/*` queda permitida por ese archivo. El
> cambio de fuente sigue teniendo sentido por otras razones: esa ruta es la API interna que la web de
> MODO usa para sí misma, no una superficie publicada para terceros. Las páginas de cada promo, en
> cambio, MODO las declara en sus sitemaps y en su `robots.txt` para que las lean los bots. Además,
> las rutas de API son las que MODO excluye de los bots en la raíz del sitio. FR-001 queda como una
> decisión prudente propia, no como algo que exija `robots.txt`. El texto del pedido se deja tal cual
> como registro; donde la spec repetía la premisa, se corrigió.

**Clarificaciones del usuario (2026-11-27)**:

1. **Tope distinto por banco**: se lee de la letra chica con reglas fijas. La parte de un banco cuyo
   tope no se puede leer se descarta, y las demás se publican (FR-016).
2. **Cobertura para el cambio**: 90 % de las filas activas de la base reproducidas con los mismos
   valores, más todas las cadenas grandes cubiertas (FR-023).

**Decisión que resuelve (constitución §I)**: es un habilitador, igual que la spec 011. No cambia
ninguna pantalla ni ninguna recomendación. Sostiene el corpus que el motor evalúa cuando una persona
pregunta «¿con qué pago en Coto hoy?», pero obteniéndolo por un camino que MODO publica para que lo
lean bots (páginas declaradas en sus sitemaps), en lugar de la API interna de su web. Esa API no
está prohibida por `robots.txt` según RFC 9309 (ver la corrección del pedido), pero tampoco está
publicada para terceros.

**Qué no resuelve**: la cláusula 1.5.1 de los términos de MODO prohíbe navegar el sitio con
cualquier herramienta automática, y eso alcanza también a las páginas públicas. Esta spec **reduce**
el riesgo, no lo elimina. Lo que lo elimina es el permiso escrito de MODO (recomendación 2 de la
auditoría), que va por fuera de esta spec.

## Contexto relevado (2026-11-27)

Relevamiento hecho a mano, con pocos pedidos (unas 15 páginas), antes de escribir esta spec.

| Superficie | Qué trae | Alcance |
|---|---|---|
| `robots.txt` | Permite todo menos `/api/`, `/data/` y flujos internos (rutas que **empiezan** así: `/promos/api/…` no queda alcanzada, RFC 9309). Declara `sitemap.xml`, `sitemap-ai.xml` y `promos/sitemap-ai.xml` | — |
| `promos/sitemap-ai.xml`, `promos/ai-feed.jsonld`, `promos/llms.txt` | Las promos **destacadas** del hub: nombre, comercio, porcentaje en texto, vigencia | ~46 promos, no el catálogo |
| `sitemap.xml` (raíz, ~8 MB) | Una URL `/promos/<slug>` por cada promo que MODO publicó alguna vez, más páginas que no son promos | ~32.000 URLs de promos, en su mayoría vencidas. `lastmod` es la fecha de generación: no sirve para saber cuáles son nuevas |
| Página de una promo, `/promos/<slug>` | Renderizada en el servidor, con datos estructurados embebidos: estado (`status`, `calculated_status`), fechas, días, horario, canal (`payment_flow`), redes de débito y crédito, monto mínimo, tope (`cap_amount_period`, `cap_period`, `cap_transaction`, `cap_type` = `user` o `bank`), topes por oferta (`refund_caps.offer_caps`), tipo de beneficio (`card.type`), el texto de la tarjeta (comercio y "25% de reintegro"), el título, etiquetas de búsqueda y la letra chica en HTML | Una promo |

Lo que la página **no** trae y la API sí:

- **Bancos por id.** Los bancos aparecen solo en prosa. En las promos que organiza MODO, la letra
  chica trae una lista fija de entidades participantes ("Banco Galicia, Banco Macro, …"). En las que
  organiza un banco, el banco aparece en la letra chica ("TARJETAS ICBC"), en las etiquetas (`icbc`)
  y a menudo en el slug.
- **Categoría por id.** Solo hay etiquetas de búsqueda (`supermercados`, `combustible`, …).
- **Porcentaje numérico.** Está en el texto de la tarjeta ("15% de reintegro") y en las etiquetas.
- **Catálogo de bancos.** No hay una página pública con los bancos y sus ids.

Observaciones de la muestra:

- Coto (`coto-noviembre26`) dice "sin tope de reintegro". El campo `has_differential_amount` **no**
  indica un tope por banco: no se usa.
- Farmaplus trae `cap_type = bank`: el tope de $12.000 por semana es "por banco".
- Petrelli trae `cap_period = week` en los datos estructurados, pero su letra chica dice "por usuario
  por día". La página puede contradecirse a sí misma.
- No apareció en la muestra un tope que cambie según el banco. Puede ser un caso raro: FR-016 lo
  cubre igual, y la corrida de comparación mide cuántas veces pasa.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - La ingesta diaria deja de usar la API interna de MODO y respeta `robots.txt` (Priority: P1)

Quien mantiene Vuelto revisa una corrida y comprueba que ningún pedido fue a una ruta de API de MODO.
Todos fueron a superficies que el `robots.txt` de MODO permite, con un agente que se identifica y deja
un contacto.

**Why this priority**: es el motivo de la spec (auditoría, hallazgo 2).

**Independent Test**: correr la ingesta en modo prueba con un cliente HTTP que registra cada URL
pedida y sus cabeceras. Verificar que ninguna ruta contiene `/api/` y que todas están permitidas por
el `robots.txt` leído en esa corrida, evaluado según FR-002.

**Acceptance Scenarios**:

1. **Given** una corrida completa, **When** se revisa el registro de pedidos, **Then** ninguna URL
   tiene `/api/` en su ruta y todas están permitidas por el `robots.txt` de la corrida.
2. **Given** cualquier pedido, **When** se inspeccionan sus cabeceras, **Then** el agente empieza
   con `VueltoBot` e incluye la URL pública del repositorio.
3. **Given** dos pedidos seguidos a MODO, **When** se mide el tiempo entre ellos, **Then** es de al
   menos 1 segundo.
4. **Given** un `robots.txt` que prohíbe `/promos/` o el sitemap para el agente, **When** corre la
   ingesta, **Then** no pide esas rutas, no escribe nada y termina con error.
5. **Given** un `robots.txt` que prohíbe algunos slugs puntuales, **When** corre la ingesta,
   **Then** no pide esas páginas, las trata como "no se pudo leer" (no se dan de baja) y lo informa.

---

### User Story 2 - El corpus sigue completo y fiel después del cambio (Priority: P1)

La persona que usa Vuelto no nota el cambio. Las promos de las cadenas grandes siguen ahí, con los
mismos bancos, porcentaje, días, redes, comercio y tope que daba la fuente anterior, y con el mismo id,
así que sus compras del mes siguen descontando del tope correcto. Lo que la página no permite
determinar se descarta solo, sin inventarlo.

**Why this priority**: un cambio de fuente que pierde promos, pone mal un banco o cambia ids rompe la
recomendación y los topes (constitución §V).

**Independent Test**: con la base tal como la dejó la última corrida desde la API, correr la ingesta
nueva en modo comparación (FR-022) y leer el reporte. No se le pide nada a la API.

**Acceptance Scenarios**:

1. **Given** las filas activas de la base, **When** corre el modo comparación, **Then** el reporte
   clasifica cada fila como igual, distinta (con los campos de FR-022 que difieren), ausente (con el
   motivo de descarte o "no se encontró") o nueva.
2. **Given** una promo de un solo banco, organizada por el banco (por ejemplo, Petrelli con ICBC),
   **When** se mapea, **Then** banco, categoría, comercio, porcentaje, días, redes, canal, vigencia,
   tope y monto mínimo coinciden con la fila de la base, y el `fuente_id` es el mismo.
3. **Given** una promo organizada por MODO para varios bancos con un tope único, **When** se mapea,
   **Then** se guarda una vez por banco, con los mismos `fuente_id` que hoy, y las partes comparten
   un solo tope (ADR-011).
4. **Given** una promo con tope distinto por banco, **When** se mapea, **Then** cada parte lleva el
   tope que la letra chica le asigna a su banco. La parte cuyo tope no se puede leer se descarta con
   `tope_no_representable`.
5. **Given** una promo con un banco nombrado en la lista de participantes que no está en el catálogo
   de Vuelto, **When** se mapea, **Then** se descarta entera con `banco_no_determinado` y el nombre
   no resuelto aparece en el resumen de la corrida.
6. **Given** una promo cuyo slug ya está en la base con compras en el período, **When** el mapeo
   nuevo le daría otros `fuente_id`, **Then** esa promo no se escribe (queda como está) y lo informa.

---

### User Story 3 - Las promos nuevas aparecen sin recorrer todo el sitio cada día (Priority: P2)

Cuando MODO publica una promo nueva, aparece en Vuelto a más tardar en la corrida siguiente, sin que
la ingesta pida cada día las ~32.000 páginas del sitemap.

**Why this priority**: sin descubrimiento, el corpus se vacía a medida que vencen las promos. Pero la
primera corrida funciona con lo que ya está en la base.

**Independent Test**: con un registro de URLs de prueba y un sitemap de prueba que agrega una URL,
verificar qué páginas pide la corrida y que la cantidad no supera la cota de SC-005.

**Acceptance Scenarios**:

1. **Given** una URL de promo que aparece en el sitemap por primera vez, **When** corre la ingesta,
   **Then** pide su página en esa corrida.
2. **Given** una promo cuya última lectura dijo que terminó, **When** corre la ingesta, **Then** no
   la pide como revisión diaria. Vuelve a pedirse solo en el barrido lento (FR-008).
3. **Given** una promo por empezar, **When** corre la ingesta en días siguientes, **Then** se la
   pide todos los días hasta que empieza, termina o desaparece del sitemap.
4. **Given** la primera corrida con el registro vacío, **When** arranca, **Then** pide las promos
   activas de la base y las del barrido lento, y marca el resto del sitemap como "vista, sin leer".
5. **Given** que el barrido lento recorrió todas las URLs "vistas, sin leer" y las terminadas,
   **When** vuelve a empezar, **Then** las recorre de nuevo, de la más reciente en el sitemap a la
   más vieja.

---

### User Story 4 - Si MODO cambia sus páginas, la base no se rompe (Priority: P2)

Si MODO cambia cómo arma sus páginas y el mapeo deja de reconocerlas, la corrida no da de baja promos
vigentes ni publica datos rotos. Falla con un motivo claro y la base queda con lo del día anterior.

**Why this priority**: leer HTML es más frágil que leer JSON. Los resguardos de ADR-011 tienen que
seguir valiendo.

**Independent Test**: correr la ingesta con páginas de prueba sin los datos embebidos y verificar que
no escribe nada y sale con error.

**Acceptance Scenarios**:

1. **Given** la página de una promo activa en la base que ya no trae los datos estructurados,
   **When** corre la ingesta, **Then** se cuenta como `formato_desconocido`, no se da de baja y la
   corrida sale con error.
2. **Given** una URL descubierta en el sitemap, nunca publicada, cuya página no trae datos de promo,
   **When** se la pide, **Then** se clasifica como "no es una promo", no se vuelve a pedir en la
   revisión diaria y la corrida no falla por eso.
3. **Given** una corrida que publicaría menos de la mitad de las filas activas, **When** termina el
   mapeo, **Then** no escribe nada y sale con error (resguardo de ADR-011).
4. **Given** una página que responde 404 o 410, o una redirección a otra ruta que no es esa promo,
   **When** se la pide, **Then** la promo se trata como inexistente. Se da de baja recién si la
   siguiente corrida da lo mismo.

---

### Edge Cases

- **Sitemap caído o inválido**: la corrida no descubre promos nuevas, revisa igual las conocidas y lo
  anota como aviso. Es un error pasajero. Un sitemap **prohibido** por `robots.txt` es distinto: es
  una señal de MODO de que no quiere que se lea, y la corrida falla sin escribir (FR-002).
- **Promo vigente que desaparece del sitemap**: sigue en el corpus mientras su página la dé por
  vigente.
- **La página dice que terminó** (estado o fecha de fin) y la base la tiene activa: se da de baja,
  igual que hoy con `vencida_en_la_fuente`.
- **Datos estructurados y letra chica que se contradicen** (como Petrelli, semana contra día): se
  toman los datos estructurados, que son los que hoy usa el mapeo con la API. La contradicción se
  anota como aviso con los dos fragmentos. Resolverla es trabajo de #51.
- **Banco ambiguo** ("Ciudad / Buepp") o fuera del catálogo dentro de la lista de participantes: se
  descarta la promo entera con `banco_no_determinado`.
- **Bancos nombrados para excluirlos** ("No participan Banco X y Banco Y") o como menciones de rutina
  (razón social de MODO, el BCRA): no cuentan como participantes. Solo cuenta el pasaje de
  participantes que define FR-012.
- **Nivel de cliente** ("Macro Selecta", "MODO Black", "Visa Signature") en el título, la tarjeta,
  las etiquetas o el pasaje de participantes: se descarta con `nivel_de_cliente`, como hoy.
- **Etiquetas de varias categorías publicables**: hasta tres se parte por categoría, más de tres se
  descarta como `transversal`. Una etiqueta desconocida no oculta categorías: si aparece, la promo se
  descarta con `categoria_no_determinada` y la etiqueta va al resumen.
- **Porcentaje**: más de un porcentaje distinto, "hasta N%", o tarjeta y etiquetas que no coinciden:
  se descarta.
- **Beneficio que no es reintegro** (cuotas sin interés, descuento en el momento, cupón): se descarta
  con `no_es_reintegro`.
- **429**: se espera lo que pida `Retry-After`, con el tope de espera actual.
- **403 sostenido**: la corrida falla sin escribir. No se cambia el agente ni la IP para sortearlo
  (auditoría, recomendación 3).
- **Base vacía** (después de `supabase db reset`): no hay filas activas que revisar. La primera
  corrida publica lo que encuentre en el barrido lento y en `promos/sitemap-ai.xml`, y el corpus se
  completa en las corridas siguientes. Para cargar todo de una vez en local hay una opción explícita
  de corrida larga (FR-009).

## Requirements *(mandatory)*

### Functional Requirements

**Fuente y forma de acceso**

- **FR-001**: La ingesta NO DEBE pedir ninguna URL cuya ruta contenga `/api/` en `modo.com.ar`, ni
  siquiera como respaldo cuando una página falla. Es una regla propia, más estricta que `robots.txt`
  (que solo prohíbe las rutas que empiezan con `/api/`), y la controla el cliente antes de cada pedido.
- **FR-002**: Al empezar cada corrida, la ingesta DEBE leer `https://www.modo.com.ar/robots.txt` y
  evaluarlo según RFC 9309: grupo del agente `VueltoBot` si existe, si no el de `*`; gana la regla
  más específica; `Allow` gana en caso de empate. Un 4xx al leerlo cuenta como "todo permitido"
  (RFC 9309 §2.3.1.3). Un 5xx o un error de red cuenta como "todo prohibido": la corrida falla sin
  escribir. Ninguna URL prohibida se pide.
- **FR-003**: Cada pedido DEBE llevar el agente
  `VueltoBot/<versión> (+https://github.com/Seminario-UADE/vuelto)`.
- **FR-004**: Se mantienen el ritmo y los reintentos actuales: al menos 1 s entre pedidos, tiempo
  máximo por pedido, reintento de 5xx y cortes de red, `Retry-After` en los 429 con tope de espera.
  Una redirección se sigue solo si queda dentro de `www.modo.com.ar/promos/` y está permitida. Un
  403 no se reintenta con otro agente ni desde otra IP.

**Descubrimiento**

- **FR-005**: La ingesta DEBE guardar entre corridas un **registro de páginas de promo**: slug,
  primera vez visto en el sitemap, última vez visto, última lectura y su resultado (vigente, por
  empezar, terminada, inexistente, no es una promo, no se pudo leer, vista sin leer).
- **FR-006**: El registro de FR-005 DEBE vivir en una tabla nueva de Supabase, creada en una
  migración con su RLS (solo `service_role`), según la constitución §IV y ADR-013. La migración la
  aplica una persona después de mergear.
- **FR-007**: Las páginas que pide una corrida DEBEN ser, sin repetir: (a) los slugs de las filas
  activas de la base; (b) los slugs del registro con resultado vigente, por empezar, no se pudo leer
  o inexistente una sola vez; (c) las URLs de promo del sitemap que no están en el registro; (d) las
  de `promos/sitemap-ai.xml`; (e) el lote del barrido lento.
- **FR-008**: **Barrido lento**: cada corrida suma hasta **200** páginas con resultado "vista sin
  leer" o "terminada", empezando por las que no se pidieron nunca y siguiendo por las de lectura más
  vieja, en el orden en que aparecen en el sitemap. Así, el catálogo completo se recorre en unos
  160 días y una promo terminada que MODO prorroga, o que se perdió por un error pasajero, vuelve a
  aparecer.
- **FR-009**: El tamaño del lote del barrido lento DEBE poder cambiarse con una opción de la línea de
  comandos (por ejemplo, para cargar todo en una base local), sin cambiar la pausa mínima.
- **FR-010**: En modo prueba, el registro de páginas NO se escribe.

**Mapeo** (determinístico, sin modelo de lenguaje: constitución §III, ADR-004)

- **FR-011**: Los datos estructurados de la página se mapean con una **tabla de equivalencias**
  explícita contra los campos que hoy lee el mapeo de la API (estado, fechas, días, canal, redes,
  monto mínimo, tope y su período, tipo de beneficio). El plan DEBE incluir esa tabla campo por campo,
  con los valores posibles de cada uno y qué hacer con un valor desconocido. Las reglas de descarte de
  hoy (tope diario o por toda la promo, tope por período más tope por compra, pago de transporte,
  nivel de cliente, más de tres categorías) se mantienen.
- **FR-012**: El banco DEBE salir así:
  - **Promo organizada por MODO** (la letra chica dice que la organiza Play Digital S.A.): los bancos
    son los de la lista de entidades participantes, el único pasaje de la letra chica que se lee para
    esto. El plan define el patrón que delimita ese pasaje.
  - **Promo organizada por un banco**: el banco es el que coincide a la vez con una etiqueta de
    búsqueda y con el pasaje de la letra chica que nombra al organizador o los medios de pago. Si no
    hay exactamente un banco que cumpla las dos cosas, se descarta.
  - Cada nombre se compara con el catálogo de bancos de Vuelto y su tabla de alias como **palabras
    completas, normalizadas** (minúsculas, sin acentos), nunca como parte de una palabra.
  - Si un nombre del pasaje de participantes no resuelve o es ambiguo, se descarta la promo entera
    con `banco_no_determinado`. Las partes de una promo se publican todas o ninguna, salvo el caso
    de FR-016.
- **FR-013**: El **catálogo de bancos** deja de actualizarse solo: el endpoint de bancos de la API
  está prohibido por FR-001. La tabla `bancos` queda como está. Un banco nuevo, o un alias nuevo, lo
  agrega una persona con un cambio revisado en el repo (migración o tabla de alias). Esto no
  contradice ADR-011: lo que nunca se carga a mano son las promos, no el catálogo. Cada nombre no
  resuelto aparece en el resumen de la corrida, para saber qué falta agregar.
- **FR-014**: La categoría DEBE salir de una tabla fija y revisada con dos listas: etiquetas de
  categoría (etiqueta → categoría de Vuelto) y etiquetas conocidas que no son de categoría (días,
  porcentajes, canales, bancos, comercios, "reintegro"). Una etiqueta que no está en ninguna de las
  dos descarta la promo con un motivo nuevo, `categoria_no_determinada`, y aparece en el resumen.
  Una promo sin ninguna etiqueta de categoría se descarta con el mismo motivo.
- **FR-015**: El porcentaje DEBE salir del texto de la tarjeta con la forma "N% de reintegro", o
  "N% [de reintegro] y [hasta] M cuotas [sin interés]" (las cuotas no se modelan; decisión del
  2026-11-28 con el relevamiento: 160 de 1.072 tarjetas vigentes tienen esa forma). Si las
  etiquetas traen un número, tiene que coincidir. Si hay más de un porcentaje distinto, "hasta", o
  ninguno, se descarta con `no_es_reintegro` o `otro`, según el caso.
- **FR-016**: **Tope por banco.** Una promo tiene tope distinto por banco cuando `refund_caps.offer_caps`
  trae topes por banco, o cuando la letra chica asigna montos distintos a bancos distintos. En ese
  caso, el tope de cada banco sale de la letra chica con reglas fijas (el nombre del banco seguido de
  su monto y período, o una tabla banco-monto) o de `offer_caps` (en el relevamiento del 2026-11-28
  vino vacío en todas las páginas: hasta conocer su forma, uno no vacío da `formato_desconocido`). La parte de un banco sin
  exactamente un tope con monto y período representables se descarta con `tope_no_representable`, y
  las demás se publican. Las partes de un mismo banco en varias categorías comparten un grupo de tope
  propio de ese banco (`modo:<slug>:<banco>`). Si el porcentaje también cambia por banco, se descarta
  la promo entera.
- **FR-017**: `comercio` DEBE salir del primer renglón del texto de la tarjeta (`card.content.row[0]`)
  y `titulo` del nombre de la promo (`promotion.name`). El control de cadenas grandes se arma con
  `comercio`, normalizado, contra la lista de `CADENAS_VIGILADAS` de hoy.
- **FR-018**: El `fuente_id` de cada fila DEBE seguir la regla de hoy: el slug, más `#b-<banco>` si
  hay más de un banco y `.c-<categoría>` si hay más de una categoría. Antes de escribir, si para un
  slug el conjunto de `fuente_id` nuevo difiere del de la base, y alguna de las filas que se darían
  de baja tiene compras en el período en curso, la promo entera no se escribe (cuenta como "no se pudo
  leer") y aparece en el resumen.
- **FR-019**: Jurisdicción y acumulabilidad quedan en `null`, como hoy (las lee #51 cuando exista).
- **FR-020**: Cada campo publicado DEBE conservar su fragmento de origen (constitución §III), recortado
  al mínimo que lo justifica y nunca más de 200 caracteres: la tabla `promociones` la puede leer
  `anon`, y Vuelto no republica la letra chica de MODO (auditoría, hallazgo 3).

**Trazabilidad y resguardos**

- **FR-021**: La captura cruda de cada página DEBE ser solo lo que se usa para mapear: los datos
  estructurados de la promo, el texto de la tarjeta, las etiquetas y la letra chica en texto plano,
  como JSON canónico. No se guarda el HTML entero, que cambia en cada pedido. Se escribe solo si
  cambió, como hoy, y cada fila apunta a su captura.
- **FR-022**: Se mantienen los resguardos de ADR-011: no dar de baja lo que no se pudo leer; no
  escribir si se publicaría menos de la mitad de las filas activas; reintentar los errores pasajeros.
  La baja por inexistencia pide dos corridas seguidas (US4-4).
- **FR-023**: El registro de cada corrida DEBE informar: pedidos por superficie (robots, sitemaps,
  páginas) y reintentos, páginas nuevas descubiertas, revisadas, del barrido lento, filas publicadas,
  dadas de baja y descartadas por motivo, nombres de banco y etiquetas sin resolver, avisos de
  contradicción, y el control de cadenas grandes.

**Cambio de fuente**

- **FR-024**: **Modo comparación.** Antes de apagar la API, el equipo DEBE poder correr la ingesta
  nueva sin escribir y obtener un reporte contra las filas activas de la base, sin pedirle nada a la
  API. La unidad es la fila (`fuente_id`). Una fila está "reproducida" si existe con el mismo
  `fuente_id` y los mismos valores en: `banco_id`, `categoria_id`, `comercio` (normalizado),
  `porcentaje`, `debito_redes`, `credito_redes` (como conjuntos), `vigencia_desde`, `vigencia_hasta`,
  `dias` (como conjunto), `tope_monto`, `tope_periodo`, `tope_alcance`, `monto_minimo` y `canal`. No
  se comparan `titulo`, `fragmentos_fuente`, `captura_cruda_id` ni `grupo_tope_id`.
- **FR-025**: El cambio en producción ocurre solo si el reporte muestra (a) al menos el **90 %** de
  las filas activas reproducidas y (b) cada cadena de `CADENAS_VIGILADAS` que tiene al menos una fila
  activa en la base, con al menos una fila reproducida en el corpus nuevo. Una diferencia cuenta en
  contra aunque el valor nuevo parezca más correcto: el reporte la muestra para leerla, y el umbral
  no se negocia por promo. Si no se cumple, la ingesta sigue con la API y se documenta por qué.
- **FR-026**: Una vez hecho el cambio, se borran el cliente de la API, el listado por secciones y sus
  pruebas. No queda como respaldo (FR-001).

**Documentación**

- **FR-027**: Con el cambio se actualizan, en el mismo PR:
  - la constitución, con una enmienda menor (PATCH) en "Alcance": la fuente es MODO, a través de sus
    páginas públicas. Requiere la aprobación del PO en el PR;
  - ADR-011, con una actualización (o un ADR nuevo que lo supere) que cambie la fuente, el catálogo
    de bancos fijo (FR-013) y el tope por banco (FR-016);
  - ADR-014, con una nota: la página trae estructurado casi todo, pero bancos y categoría salen de la
    prosa con reglas fijas;
  - `docs/product/fuentes-promos.md`, RNF-13 en `docs/product/requisitos.md`, `CLAUDE.md` y la
    auditoría, con el riesgo que queda por la cláusula 1.5.1.

### Key Entities

- **Página de promo**: lo que MODO sirve en `/promos/<slug>`. De ella se extrae la captura cruda
  (FR-021).
- **Registro de páginas de promo**: una fila por slug descubierto. Guarda las fechas y el resultado
  de la última lectura, y decide si el slug se pide en la revisión diaria, en el barrido lento o
  nunca más. Es una tabla nueva, privada.
- **Tabla de etiquetas**: etiquetas de categoría y etiquetas conocidas que no son de categoría.
- **Catálogo de bancos y alias**: el que ya existe en Vuelto. Desde esta spec cambia solo con un
  cambio revisado en el repo.
- **Reporte de comparación**: por fila, reproducida, distinta (y en qué campos), ausente (y por qué)
  o nueva; más el porcentaje de reproducidas y el control de cadenas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En una corrida completa, el 0 % de los pedidos va a rutas de API de MODO y el 100 %
  está permitido por su `robots.txt`.
- **SC-002**: El reporte de comparación muestra al menos el 90 % de las filas activas reproducidas
  (FR-024, FR-025).
- **SC-003**: Cada cadena de `CADENAS_VIGILADAS` (Carrefour, Coto, Jumbo, Disco, Vea, Día, ChangoMás,
  La Anónima) con una fila activa en la base antes del cambio tiene al menos una fila publicada
  después.
- **SC-004**: Ninguna fila publicada tiene un banco, una categoría, un porcentaje o un tope que no
  figure en su página. Se verifica con una muestra de 60 filas al azar, estratificada por motivo de
  partición (un banco, varios bancos, varias categorías, tope por banco), comparadas a mano con la
  página. Cero errores admitidos.
- **SC-005**: Una corrida diaria normal, ya pasada la primera, pide como máximo: las páginas de FR-007
  (a) a (d) más 200 del barrido lento más tres pedidos fijos (`robots.txt` y dos sitemaps), sin
  contar reintentos, que se informan aparte. Termina dentro de los 90 minutos del job actual.
- **SC-006**: Una promo nueva que aparece en el sitemap se publica, si es representable, en la
  primera corrida posterior. Se mide en las corridas de comparación: si el sitemap tarda más de un
  día en incluir promos nuevas, se registra la demora medida en el ADR.
- **SC-007**: En las cuatro semanas siguientes al cambio, la cantidad de filas activas no baja más
  de un 15 % respecto de la semana anterior al cambio, salvo que MODO tenga menos promos vigentes.

## Assumptions

- La página de cada promo seguirá trayendo sus datos estructurados embebidos en el HTML que sirve el
  servidor. Si deja de hacerlo, aplican los resguardos de User Story 4 y hay que rehacer el mapeo.
- El `sitemap.xml` de la raíz incluye las promos nuevas en uno o dos días. No se pudo verificar en el
  relevamiento: se mide con SC-006.
- Leer `sitemap.xml` (unos 8 MB) una vez por día es un uso normal: MODO lo declara en su
  `robots.txt` para los buscadores.
- La tabla `bancos` tiene hoy los ids de todos los bancos que usan las promos activas, porque la llenó
  la ingesta desde la API.
- La letra chica con Gemini (#51) sigue fuera del MVP (ADR-014). Esta spec no la adelanta: lo que sale
  de la prosa sale con reglas fijas.
- Esta spec no cambia el esquema que lee la app, ni la app, ni el motor. Sí agrega una tabla privada
  (FR-006).
