# Crítica adversarial: spec 017, ingesta de MODO desde sus páginas públicas

Revisión del 2026-11-27 de `spec.md` (Draft) contra `.specify/memory/constitution.md` (v3.0.2),
`docs/decisions/011-corpus-siempre-automatico.md`, `docs/decisions/014-letra-chica-como-mejora.md`,
`docs/product/auditoria-legal-ingesta.md`, `specs/011-corpus-promociones-seed/contracts/corpus.md` y
el código vigente de la ingesta (`ingesta/src/corpus/{mapear,ingestar,publicar,ids,crudo,bancos,bancos-alias,filas}.ts`),
más las migraciones `20261101000006_promociones.sql`, `20261101000007_compras.sql` y
`20261110000001_catalogos_lectura_anon.sql`.

No se discuten dos decisiones ya tomadas: (1) el tope distinto por banco se lee de la letra chica con
reglas fijas y la parte que no se puede leer se descarta; (2) el cambio en producción solo ocurre con
90 % o más de cobertura contra la base y con todas las cadenas grandes. Sí se señalan sus bordes.

Severidades: **Bloqueante** (no se puede planificar ni implementar sin decidirlo), **Importante**
(se puede implementar, pero publica datos incorrectos o rompe un resguardo), **Menor** (criterio
débil o caso de borde acotado).

---

## Bloqueantes

### B1. No se define la identidad de la promo (`fuente_id`), y de esa identidad depende el tope ya consumido

- **Sección**: FR-008 a FR-012, FR-015, FR-017, US2-3, Key Entities (no hay entidad para la clave).
- **Cita**: US2-3: "se guarda una vez por banco y las partes comparten un solo tope, igual que hoy
  (ADR-011)"; FR-015: "no escribir si se publicaría menos de la mitad de las promos activas".
- **Problema**: hoy `fuente_id` es `slug` o `slug#b-<8 hex del id de banco de MODO>.c-<id de categoría>`
  (`mapear.ts:354-358`). Lleva sufijo de banco si **la API listaba más de un banco** (`bancos.length > 1`)
  y de categoría si **la oferta tenía más de una categoría, publicable o no** (`categorias.length > 1`).
  Con la fuente nueva esas dos listas salen de otro lado (bancos de la prosa, categorías de las
  etiquetas), así que el sufijo puede cambiar aunque la promo sea la misma. Dos casos concretos:
  - La API listaba 2 bancos y la prosa resuelve 1: `slug#b-xxxx` pasa a ser `slug`.
  - La oferta tenía la categoría 3 y una no publicable, y las etiquetas solo dan la 3: `slug#…c-3`
    pasa a ser `slug`.

  El id de la fila es `uuidV5("modo:" + fuente_id)` (`ids.ts:28-31`), y `compras.promocion_id`
  referencia ese id (`20261101000007_compras.sql:13`). Si cambia el `fuente_id`, la promo vieja se da
  de baja y entra una nueva con otro id. Las compras del período quedan atadas a la vieja, así que el
  tope consumido de la nueva arranca en cero y el restante sale inflado. Eso viola la constitución §V.

  El resguardo de la mitad no lo frena: compara **cantidades** (`deseadas.size * 2 < activas.length`,
  `publicar.ts:125`), no **identidades**. Una primera corrida con el mismo número de filas pero con
  todos los ids cambiados pasa el resguardo, da de baja todo y lo vuelve a insertar.

  Tampoco se puede calcular el 90 % de FR-018 sin saber contra qué clave se empareja "promo por promo".
- **Propuesta**: agregar un FR de identidad que diga:
  1. El `fuente_id` conserva el formato del contrato de `specs/011.../contracts/corpus.md`.
  2. El sufijo de banco usa los 8 primeros caracteres de `bancos.id` (que hoy son los ids de MODO).
  3. La regla que decide si lleva sufijo queda fijada por escrito. Si la regla nueva no reproduce la
     de hoy, la diferencia tiene que ser explícita.

  En FR-017, el reporte tiene que mostrar como categoría aparte "misma promo, otro `fuente_id`". En
  FR-018 se agrega como condición del cambio que **ninguna** promo con compras en el período en curso
  cambie de `fuente_id`, o bien que haya una migración de datos que reapunte `compras.promocion_id`.
  Para la primera corrida conviene un resguardo de identidad: no escribir si
  |deseadas ∩ activas| / |activas| < 90 %, el mismo umbral que ya decidió el usuario.

### B2. El estado de descubrimiento ("URL vista") no tiene dónde vivir, y FR-005 contradice a FR-007

- **Sección**: FR-005, FR-006, FR-007, US3-4, Key Entities ("URL vista"), Assumptions.
- **Citas**:
  - FR-005: "(a) las conocidas que no terminaron según su última lectura (vigentes, por empezar o
    **sin leer todavía**)".
  - FR-007: "El resto de las URLs del sitemap de ese día cuentan como **vistas**".
  - US3-4: "toma como **conocidas** las promos de la base y del sitemap de ese día".
  - Assumptions: "Esta spec no cambia el esquema que lee la app".
