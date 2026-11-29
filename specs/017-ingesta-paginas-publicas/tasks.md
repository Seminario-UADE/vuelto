---

description: "Tareas de la spec 017: ingesta de MODO desde sus páginas públicas"
---

# Tasks: Ingesta de MODO desde sus páginas públicas, no desde su API

**Input**: [spec.md](spec.md) v2, [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: se incluyen. El proyecto escribe las pruebas antes o junto con el código (constitución §VI,
quickstart pasos 1 a 3), y todas corren sin red con fixtures.

**Alcance**: etapa A de R10. La etapa B (pasar a la fuente nueva y borrar la API) está al final, como
fase aparte, y va en otro PR **solo si** el reporte de comparación pasa FR-025.

**Issues**: #176 (padre) con sub-issues #177 a #182, asignados a Joaconz y agherrero96.

Rutas relativas a la raíz del repo. `C/` = `ingesta/src/corpus/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (otro archivo, sin depender de tareas sin terminar)
- **[Story]**: historia de [spec.md](spec.md) (US1 a US4)

---

## Phase 1: Setup · issue #177

- [X] T001 Guardar fixtures reales, recortadas al payload que se usa, en `C/test/paginas/`: las páginas de `coto-noviembre26`, `20-farmaplus-nov26`, `20-supermercadospetrelli-icbc-ene26`, `combustibles-wico-nov26`, `30-corrientes-supermercados-ene26` y `2611-comafi-restaurantes-5off` (bajadas con 1,2 s de pausa y el agente de R12), el `robots.txt` de MODO del 2026-11-27, y un `sitemap.xml` chico de 20 URLs (incluidas 2 que no son promos). Anotar la fecha de captura en `C/test/paginas/LEEME.md`
- [X] T002 [P] Agregar a `C/test/fabricas.ts` fábricas de `PaginaPromo` y de filas de `paginas_modo`, y a `C/test/modo-falso.ts` un `fetch` falso que sirve las fixtures de T001 por URL y registra cada pedido con sus cabeceras

---

## Phase 2: Foundational (bloquea todas las historias) · issue #177

- [X] T003 Sumar `categoria_no_determinada` y `no_es_promo` a `MOTIVOS_DESCARTE` en `C/tipos.ts`, y los tipos `PaginaPromo`, `LecturaDePagina` y `Estado` (`vigente | por_empezar | terminada | inexistente | no_es_promo | no_se_pudo_leer | vista_sin_leer`) de [data-model.md](data-model.md)
- [X] T004 [P] Pruebas de `extraerPagina` en `C/pagina.test.ts`: cada fixture de T001 da su `PaginaPromo`; un HTML sin payload, con dos objetos de promo o con una fila `T` truncada da error de formato; la letra chica conserva los cortes de `<li>` y `<p>` como saltos de línea; el largo de las filas `T` se cuenta en bytes UTF-8 (una fixture con acentos)
- [X] T005 Implementar `extraerPagina(html): PaginaPromo` en `C/pagina.ts` según R1 (juntar `self.__next_f.push`, filas `id:T<hex>,` y `id:json`, el único objeto con `promotion.trigger_params`, letra chica a texto plano), sin dependencias
- [X] T006 [P] Pruebas de `robots.ts` en `C/robots.test.ts`: con el `robots.txt` real, `/promos/coto-noviembre26` está permitido y `/api/x`, `/pagar/x` y `/x_error` no; `/promos/api/rewards/x` sí está permitido por `robots.txt` (con RFC 9309, `Disallow: /api/` solo alcanza rutas que empiezan con `/api/`) y lo frena el cliente por FR-001 (T010); el grupo `VueltoBot` gana sobre `*`; gana la regla más larga y `Allow` en el empate; `*` y `$`; un 4xx da todo permitido y un 5xx todo prohibido
- [X] T007 Implementar `C/robots.ts` (RFC 9309, R2): `leerRobots(texto, agente)` y `permitido(ruta)`
- [X] T008 [P] Migración `supabase/migrations/<timestamp>_paginas_modo.sql` con la tabla de [data-model.md](data-model.md): `slug text primary key` con check `^[a-z0-9][a-z0-9._-]*$` (sin distinguir mayúsculas), `resultado text not null` con check de los 7 estados, `inexistente_seguidas smallint not null default 0`, el resto de las columnas nullables. En la misma migración: `enable row level security`, `revoke all … from anon, authenticated` y `grant all … to service_role`
- [X] T009 [P] Prueba pgTAP `supabase/tests/database/paginas_modo_rls.test.sql`: `anon` y `authenticated` no pueden leer ni escribir `paginas_modo`, y `service_role` sí

**Checkpoint**: se puede extraer una página y evaluar `robots.txt`. La tabla existe localmente.

---

## Phase 3: User Story 1, sin rutas de API (P1) 🎯 MVP · issue #178

**Goal**: la ingesta pide páginas públicas con un agente identificado, respetando `robots.txt` y la pausa.

**Independent Test**: cosecha completa con el `fetch` falso de T002: ninguna URL con `/api/`, todas permitidas por el `robots.txt` de la fixture, el agente correcto y ≥ 1 s entre pedidos (US1, escenarios 1 a 5).

- [X] T010 [P] [US1] Pruebas de `C/paginas-modo.test.ts`: agente `VueltoBot/1.0 (+https://github.com/Seminario-UADE/vuelto)`; pausa ≥ 1000 ms entre pedidos; rechazo de cualquier URL con `/api/` antes de pedirla; rechazo de URLs prohibidas por `robots.txt`; reintentos de 5xx y de red; `Retry-After` en los 429 con el tope actual; un 403 lanza un error que frena la corrida; una redirección fuera de `www.modo.com.ar/promos/` da `inexistente`; 404 y 410 dan `inexistente`
- [X] T011 [US1] Implementar `crearClientePaginas` en `C/paginas-modo.ts`: `robots()`, `sitemap(url)` (tiempo máximo de 120 s) y `pagina(slug): LecturaDePagina`, reusando la política de reintentos de `C/modo.ts` (extraerla a una función compartida si hace falta, sin cambiar su comportamiento)
- [X] T012 [US1] Agregar `--fuente api|paginas` (por defecto `api`) a `opcionesDeArgumentos` en `C/ingestar.ts`, con su prueba en `C/ingestar.test.ts`. Con `paginas` nunca se crea el cliente de la API
- [X] T013 [US1] Prueba de integración `C/ingestar.paginas.test.ts`: `cosecharPaginas` con el `fetch` falso registra los pedidos y cumple SC-001 (0 % `/api/`, 100 % permitidos). Un `robots.txt` que prohíbe `/promos/` frena la corrida sin escribir. Un `robots.txt` que prohíbe un slug deja esa promo como `no_se_pudo_leer`, sin baja

**Checkpoint**: US1 se puede demostrar sola con las pruebas.

---

## Phase 4: User Story 2, corpus completo y fiel (P1) · issue #179

**Goal**: mapear cada página a las mismas filas que hoy da la API, con los mismos `fuente_id`, y medirlo contra la base.

**Independent Test**: `--fuente paginas --comparar` contra la base de producción produce el reporte de [contracts/cli-y-reporte.md](contracts/cli-y-reporte.md) sin escribir nada (quickstart, paso 4).

- [x] T014 [US2] Script `C/relevar-etiquetas.ts` (solo lectura, pausa ≥ 1,2 s): lee de la base las filas activas, pide la página de cada slug y emite (a) la frecuencia de cada etiqueta con la categoría que hoy tiene la fila, (b) los títulos de sección de letra chica que contienen "Entidades" o "Bancos", (c) los valores vistos de `calculated_status`, `days_of_week`, `cap_type` y `payment_flow`, (d) los nombres de las secciones de entidades que no resuelven contra el catálogo y sus alias. Correrlo una vez y guardar la salida en `specs/017-ingesta-paginas-publicas/relevamiento.md`
- [x] T015 [US2] Completar las filas marcadas con (*) de [contracts/pagina-promo.md](contracts/pagina-promo.md) con la salida de T014: valores de `calculated_status` y códigos de `days_of_week`
- [x] T016 [P] [US2] Crear `C/etiquetas.ts` con `ETIQUETAS_DE_CATEGORIA` (etiqueta normalizada → id de `CATEGORIAS_MODO`) y `ETIQUETAS_CONOCIDAS` (días, `^\d+%?$`, canales, "reintegro", "adheridos", "banco"), revisadas a mano con la evidencia de T014, más sus pruebas en `C/etiquetas.test.ts`: hasta 3 categorías parte, más de 3 da `transversal`, una etiqueta desconocida da `categoria_no_determinada`
- [x] T017 [P] [US2] Ampliar `C/bancos-alias.ts` con los nombres de las secciones de entidades que relevó T014 ("Banco Nación", "Banco Provincia del Neuquén S.A. (BPN)", "Billetera Buepp", …), cada uno revisado. "Ciudad / Buepp" y similares siguen sin alias (ambiguos)
- [x] T018 [P] [US2] Pruebas de `C/entidades.test.ts`: la sección "7. Entidades Adheridas" de Farmaplus da sus bancos, nombre por nombre; un ítem que no resuelve descarta la promo entera con `banco_no_determinado` y devuelve el texto; las menciones fuera de la sección (razón social, BCRA, "No participan …") no cuentan; organizada por un banco: Petrelli da ICBC (etiqueta `icbc` + "ICBC" en la letra chica) y Corrientes resuelve o se descarta según la regla doble; dos candidatos dan descarte; "Selecta", "Black", "Signature" o "Platinum" en un ítem dan `nivel_de_cliente`
- [x] T019 [US2] Implementar `C/entidades.ts` (R5): `bancosDeLaPagina(pagina, slug, catalogo, alias)`, que devuelve los ids, un descarte o un nivel de cliente. La comparación es por nombre entero normalizado (`normalizar` del motor)
- [x] T020 [P] [US2] Pruebas de `C/mapear-pagina.test.ts`, fila por fila de la tabla de equivalencias: estado, vigencia, días, canal (`trip` se descarta), redes con `apply_to_*`, `min_amount` 0 → null, tope mensual y semanal, `day` y `promo` se descartan, tope por período más por compra se descarta, `cap_type` `user` → `grupoTopeId = modo:<slug>` compartido y `bank` → `modo:<slug>:<bancoId>`; porcentaje desde "N% de reintegro" contrastado con las etiquetas ("hasta" y dos porcentajes se descartan); `comercio = card.content.row[0].text`, `titulo = promotion.name`; jurisdicción y acumulable en `null`; cada fragmento ≤ 200 caracteres; `fuenteId` con la misma regla que `C/mapear.ts` (`#b-<8>` si hay más de un banco, `.c-<id>` si hay más de una categoría); Petrelli (semana en los datos, día en la letra chica) publica semanal y deja un aviso con los dos fragmentos
- [x] T021 [P] [US2] Pruebas de tope distinto por banco en `C/mapear-pagina.test.ts` con páginas sintéticas: `offer_caps` con un tope por banco; letra chica con "<banco>: tope de $X por mes"; un banco sin tope legible descarta solo esa parte con `tope_no_representable` y publica el resto; porcentaje distinto por banco descarta la promo entera
- [x] T022 [US2] Implementar `mapearPagina(pagina, opciones)` en `C/mapear-pagina.ts`, con la misma forma de resultado que `intentarMapear` (`ok`, `promociones`, `descartes`, `avisos`) y la tabla de equivalencias de [contracts/pagina-promo.md](contracts/pagina-promo.md). Un valor que no figure en la tabla da `formato_desconocido`
- [x] T023 [US2] Implementar `cosecharPaginas(cliente, base, hoy, opciones)` en `C/ingestar.ts`: lee el catálogo de `bancos` desde la base (no desde MODO), arma las capturas con `jsonCanonico({ promocion, tarjeta, etiquetas, letraChica })` y origen = URL de la página (FR-021), valida con `validarPromocion` y llena `slugsSinDatos` como hoy. Con `--fuente paginas`, `publicar` no escribe `bancos`
- [x] T024 [P] [US2] Pruebas de FR-018 en `C/publicar.test.ts`: si los `fuente_id` de un slug cambian y alguna fila que se daría de baja tiene compras desde el primer día del mes, el slug no se escribe ni se da de baja y aparece en el resumen; sin compras, se reemplaza normalmente
- [x] T025 [US2] Implementar en `C/publicar.ts` `comprasEnElPeriodo(ids, desde)` en `ClienteBase` (consulta a `compras` con la service role, solo para los slugs cuyo conjunto de `fuente_id` cambió) y la regla de FR-018
- [x] T026 [P] [US2] Pruebas de `C/comparar.test.ts`: unidad por `fuente_id`; reproducida solo si coinciden los 14 campos de FR-024 (redes y días como conjuntos, `comercio` normalizado); `titulo`, `fragmentos_fuente`, `captura_cruda_id` y `grupo_tope_id` no se comparan; un `fuente_id` cambiado cuenta como ausente más nueva; pasa con ≥ 90 % y todas las cadenas de `CADENAS_VIGILADAS` con filas en la base cubiertas; 89,9 % no pasa
- [x] T027 [US2] Implementar `C/comparar.ts` (reporte JSON y Markdown de [contracts/cli-y-reporte.md](contracts/cli-y-reporte.md)) y `--comparar` en `C/ingestar.ts`: solo con `--fuente paginas`, incompatible con `--aplicar`, no escribe `promociones` ni `paginas_modo`, sale con 0 solo si pasa
- [x] T028 [US2] Sumar a `.github/workflows/ingesta.yml` las entradas de `workflow_dispatch` `fuente` (`api` | `paginas`, por defecto `api`) y `comparar` (booleano, por defecto `false`), pasadas como opciones a `npm run ingestar`. La corrida programada no cambia

**Checkpoint**: se puede correr la comparación en Actions y decidir la etapa B.

---

## Phase 5: User Story 3, descubrimiento sin recorrer todo el sitio (P2) · issue #180

**Goal**: registro de páginas, revisión diaria y barrido lento.

**Independent Test**: con un registro y un sitemap de prueba, la corrida pide exactamente lo de FR-007 y respeta la cota de SC-005.

- [X] T029 [P] [US3] Pruebas de `C/sitemap.test.ts`: con la fixture se quedan solo las URLs `https://www.modo.com.ar/promos/<slug>` con `SLUG_SEGURO`, en orden; un `<sitemapindex>` se sigue; un XML inválido devuelve error sin lanzar
- [X] T030 [US3] Implementar `C/sitemap.ts` (R3)
- [X] T031 [P] [US3] Pruebas de `C/descubrir.test.ts`: (a) a (e) de FR-007 sin repetidos; registro vacío o `--comparar` → el sitemap entra como `vista_sin_leer` y no cuenta como nuevo; barrido de N páginas, primero nunca leídas por `orden_en_sitemap` y después por `ultima_lectura_en` ascendente; transiciones de [data-model.md](data-model.md) (`inexistente` con 1 se pide al día siguiente, con 2 se da de baja y pasa al barrido; `no_es_promo` al final de la cola); un sitemap caído deja aviso y sigue con las conocidas
- [X] T032 [US3] Implementar `C/descubrir.ts`: `paginasAPedir(registro, sitemap, destacadas, activas, barrido)` y `actualizarRegistro(registro, lecturas, hoy)`, funciones puras
- [X] T033 [US3] Conectar el registro en `C/publicar.ts` (`leerPaginas`, `guardarPaginas` por lotes; no se escribe en modo prueba ni con `--comparar`) y en `cosecharPaginas`. Sumar `--barrido` (≥ 0, por defecto 200) a `opcionesDeArgumentos` con su prueba
- [X] T034 [US3] La baja por inexistencia en `C/publicar.ts` pide `inexistente_seguidas >= 2` (FR-022), con su prueba en `C/publicar.test.ts`. **Hecha en otro lugar:** la decide `cosecharPaginas` (`C/ingestar.ts`), que deja libres para la baja solo los slugs con la segunda lectura inexistente seguida (`inexistentesParaBaja` en `C/descubrir.ts`); `publicar` da de baja lo que la cosecha no protege, sin cambios. Pruebas en `C/ingestar.paginas.test.ts` y `C/descubrir.test.ts`

**Checkpoint**: corridas sucesivas en una base local se mantienen dentro de SC-005 (quickstart, paso 5).

---

## Phase 6: User Story 4, cambios de formato de MODO (P2) · issue #181

**Goal**: los resguardos de ADR-011 valen para la fuente nueva.

**Independent Test**: páginas sin payload no escriben nada y la corrida sale con error.

- [X] T035 [P] [US4] Pruebas en `C/ingestar.paginas.test.ts`: un slug activo cuya página perdió el payload da `formato_desconocido`, no se da de baja y la corrida sale con 1; una URL nueva sin payload da `no_es_promo` y la corrida sale con 0; una cosecha que publicaría menos de la mitad de las filas activas no escribe nada (el resguardo de `publicar` vale igual con la fuente nueva)
- [X] T036 [US4] Ajustar `cosecharPaginas` y `motivosDeFalla` en `C/ingestar.ts` para la clasificación de [contracts/pagina-promo.md](contracts/pagina-promo.md) (`no_es_promo` y prohibida por robots no hacen fallar la corrida)
- [X] T037 [US4] Extender `resumenParaActions` en `C/ingestar.ts` con FR-023: pedidos por superficie y reintentos, nuevas, revisadas, del barrido, nombres de banco y etiquetas sin resolver, avisos de contradicción y control de cadenas por `comercio`. **Hecha como función aparte:** `resumenParaActionsPaginas` (la de la API, `resumenParaActions`, no cambia); los pedidos los cuenta el cliente de páginas (`pedidos()`)

---

## Phase 7: Polish (etapa A) · issue #181

- [X] T038 [P] Actualizar `docs/product/fuentes-promos.md` y `docs/product/auditoria-legal-ingesta.md` (recomendación 5: en curso, spec 017) con lo que relevó esta spec. **Solo `fuentes-promos.md`:** `auditoria-legal-ingesta.md` no está en el repo
- [X] T039 [P] Registrar la sesión en `docs/bitacora-prompts.md`
- [X] T040 Correr `npm run lint`, `npm run typecheck`, `npm run test` y `supabase test db` desde la raíz (test-runner), y `rules-guardian` por la migración nueva. **`supabase test db` queda para el CI** (job `supabase-rls`): en la máquina del issue #181 no hay CLI de Supabase. La migración entró con el issue #177; `rules-guardian` corrió sobre los cambios del issue #181, sin hallazgos
- [ ] T041 Abrir el PR de la etapa A con la casilla de ADR-013 (la migración `paginas_modo` la aplica una persona después de mergear). Después de aplicarla, correr la comparación en Actions y pegar el reporte en el PR

---

## Phase 8: Etapa B (PR aparte, solo si el reporte de T041 pasa FR-025) · issue #182

- [ ] T042 Pasar `--fuente paginas` a ser el comportamiento por defecto y borrar la opción `--fuente` en `C/ingestar.ts` y `.github/workflows/ingesta.yml`
- [ ] T043 Borrar `C/modo.ts`, `C/listado.ts`, `C/mapear.ts`, sus pruebas, `C/test/detalles/` y `guardarBancos` de `C/publicar.ts` (FR-026)
- [ ] T044 Enmiendas de FR-027: constitución PATCH 3.0.3 ("MODO, a través de sus páginas públicas", con su Sync Impact Report y aprobación del PO en el PR); actualización de `docs/decisions/011-corpus-siempre-automatico.md` (fuente, catálogo de bancos fijo y tope por banco); nota en `docs/decisions/014-letra-chica-como-mejora.md`; RNF-13 en `docs/product/requisitos.md`; `CLAUDE.md`
- [ ] T045 Muestra manual de 60 filas (SC-004, quickstart paso 6), con el resultado en el PR. Medir SC-006 y anotar la demora del sitemap en el ADR. Agendar el control de SC-007 a las cuatro semanas

---

## Dependencies & Execution Order

- **Setup (T001, T002)** → **Foundational (T003 a T009)** → historias.
- **US1 (T010 a T013)**: depende de T005 y T007. Es el MVP.
- **US2 (T014 a T028)**: depende de US1 (necesita el cliente de páginas). T014 corre contra producción y alimenta T015 a T017. T022 depende de T016, T017 y T019. T027 depende de T022 y T023.
- **US3 (T029 a T034)**: depende de T008 (tabla) y de US1. Se puede hacer en paralelo con US2 después de T011.
- **US4 (T035 a T037)**: depende de T023 y de T032.
- **Polish (T038 a T041)**: después de las cuatro historias.
- **Etapa B (T042 a T045)**: otro PR, después de que el reporte pase.

## Parallel Example

```text
# Después de T003:
T004 (pagina.test.ts) · T006 (robots.test.ts) · T008 (migración) · T009 (pgTAP)

# US2, después de T014 y T015:
T016 (etiquetas) · T017 (alias) · T018 (entidades.test) · T020 y T021 (mapear-pagina.test) · T024 (publicar.test) · T026 (comparar.test)

# US3 en paralelo con US2, después de T011:
T029 (sitemap.test) · T031 (descubrir.test)
```

## Implementation Strategy

1. **MVP = US1**: el cliente de páginas con robots y pausa, probado sin red. Demuestra el objetivo
   legal de la spec (SC-001), aunque todavía no publica nada.
2. **US2** completa el mapeo y la comparación. Es la decisión de producto: si el reporte no pasa el
   90 %, se para acá, se queda la API y se documenta.
3. **US3 y US4** hacen sostenible la fuente nueva día a día.
4. **Etapa B** solo con el reporte en verde.