- **Problema**: cuatro huecos encadenados.
  1. **Contradicción interna.** FR-007 marca unas 32.000 URLs como vistas sin leerlas. Si "vista"
     cuenta como "conocida sin leer todavía", FR-005(a) las vuelve candidatas y cada corrida pide
     32.000 páginas. US3-4 dice "conocidas" justo donde FR-007 dice "vistas". La entidad "URL vista"
     enumera los estados vigente, por empezar, terminada, inexistente y no se pudo leer, pero no tiene
     el estado "vista y nunca pedida".
  2. **Dónde se guarda.** No se dice dónde se guarda. Si es una tabla de Supabase, hace falta una
     migración con RLS en la misma migración (constitución §IV), aplicada a mano antes de la primera
     corrida (ADR-013), y la spec no la menciona. Si es caché o artefacto de GitHub Actions, se pierde
     sola a los 7 días sin uso.
  3. **Base vacía.** Después de `supabase db reset`, la base local no tiene promos y se carga
     corriendo la ingesta (ADR-011, §Consequences). Con el estado vacío hay dos lecturas posibles.
     Lectura A: es "primera corrida" (FR-007), con 0 promos activas, así que solo entran las URLs cuyo
     slug indica el mes y el corpus local queda casi vacío. Lectura B: todas las URLs son "nunca
     vistas" (FR-005(b)), lo que da 32.000 × 1,2 s ≈ 10,7 h, muy por encima de los 90 min del job
     (`ingesta.yml:36`), y una carga sobre MODO que contradice el espíritu de toda la spec.
  4. **Modo prueba.** El modo prueba ("no escribe") ¿actualiza las URLs vistas? Si no lo hace, dos
     pruebas seguidas no reproducen una corrida real. Si lo hace, ya escribe.
- **Propuesta**:
  - Definir el almacén: por ejemplo, una tabla `urls_modo` solo para `service_role`, con RLS en la
    misma migración, dentro del alcance de la spec y con la casilla de ADR-013.
  - Agregar el estado `sin_pedir`, y que FR-005(a) excluya explícitamente `sin_pedir`.
  - Definir "primera corrida" por una condición observable (por ejemplo, la tabla está vacía y hay
    20 o más promos activas, en línea con `MINIMO_PARA_RESGUARDO`), y qué pasa con la tabla vacía y
    la base vacía. En ese caso, FR-007 con un tope de pedidos que entre en el job.
  - Aclarar que el modo prueba no escribe en el almacén.

### B3. `comercio` (y `titulo`) no tienen fuente en la página, y son la clave de cruce con la compra

- **Sección**: FR-008 (lista de campos), US2 ("con los mismos bancos, porcentaje, días, redes y tope"),
  FR-016 ("el control de las cadenas grandes que existe hoy").
- **Cita**: FR-008: "Los datos que la página trae estructurados (estado, fechas, días, canal, redes,
  monto mínimo, tope único, tipo de beneficio) se mapean con las mismas reglas".
- **Problema**: hoy `comercio` sale de la tarjeta del **listado de la API**
  (`comercioDeLaTarjeta(crudo.tarjeta)`, `crudo.ts:42`, `mapear.ts:330`), que deja de existir. La spec
  no nombra el comercio en ningún FR, US ni SC. Un `comercio` en `null` el motor lo lee como "aplica a
  toda la categoría": la promo de Coto se recomendaría en cualquier supermercado.

  El control de cadenas grandes de FR-016 y SC-003 también se arma hoy con el listado
  (`listado.cadenas`, `ingestar.ts:196`). Con la fuente nueva no se sabe de qué dato sale.

  `titulo` hoy es `detalle.name`. Si la página lo trae distinto, toda fila da "distinta" en la
  comparación (B4).
- **Propuesta**: un FR que diga de qué campo del payload sale `comercio` (por ejemplo, `card.content.row[0]`,
  que `crudo.ts` ya lee para las tarjetas del listado anterior) y `titulo`. Agregar que una promo sin
  comercio legible se descarta con motivo propio, nunca con `comercio = null`, salvo que la página diga
  "comercios adheridos". FR-016 tiene que decir con qué se identifica la cadena.

### B4. El 90 % de FR-018 no tiene definición operable: qué es "mismos valores", qué se cuenta y cuándo

- **Sección**: FR-017, FR-018, SC-002, US2-1.
- **Cita**: FR-018: "al menos el **90 %** de las promos vigentes de la base se reproducen con los mismos
  valores y que todas las cadenas grandes de SC-003 con promo vigente quedan cubiertas".
- **Problema**: el umbral está decidido, pero hay cinco lecturas abiertas que cambian el resultado.
  1. **Qué campos se comparan.** Si se reusa `comparable()` (`filas.ts:85-99`), entran `titulo`,
     `comercio` y `fragmentos_fuente`. Con FR-013, cada fila nueva trae fragmentos que la base no
     tiene (hoy casi siempre `{}`), así que el resultado es **0 %** iguales. Si se excluyen, hay que
     decir cuáles.
  2. **Qué se cuenta.** ¿Promo (slug) o fila (`fuente_id`, una por banco y categoría)? Una promo de
     10 bancos pesa 10 veces más en la segunda lectura.
  3. **Qué es "vigentes en la base".** ¿`dada_de_baja_en is null`, o vigencia que contiene hoy? ¿Entran
     las que están por empezar?
  4. **Correcciones que cuentan en contra.** Coto: según el relevamiento, la API deja "vacío el tope
     estructurado", así que en la base hoy tiene `tope_monto null`, que el motor convierte en
     `sin_tope`. La fuente nueva le pone tope por banco, y la fila sale "distinta". Una corrección
     cuenta en contra del umbral.
  5. **Qué es "cubiertas".** "Cadenas grandes ... cubiertas": ¿al menos una promo publicada (SC-003) o
     reproducida con los mismos valores?

  Además se mide un solo día: una promo que vence entre la foto de la base y la corrida aparece como
  "descartada".
- **Propuesta**: en FR-017, definir la unidad (fila por `fuente_id`, en línea con B1), el conjunto
  ("activas con `vigencia_hasta >= hoy`") y la lista cerrada de campos comparados: banco, categoría,
  comercio, porcentaje, redes, vigencia, días, canal, monto mínimo y tope (monto, período, alcance).
  Quedan afuera `titulo`, `fragmentos_fuente` y `captura_cruda_id`. Agregar una categoría "distinta
  por corrección documentada" que se revisa aparte y que no cuenta para el 90 %, con una lista
  cerrada de casos (tope por banco). En FR-018, "cubierta" = al menos una fila igual por cadena.

### B5. La constitución dice "a través de su API pública" y FR-020 no la enmienda (ni a ADR-014)

- **Sección**: FR-020; constitución, §Stack y restricciones; ADR-014, §Context y §Decision.
- **Citas**:
  - Constitución: "Hay una sola fuente de ingesta, MODO, **a través de su API pública**".
  - ADR-014: "la ingesta toma las promociones de una API pública que ya trae casi todo estructurado" y
    "Si en el futuro se suma una fuente **sin API** [...] ahí sí haría falta extraer todos los datos
    del texto, y Gemini (ADR-012) es el candidato".
  - FR-020: "Se actualizan ADR-011 (o un ADR nuevo ...), `docs/product/fuentes-promos.md`, RNF-13 [...]
    y el `CLAUDE.md`".
- **Problema**: el chequeo de constitución de `/speckit-plan` DEBE pasar (§Gobierno), y la spec
  contradice el texto literal. ADR-014 se apoya en una premisa que esta spec elimina: banco y
  categoría dejan de venir estructurados y pasan a salir de la prosa con reglas fijas. Justo ese
  escenario ADR-014 se lo asignaba a Gemini. No es incompatible, pero queda sin decidir por escrito.
- **Propuesta**: sumar a FR-020 una enmienda PATCH de la constitución ("a través de sus páginas
  públicas"), con aprobación del PO, y una nota en ADR-014 que diga que extraer banco, tope por banco
  y categoría con reglas fijas no reabre la decisión de Gemini, y por qué.

---

## Importantes

### I1. Bancos sacados de la prosa: "sin coincidencias parciales" no es aplicable a un texto libre, y hay una contradicción con los casos de borde

- **Sección**: FR-009, Edge Cases, US2-4, US2-5.
- **Citas**:
  - FR-009: "sin coincidencias parciales. Si no queda **al menos un banco** determinado sin ambigüedad,
    la promo se descarta".
  - Edge Cases: "Una promo nombra en la letra chica un banco que no está en el catálogo de Vuelto [...]:
    **se descarta** con `banco_no_determinado`".
  - Edge Cases: "La letra chica nombra bancos solo para excluirlos ("No participan Banco X y Banco Y"):
    esos bancos no cuentan como participantes".
- **Problema**:
  - **Dos reglas para el mismo caso.** Una promo de 8 bancos con un nombre desconocido: según FR-009
    se publica con 7, según el caso de borde se descarta entera.
  - **"Coincidencia parcial" no está definida sobre prosa.** Buscar "Banco Galicia" dentro de un
    párrafo ya es una coincidencia parcial del párrafo. No se fija cómo se segmenta: por listas
    separadas por coma o "y", por límites de palabra, por oración.
  - **Menciones que no son participación.** La letra chica nombra bancos por otros motivos (quién paga
    el reintegro, la razón social "Banco de Galicia y Buenos Aires S.A.U.", "Banco Central de la
    República Argentina" en el texto legal de rutina, como ya observó ADR-014). Detectar la exclusión
    "No participan" pide una regla fija que la spec no escribe.
  - **Todas o ninguna.** Publicar una parte y descartar otra choca con el invariante actual
    "Las partes de una promo se publican todas o ninguna" (`ingestar.ts:127`), y la spec no lo enmienda.
- **Propuesta**: elegir una sola regla para "banco desconocido en la lista": recomiendo descartar la
  promo entera, porque un nombre no reconocido indica que la segmentación falló. Escribir la gramática
  fija:
  - de qué secciones se leen bancos (por ejemplo, la oración que sigue a "participan" o "abonando con");
  - qué frases los excluyen;
  - que la razón social y el BCRA no cuentan.

  Fixtures con menciones de rutina. Enmendar explícitamente el "todas o ninguna" para el caso de
  FR-012.

### I2. El catálogo de bancos queda congelado: hoy se refresca con la API

- **Sección**: Assumptions ("El catálogo de bancos de Vuelto (`bancos`) ya tiene los ids que usan las
  promos de hoy"), Key Entities ("Catálogo de bancos y alias").
- **Problema**: `publicar.ts:142-146` actualiza `bancos` todos los días con `GET /promos/api/rewards/banks`,
  que FR-001 prohíbe. Sin esa lectura:
  - un banco nuevo en MODO no entra nunca, y sus promos se descartan en silencio como
    `banco_no_determinado`;
  - darlo de alta a mano exige un `uuid` que ya no se puede obtener de MODO (hoy `bancos.id` es el id
    de MODO, y el sufijo de `fuente_id` depende de él);
  - la tabla de alias hoy mapea rótulos cortos del listado ("BNA", "Banco Macro"). La prosa usa
    nombres legales, y la tabla va a tener que crecer mucho, con revisión humana, sin que la spec diga
    quién la mantiene ni qué pasa cuando aparece un nombre nuevo.
- **Propuesta**:
  - Decir que el catálogo pasa a ser estático y quién lo mantiene.
  - Para bancos nuevos: un id propio (uuid v5 del nombre normalizado) o descarte con aviso.
  - Que FR-016 informe "nombres de banco no resueltos" agrupados, para que la tabla de alias no se
    desactualice en silencio.

### I3. Desaparece el descarte por nivel de cliente

- **Sección**: FR-008 a FR-011 (no lo mencionan); Edge Cases.
- **Problema**: hoy `nivel_de_cliente` se detecta en el nombre, en el rótulo del banco del listado y en
  `short_description` (`mapear.ts:294-299`). La spec no lo nombra, y dos de esas tres entradas dejan
  de existir. Peor: con bancos sacados de la prosa, "Banco Macro **Selecta**" puede resolver a Macro
  y publicarse como promo general de Macro, que es justo lo que `bancos-alias.ts` excluye a propósito.
  Se recomienda una promo a quien no la puede usar.
- **Propuesta**: un FR que mantenga el descarte `nivel_de_cliente`, que diga sobre qué textos de la
  página corre (título, tarjeta, letra chica, etiquetas) y que agregue un caso de prueba con "Macro
  Selecta" en la letra chica.

### I4. Tope por banco: el alcance queda a medias y contradice ADR-011 sin enmendarlo

- **Sección**: FR-012, US2-3, US2-5, Contexto relevado, FR-020.
- **Citas**:
  - FR-012: "Las partes de una misma promo con topes distintos por banco no comparten tope entre sí:
    cada banco tiene el suyo".
  - ADR-011: "es una sola oferta con un tope por usuario, y sumarlo por banco prometería de más".
  - Contexto: "una promo como la de Coto marca que el monto difiere por banco".
- **Problema**:
  1. **Contradicción con ADR-011.** ADR-011 dice que las partes comparten tope. FR-020 solo pide
     actualizar ADR-011 "en la parte de la fuente", no en la del tope.
  2. **Mismo banco en varias categorías.** No se dice si esas partes comparten tope entre sí (deberían)
     ni con qué `grupoTopeId`. El código de hoy les pondría a todas `modo:<slug>` y mezclaría bancos.
  3. **Qué marca "difiere por banco".** No se define la señal del payload: ¿`cap_type`? ¿`refund_caps`
     con más de un elemento? Tampoco qué gana si `refund_caps` y `trigger_params.cap_*` dicen cosas
     distintas.
  4. **Un banco con dos menciones.** No se dice qué pasa si un banco aparece en la lista de
     participantes y no en la tabla de topes (¿se descarta o hereda un tope general?).
  5. **Porcentaje que también cambia por banco.** La spec trata solo el tope por banco, pero la
     tarjeta trae un solo porcentaje. Si la letra chica da porcentajes distintos por banco, ningún
     FR lo cubre.
- **Propuesta**:
  - Enmendar ADR-011 en el punto del tope compartido, con la cita de la letra chica de Coto como
    evidencia de que el tope es por banco y por usuario.
  - Fijar `grupoTopeId = modo:<slug>#b-<8 hex>` para las partes de un mismo banco con más de una
    categoría, y alcance `null` si queda una sola.
  - Definir la señal estructurada que activa FR-012, y qué pasa con el porcentaje por banco (descartar
    como `porcentaje_no_determinado` si la letra chica da más de uno).

### I5. "Las mismas reglas que hoy" no es verificable: cambian los campos y sus valores

- **Sección**: FR-008.
- **Problema**: las reglas de hoy leen `real_status` (`RUNNING`/`NEXT_FOR_PRODUCT`),
  `offers[0].limits.period_cap.reset_by` (`month`/`week`/`day`/`promo`), `payment_methods.methods[].issuer`
  y `type = cashback`. La página trae `promotion.status` **y** `calculated_status` (¿cuál decide?),
  `trigger_params.cap_period`/`cap_type`/`cap_transaction`/`cap_amount_period`, `credit_list`/`debit_list`
  y `payment_flow`, con valores que la spec no relevó. "Mismas reglas" no da un caso pass/fail sin una
  tabla campo a campo. Por ejemplo: ¿`cap_period = "day"` existe y se descarta?
- **Propuesta**: agregar a la spec (o a un contrato) una tabla de equivalencias con: campo de la API,
  campo de la página, valores conocidos, valor en Vuelto y qué hacer con un valor desconocido
  (`formato_desconocido`, como hoy). Un caso de prueba por fila, con una página real guardada como
  fixture.

### I6. Categoría por etiquetas: una etiqueta desconocida esconde categorías y se saltea el descarte `transversal`

- **Sección**: FR-010, Edge Cases.
- **Citas**:
  - FR-010: "Una promo sin ninguna etiqueta reconocida se descarta".
  - Edge Cases: "hasta tres categorías se parte, más de tres se descarta como `transversal`".
- **Problema**:
  - **Etiqueta desconocida.** Una promo con `supermercado` y tres etiquetas no reconocidas se publica
    en supermercados, aunque vale en cuatro categorías. ADR-011 descarta las transversales porque no
    se pueden representar sin sobrestimar. Hoy la regla cuenta **todas** las categorías de la oferta,
    también las no publicables (`mapear.ts:289`).
  - **Sinónimos y etiquetas que no son categoría.** No se dice si dos etiquetas de la misma categoría
    (`super`, `supermercado`) cuentan una vez, ni qué se hace con las que no son categoría (`25%`,
    `coto`).
  - **Promo partida en varios slugs.** Si MODO publica la misma oferta en varios slugs, uno por
    categoría, cada slug tendría su propio `grupoTopeId` y se sumarían los topes. Hay que verificar si
    pasa.
- **Propuesta**: la tabla de etiquetas tiene tres destinos (categoría, "ignorar" o "no es categoría")
  y una etiqueta que no está en la tabla **descarta la promo** con motivo propio y aviso en el
  registro. La cuenta para `transversal` se hace sobre categorías distintas, después de mapear.
  Relevar en la corrida de comparación si hay slugs distintos con el mismo comercio, las mismas
  fechas y el mismo tope.

### I7. Porcentaje: no hay regla para varios porcentajes ni para "hasta"

- **Sección**: FR-011, Edge Cases.
- **Cita**: FR-011: "coincidir con el de las etiquetas cuando las dos fuentes lo traen".
- **Problema**: las etiquetas pueden traer más de un porcentaje (por red, por día, por banco).
  "Coincidir" con una lista es ambiguo: ¿alguno de la lista? ¿Exactamente uno? Una tarjeta que dice
  "hasta 25%" publicada como 25 % sobrestima. Tampoco se dice qué fila de `content.row[]` es "el texto
  del beneficio".
- **Propuesta**: exactamente un porcentaje en el texto del beneficio y exactamente uno, igual, en las
  etiquetas (o ninguno). "Hasta", "+" o dos valores se descartan con motivo. Fijar qué fila o patrón
  se lee.

### I8. Cómo se verifica FR-002: semántica de `robots.txt`, prohibiciones parciales y sitemap

- **Sección**: FR-002, US1-1, US1-4, SC-001, Edge Cases (sitemap).
- **Citas**:
  - FR-002: "NO DEBE pedir ninguna URL que ese archivo prohíba para su agente. Si el `robots.txt` no se
    puede leer, la corrida termina con error".
  - US1-4: "prohibir `/promos/` (o el sitemap) [...] no escribe nada y termina con error".
  - Edge Cases: "El sitemap no responde [...]: la corrida no descubre promos nuevas, revisa igual las
    conocidas".
- **Problema**:
  1. **Semántica sin fijar.** No se fija qué semántica se usa: RFC 9309 (grupo por user-agent,
     regla más larga, `Allow` gana en empate, comodines `*` y `$`), ni con qué token de producto se
     busca el grupo ("VueltoBot" frente a `*`). Dos implementaciones razonables dan resultados
     distintos con el mismo archivo.
  2. **"No se puede leer".** No distingue 4xx de 5xx. RFC 9309 dice que un 4xx permite todo y un 5xx
     prohíbe todo. La spec trata los dos como error, lo que es defendible, pero hay que decirlo para
     poder probarlo.
  3. **Redirecciones.** Una página que redirige a otra ruta (o a otro host) no pasa por el chequeo.
     Hay que decir si se siguen y si el destino se valida contra `robots.txt` y contra FR-001.
  4. **Prohibición parcial.** Si `robots.txt` prohíbe algunos slugs y no todo `/promos/`, esas promos
     no se pueden leer. ¿Quedan en `slugsSinDatos`, es decir publicadas y congeladas para siempre con
     datos viejos, o se dan de baja?
  5. **Contradicción con el sitemap.** Un sitemap prohibido hace fallar la corrida sin escribir
     (US1-4), y un sitemap caído la deja seguir (Edge Cases). En el primer caso las bajas tampoco se
     escriben nunca, y el corpus se congela.
- **Propuesta**: FR-002 cita RFC 9309, fija el token `VueltoBot` y define 4xx/5xx. Las redirecciones
  se siguen solo si el destino pasa el mismo chequeo. Una URL prohibida **da de baja** la promo, con
  motivo `prohibida_por_robots`, porque MODO pidió que no se lea y mantenerla publicada es usar datos
  que no se pueden refrescar. Con el sitemap prohibido, se revisan las conocidas igual que con el
  sitemap caído. Pruebas con fixtures de `robots.txt`: prohibición total, de un slug, `Allow` más
  largo que `Disallow`, grupo propio de VueltoBot y 404/503.

### I9. Capturas crudas de HTML: "solo si cambió" no funciona con páginas que cambian en cada pedido

- **Sección**: FR-014, Key Entities ("Página de promo [...] Es la nueva unidad de captura cruda").
- **Cita**: FR-014: "Cada corrida DEBE guardar lo que leyó de cada página en las capturas crudas (solo si
  cambió)".
- **Problema**: una página renderizada por Next.js suele traer ids de build, nonces y marcas de tiempo
  que cambian de un pedido a otro. Si "lo que leyó" es el HTML, cada promo genera una captura nueva
  por día, y cada una pesa mucho más que los ~6 KB de JSON que estimó ADR-011 (a medir). Unas 400
  promos por día pueden agotar los 500 MB del plan gratis en semanas, lo que choca con la
  constitución ("Costo $0").

  Además, la auditoría (hallazgo 3 y recomendación 6) pide guardar **menos** copia íntegra, y esta spec
  guarda más.
- **Propuesta**: "lo que leyó" = el payload estructurado extraído más el texto de la letra chica, en
  JSON canónico (`jsonCanonico`), no el HTML. Agregar una prueba de que dos pedidos de la misma página
  sin cambios dan la misma captura. Si se guarda la letra chica, sumar la retención de la
  recomendación 6 o dejar escrito por qué no.

### I10. FR-013 publica la letra chica de MODO a cualquiera con la anon key

- **Sección**: FR-013.
- **Cita**: FR-013: "Cada campo publicado DEBE conservar el fragmento de la página del que salió [...]
  incluido el pasaje de letra chica que nombra al banco".
- **Problema**: `fragmentos_fuente` es una columna de `promociones`, y `promociones` la puede leer `anon`
  (`20261110000001_catalogos_lectura_anon.sql:12,20`). Copiar ahí pasajes de la letra chica pone texto
  con autor de MODO a disposición pública por PostgREST. La auditoría (hallazgo 3) argumenta a favor de
  Vuelto justamente que "no copia textos [...] de MODO". Tampoco se define qué es el "fragmento" de un
  campo estructurado (¿la ruta JSON? ¿el valor?), así que "cada campo" no se puede verificar.
- **Propuesta**:
  - En `fragmentos_fuente`, solo la ruta del payload o un extracto corto (el nombre del banco y su
    tope, no el párrafo), con un largo máximo.
  - El texto completo queda en `capturas_crudas`, que es solo de `service_role`.
  - Definir el fragmento de un campo estructurado como la ruta del payload (por ejemplo,
    `trigger_params.cap_amount_period`).

### I11. La heurística por slug de la primera corrida pierde promos vigentes y no es verificable

- **Sección**: FR-007, US3-4.
- **Cita**: FR-007: "salvo las que se pueden identificar como del mes en curso o del siguiente por su slug".
- **Problema**:
  - **No hay criterio verificable.** No hay regla: ¿`nov26`, `noviembre26`, `-11-2026`? Sin un patrón
    no hay pass/fail.
  - **Se pierden promos para siempre.** Toda promo vigente que hoy no está activa en la base (la
    descartó el mapeo de la API, falló ese día o tiene un slug sin mes, como `petrelli-icbc`) queda
    "vista" y no se vuelve a pedir nunca. Coto con tope por banco es justo el tipo de promo que la
    fuente nueva podría publicar y la vieja no.
- **Propuesta**: fijar el patrón como expresión regular con su lista de meses y probarlo. En la primera
  corrida, también son candidatas las promos que la última corrida de la API **descartó** (están en
  su registro; o bien se usa la lista de slugs vigentes de esa última corrida, guardada como entrada
  de la migración). Medir en la corrida de comparación cuántas vigentes quedan sin pedir.

### I12. Una promo que "terminó" no se vuelve a mirar nunca, aunque MODO la prorrogue o reuse el slug

- **Sección**: US3-2, FR-005, FR-006.
- **Cita**: US3-2: "una promo conocida cuya fecha de fin ya pasó, [...] no vuelve a pedir su página".
- **Problema**: faltan tres casos de borde:
  - MODO extiende `stop_date` después de que pasó;
  - un slug genérico se reusa para la edición del mes siguiente (el sitemap no lo muestra como
    nuevo, porque la URL es la misma);
  - un estado "pausada" o un 404 pasajero que después vuelve.

  En los tres, la promo queda afuera para siempre. Hoy el listado de la API la volvía a traer.
- **Propuesta**: volver a pedir las terminadas o inexistentes durante una ventana corta (por ejemplo,
  7 días después del fin o del 404) y, después, solo si el sitemap cambia algo observable. Si no hay
  nada observable, aceptar el riesgo por escrito.

### I13. URLs del sitemap que no son promos, y fallas que se repiten todos los días

- **Sección**: FR-005(b), US4-1, FR-016.
- **Problema**: el sitemap de la raíz tiene todo el sitio. No se define qué es "URL de promo": ¿solo
  `/promos/<un segmento>`? ¿Excluye `/promos/hub`, `/promos/search`, `/promos/mapa` y las landings de
  bancos o comercios? Hoy un `formato_desconocido` hace salir con código 1 (`ingestar.ts:152-153`). Una
  página que no es promo, o una promo con una forma rara, deja la corrida en rojo todos los días y
  GitHub manda un mail diario hasta que alguien la mire. Tampoco se dice cuántas veces se reintenta una
  URL nueva que no se pudo leer.
- **Propuesta**: definir el patrón de URL de promo y una lista de exclusiones. Una URL **nueva** sin
  payload reconocible se marca `no_es_promo` y no se reintenta. Solo las promos **conocidas** con
  formato desconocido hacen fallar la corrida.

---

## Menores

### M1. SC-006 se ajusta solo, y no coincide con US3

- **Cita**: Assumptions: "Se mide en la corrida de comparación y, si no se cumple, SC-006 se ajusta".
  US3: "a más tardar en la corrida del día siguiente"; SC-006: "en la primera corrida posterior".
- **Problema**: un criterio que se reescribe si falla no da pass/fail. Además, las dos formulaciones
  no dicen lo mismo.
- **Propuesta**: fijar SC-006 como "en la primera corrida posterior a su aparición en el sitemap", y
  medir aparte la demora de MODO en sumarla al sitemap, sin que cuente para el SC.

### M2. SC-004 con 30 promos tiene poco poder

- **Cita**: SC-004: "Se verifica con una muestra de 30 promos al azar, comparadas a mano con la página".
- **Problema**: con un 5 % de filas con banco equivocado, la muestra no encuentra ninguna el 21 % de
  las veces (0,95³⁰). Con un 2 %, el 55 %. Tampoco se dice si la unidad es la promo o la fila.
- **Propuesta**: estratificar la muestra con 10 promos multibanco, 5 con tope por banco y 15 al azar,
  sobre filas. O complementar con una prueba automática sobre las fixtures de I1.

### M3. 404, 410, redirecciones y "soft 404"

- **Cita**: US4-3: "la promo se trata como inexistente, igual que hoy con el detalle de la API".
- **Problema**: no se dice qué pasa con un 301/302 a `/promos` ni con un 200 que muestra "promo no
  encontrada". En el primer caso la promo se puede dar de baja por error. En el segundo queda como
  `formato_desconocido` para siempre.
- **Propuesta**: sumar los dos casos a US4 con su resultado.

### M4. Jurisdicción y acumulabilidad sin mención explícita

- **Problema**: la spec ahora lee la letra chica, pero no dice que `jurisdiccion` y `acumulable` siguen
  en `null` (ADR-014). Quien implemente puede "aprovechar" las reglas fijas de FR-009 para llenarlos, y
  eso sí reabre ADR-014. El riesgo aceptado de ADR-011 ("lo que la API declara pero la letra chica
  contradice se publica") pasa a ser "lo que el payload declara", y conviene anotarlo.
- **Propuesta**: una línea en FR-008: "`jurisdiccion` y `acumulable` quedan en `null`, como hoy".

### M5. La lista de cadenas grandes no coincide

- **Cita**: US2: "(Coto, Jumbo, Día, La Anónima, ChangoMás)"; SC-003: "(Coto, Jumbo, Disco, Vea, Día, La
  Anónima, ChangoMás)".
- **Propuesta**: una sola lista, referenciada desde FR-018.

### M6. SC-005: reintentos y sitemap índice

- **Cita**: SC-005: "como máximo la cantidad de promos por revisar más las nuevas del sitemap más dos
  pedidos fijos".
- **Problema**: los reintentos de 5xx y 429 rompen el "como máximo". Si MODO pasa el `sitemap.xml` a un
  índice con sitemaps hijos, los pedidos fijos dejan de ser dos.
- **Propuesta**: contar pedidos distintos sin los reintentos, y admitir un índice de sitemaps.

### M7. Después del cambio no hay medida de cobertura

- **Problema**: el 90 % se mide una sola vez. Después de FR-019, una caída lenta (por ejemplo, del 95 %
  al 60 % de bancos resueltos porque cambia la redacción de la letra chica) solo la frena el resguardo
  de la mitad.
- **Propuesta**: que FR-016 informe cada día el porcentaje de candidatas descartadas por
  `banco_no_determinado` y por categoría, con un umbral de aviso.

---

## Resumen

| # | Severidad | Sección | Decisión que hace falta |
|---|---|---|---|
| B1 | Bloqueante | FR-008 a FR-012, FR-015, FR-017 | Formato y regla de `fuente_id`; resguardo de identidad; compras del período |
| B2 | Bloqueante | FR-005, FR-006, FR-007, Key Entities | Dónde vive "URL vista", estado `sin_pedir`, primera corrida y base vacía, modo prueba |
| B3 | Bloqueante | FR-008, US2, FR-016 | De dónde salen `comercio` y `titulo`; con qué se identifica la cadena |
| B4 | Bloqueante | FR-017, FR-018, SC-002 | Unidad, conjunto y campos de "mismos valores"; correcciones; "cubierta" |
| B5 | Bloqueante | FR-020 | Enmienda de la constitución (§Alcance) y nota en ADR-014 |
| I1 | Importante | FR-009, Edge Cases | Una regla para banco desconocido; gramática fija; "todas o ninguna" |
| I2 | Importante | Assumptions | Catálogo de bancos sin refresco; bancos nuevos; mantenimiento de alias |
| I3 | Importante | FR-008 a FR-011 | Mantener `nivel_de_cliente` y sobre qué textos |
| I4 | Importante | FR-012, FR-020 | Enmienda de ADR-011; `grupoTopeId` por banco; señal estructurada; porcentaje por banco |
| I5 | Importante | FR-008 | Tabla de equivalencias campo a campo |
| I6 | Importante | FR-010 | Etiqueta desconocida descarta; `transversal` sobre categorías distintas |
| I7 | Importante | FR-011 | Exactamente un porcentaje; "hasta" se descarta |
| I8 | Importante | FR-002, US1-4, Edge Cases | RFC 9309, 4xx y 5xx, redirecciones, prohibición parcial, sitemap prohibido |
| I9 | Importante | FR-014 | Capturar el payload canónico, no el HTML; retención |
| I10 | Importante | FR-013 | Fragmentos cortos; letra chica solo en `capturas_crudas` |
| I11 | Importante | FR-007 | Patrón de slug; las descartadas por la API también son candidatas |
| I12 | Importante | US3-2 | Ventana para volver a pedir las terminadas y los 404 |
| I13 | Importante | FR-005(b), US4-1 | Qué es URL de promo; `no_es_promo` no hace fallar la corrida |
| M1 a M7 | Menor | SC-003 a SC-006, US4-3, FR-016 | Ver detalle |

## Veredicto

**No está lista para planificar.** B1 y B2 definen cómo se emparejan las promos y qué se pide cada día,
y sin eso no se puede escribir ni el reporte de comparación ni el descubrimiento. B3 deja sin fuente la
clave de cruce con la compra. B4 hace que el umbral del 90 % ya decidido no sea medible (con la
definición actual de `comparable()` daría 0 %). B5 es barato, pero sin él falla el chequeo de
constitución de `/speckit-plan`. De los importantes, I1, I3 e I4 son los que publican bancos o topes
equivocados sin que ningún resguardo lo note.

---

## Resolución (spec v2, 2026-11-27)

| Hallazgo | Cómo quedó en `spec.md` |
|---|---|
| B1 | FR-018: se mantiene la regla actual del `fuente_id`. Si un slug con compras en el período cambiaría de ids, no se escribe. El 90 % se cuenta por `fuente_id` (FR-024), así que un cambio de id cuenta en contra. |
| B2 | FR-005 a FR-010: registro de páginas en una tabla nueva y privada, con RLS en su migración. Estados explícitos, incluido "vista sin leer". Barrido lento de 200 páginas por corrida en lugar de la heurística por slug. Base vacía y modo prueba, cubiertos. |
| B3 | FR-017: `comercio` sale de `card.content.row[0]` y `titulo` de `promotion.name`. Las cadenas se controlan con `comercio`. |
| B4 | FR-024 y FR-025: la unidad es la fila, sobre las filas activas, con una lista cerrada de campos comparados. "Cadena cubierta" y las correcciones quedan definidas. |
| B5 | FR-027: enmienda PATCH de la constitución (con aprobación del PO), actualización de ADR-011 y nota en ADR-014. |
| I1 | FR-012: un solo pasaje de participantes, comparación por palabras completas, regla de todo o nada salvo FR-016, y regla para la promo organizada por un banco. |
| I2 | FR-013: catálogo fijo, que cambia solo con un cambio revisado en el repo. Los nombres sin resolver van al resumen. |
| I3 | Casos de borde: el nivel de cliente se busca también en las etiquetas y en el pasaje de participantes. |
| I4 | FR-016: indicador (`offer_caps` o montos distintos en la prosa), grupo de tope `modo:<slug>:<banco>`, porcentaje distinto por banco descarta. Enmienda de ADR-011 en FR-027. |
| I5 | FR-011: el plan incluye una tabla de equivalencias campo por campo. |
| I6 | FR-014: dos listas (de categoría y conocidas). Una etiqueta desconocida descarta con `categoria_no_determinada`. |
| I7 | FR-015 |
| I8 | FR-002 (RFC 9309, grupo del agente, 4xx frente a 5xx), FR-004 (redirecciones), US1-5 (slugs prohibidos sueltos) y casos de borde (sitemap prohibido frente a caído). |
| I9 | FR-021: se captura solo lo extraído, como JSON canónico. |
| I10 | FR-020: fragmentos de 200 caracteres como máximo. |
| I11 | Reemplazada por el barrido lento (FR-008). |
| I12 | FR-008 (las terminadas entran al barrido lento) y FR-022 (la baja por inexistencia pide dos corridas seguidas). |
| I13 | US4-2: "no es una promo" no hace fallar la corrida. |
| M1 | SC-006: la demora se mide y se registra, no se reescribe el criterio. |
| M2 | SC-004: 60 filas, estratificadas, con cero errores. |
| M3 | US4-4 y FR-004 |
| M4 | FR-019 |
| M5 | SC-003 usa `CADENAS_VIGILADAS`. |
| M6 | SC-005 cuenta tres pedidos fijos, sin reintentos (que se informan aparte). |
| M7 | SC-007 |

Además, la v2 corrige un error de la v1: Coto **no** tiene tope por banco (su letra chica dice "sin
tope de reintegro"), y `has_differential_amount` no indica eso.
