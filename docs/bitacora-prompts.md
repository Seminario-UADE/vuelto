# Bitácora de prompts

Registro de las sesiones de trabajo con IA usadas en el desarrollo de
Vuelto. Se entrega a la cátedra como evidencia de uso de IA en el proyecto
— actualizar en cada sesión relevante (no solo en las de código).

Cada entrada: fecha, herramienta, objetivo de la sesión, prompts
principales y resultado.

---

## 2026-09-01 — Reorganización del repositorio

**Herramienta:** Claude Code (Sonnet 5).

**Objetivo:** retro-documentar el repo con la skill `ai-project-setup`:
generar `CLAUDE.md`, `docs/architecture/`, `docs/decisions/`, y consolidar
los dos documentos originales (`contexto-proyecto.md`, `decision-stack.md`)
en la nueva estructura.

**Prompts principales:**
1. "usa la skill para acomodar el repositorio con sus respectivas sub
   carpetas, y substrayendo la información de los dos documentos que ahí se
   encuentran para dividirlo correctamente /ai-project-setup"
2. "descarga la skill que está en el repositorio así podemos usarla" (se
   aportó el archivo `.skill` local con la definición)
3. Aprobación paso a paso del proceso guiado por la skill (`CLAUDE.md`,
   `docs/architecture/`, `docs/decisions/`), incluida la decisión de
   saltear `docs/runbooks/` y `tools/scripts/` por no haber código todavía
4. "todos los archivos de producto estaban al pedo, resumí todo lo que
   puedas y que sea esencial" — recorte del contenido migrado a
   `docs/product/`

**Resultado:** `CLAUDE.md`, `docs/architecture/` (5 archivos),
`docs/decisions/` (6 ADRs) y `docs/product/` (8 archivos resumidos)
creados; `contexto-proyecto.md` y `decision-stack.md` eliminados tras
migrar todo su contenido relevante a la nueva estructura.

---

## 2026-09-19 — Runbook de configuración agéntica, alcance del MVP y CI

**Herramienta:** Claude Code (Sonnet 5).

**Objetivo:** ejecutar la parte de Vuelto del runbook de configuración
agéntica (link compartido por el equipo), definir el detalle concreto del
alcance del MVP, armar el CI base y subir todo a una branch nueva.

**Prompts principales:**
1. Análisis del proyecto + del link del runbook, filtrando qué aplica a
   Vuelto.
2. "Revisemos juntos el alcance del MVP" — definición conjunta de rubro (solo
   supermercado), 6 billeteras/bancos y cadenas de supermercado (CABA/AMBA).
3. "Configurar CI/CD" — workflow base de GitHub Actions (lint, typecheck,
   test, build), condicionado a que exista `package.json` para no fallar por
   código que todavía no existe.
4. Ejecución en orden de los pasos del runbook que aplican a Vuelto:
   auditoría de `.claude/`, instalación de la skill `implement` faltante,
   instalación de spec-kit y comparación de su formato de spec contra el de
   la cátedra (bloqueado: el PDF de la cátedra no está en el repo).
5. "subí la carpeta a una branch nueva" — push a `config/ci-y-speckit`
   (partiendo de `main`, no de `config/skills-y-agentes` para no pisar
   trabajo en paralelo).

**Resultado:** `docs/product/alcance-mvp.md` y `docs/product/pendientes.md`
actualizados; `.github/workflows/ci.yml` nuevo; skill `implement` instalada;
spec-kit inicializado (`.specify/`) con una feature de prueba
(`specs/001-perfil-billeteras/`); `docs/decisions/007-speckit-sobre-to-spec.md`
nuevo; branch `config/ci-y-speckit` pusheada a
`Seminario-UADE/vuelto` con 6 commits, PR sin abrir todavía; branch
`config/skills-y-agentes` eliminada del remoto.

---

## 2026-09-19 — Requisitos y roles de Scrum (issues #3 y #2)

**Herramienta:** Claude Code (Opus 5 / Sonnet 5), con `gh` CLI.

**Objetivo:** resolver las stories "Chequear requerimientos (funcionales y no
funcionales)" (#3), "Definir roles de Scrum" (#2) y "Crear épicas y asentar
roadmap inicial" (#6) del repositorio.

**Prompts principales:**
1. "si tenes github cli, realiza esta stories: Chequear requerimientos,
   Definir roles de Scrum #2, Crear épicas y asentar roadmap inicial #6"
2. Decisiones tomadas en la sesión: entregables en `docs/` + comentario en el
   issue; nombres del equipo como placeholders; el roadmap vive solo en el
   GitHub Project existente (nada de roadmap en `docs/`); cerrar los issues
   al terminar.

**Resultado:** `docs/product/requisitos.md` (RF/RNF con criterios de
aceptación y requisitos bloqueados por pendientes) y
`docs/product/roles-scrum.md` (roles, ceremonias, DoR/DoD). #6 se resolvió
en GitHub, no en `docs/`: tras ampliar el scope `project` del token de `gh`,
se crearon 8 épicas (#15-#22) como issues con etiqueta `epic`, se enlazaron
los issues existentes como sub-issues, se crearon 3 milestones sin fecha y
todo quedó en el Project "Seminario UADE - Vuelto".

---

## 2026-09-19 — Política de privacidad y retención de datos (issue #11)

**Herramienta:** Claude Code (Sonnet 5), con `gh` CLI.

**Objetivo:** resolver el issue #11 ("Añadir política de privacidad /
retención de datos"), que desbloqueaba RNF-06 en `requisitos.md`.

**Prompts principales:**
1. "Arranquemos con el issue 11 de privacidad, imagino que será una
   documentación."
2. Revisión conjunta del flujo existente (ADR-006, RNF-06, la Edge Function
   de tickets en `04-infrastructure.md`) antes de escribir la política, para
   no inventar reglas nuevas por fuera de lo ya decidido.

**Resultado:** `docs/product/privacidad.md` nuevo (qué datos se recopilan,
retención de imágenes de ticket durante el procesamiento, qué se persiste y
por cuánto tiempo, terceros involucrados, derechos del usuario);
`docs/product/pendientes.md` y `docs/product/requisitos.md` actualizados
para reflejar el pendiente resuelto.

---

## 2026-09-21 — Relevamiento de fuentes de promos (issue #12)

**Herramienta:** Claude Code (Sonnet 5), con WebFetch, WebSearch y Playwright
(instalado ad-hoc para la investigación, fuera del repo).

**Objetivo:** determinar, para las 6 billeteras/bancos del alcance del MVP,
si sus páginas de promociones son HTML tradicional o SPA/JSON, y si sus
términos de uso o `robots.txt` restringen el scraping — para resolver el
issue #12 y desbloquear RF-13/RNF-13.

**Prompts principales:**
1. Delegación del research inicial (robots.txt, términos de uso, estructura
   HTML/SPA de las 6 fuentes) a un subagente, para mantener el contenido
   crudo fuera de la conversación principal.
2. Definición del criterio de decisión ante un conflicto entre `robots.txt` y
   términos de uso (caso Mercado Pago), y del límite ético de probar
   Playwright solo contra fuentes sin prohibición contractual explícita.
3. Exigencia de verificar con fetch directo cada cláusula legal citada, en
   vez de aceptar resúmenes de búsqueda sin confirmar — esto llevó a
   corregir una atribución incorrecta sobre BBVA (la cláusula de
   "robots/arañas" pertenecía a otro documento, sobre geolocalización, no al
   sitio en general).

**Resultado:** `docs/product/fuentes-promos.md` nuevo, con la clasificación
de las 6 fuentes (3 automatizables con Playwright, 3 de captura manual) y su
justificación legal/técnica; `docs/product/pendientes.md` y
`docs/product/requisitos.md` actualizados.

---

## 2026-09-21 — Reducción del alcance de billeteras a MODO

**Herramienta:** Claude Code (Sonnet 5), con Playwright.

**Objetivo:** decidir el alcance de billeteras/bancos del MVP a partir de
las limitaciones de scraping encontradas en `fuentes-promos.md`, y validar
qué rubros de comercio publica efectivamente la fuente elegida.

**Prompts principales:**
1. Decisión de producto: dado que varios bancos exigen permiso explícito
   (o bloquean técnicamente) el scraping de sus promociones, se acota el
   alcance del MVP a una sola billetera, MODO. Coordinar el permiso con el
   resto de los bancos/billeteras queda fuera de alcance del MVP, para una
   etapa futura.
2. Pedido de revisar qué rubros de comercio muestra MODO en sus
   promociones, para validar si el corpus de rubros definido (supermercado,
   combustible, restaurantes) se sostiene con la fuente ya acotada.
3. Pedido de verificar más a fondo gastronomía (con ejemplos concretos,
   como el restaurante Kansas) ante una primera conclusión dudosa, y de
   sumar Farmacias al alcance del MVP.
4. A partir de revisar el filtro de categorías del propio sitio, decisión de
   ampliar el corpus a las 13 categorías completas que publica MODO, en vez
   de curar un subconjunto de rubros a mano.
5. Decisión de que el flujo de compra optimizado cubra las 13 categorías,
   no solo supermercado — la recomendación ya era genérica por compra, y
   limitarla a un rubro era el recorte de alcance original, no una
   necesidad técnica.

**Resultado:** `docs/product/alcance-mvp.md` actualizado (billeteras de 6 a
1; rubro ampliado de un subconjunto curado a las 13 categorías completas de
MODO; el flujo de compra optimizado deja de estar acotado a supermercado).
El rubro se revisó dos veces: la primera pasada, con Playwright sobre el
HTML renderizado, concluyó erróneamente que gastronomía no existía en MODO;
inspeccionar las requests de red de la propia página reveló que MODO expone
una **API REST pública sin autenticación** (`categories`, `banks`, `slots`
con filtros y paginación) — consultada con el id numérico correcto de
categoría, se relevó el conteo de promos activas de las 13 categorías (de
646 en Gastronomía a 10 en Ferretería, ~1864 en total). Cadenas de
supermercado quedan con reconciliación pendiente: un intento de validarlas
por `search_text` dio resultados no confiables (contradijo una observación
directa anterior), falta paginar la categoría completa.
`docs/product/requisitos.md` (RNF-12), `docs/product/pendientes.md` y
`docs/architecture/04-infrastructure.md` actualizados — este último porque
la API de MODO simplifica la ingesta: no hace falta Playwright para esta
fuente.

---

## 2026-09-21 — Organización y slides de la presentación del equipo

**Herramienta:** Claude Code (Sonnet 5), con `gh` CLI y la skill
`presentaciones-visuales`.

**Objetivo:** organizar la presentación de avance del equipo (encuestas,
repo con documentación, roles, Scrum con Kanban, bitácora y declaración de
uso de IA), repartir los bloques entre los 4 integrantes y generar las
slides.

**Prompts principales:**
1. "hacé una organización de cómo hacer la presentación, dividiendo el
   trabajo por 4 integrantes" — los nombres se tomaron de
   `docs/product/roles-scrum.md`.
2. Ajustes de reparto pedidos por el equipo (quién abre, quién cierra, quién
   toma el repo y la bitácora) y decisión de armar un deck corto combinado
   con demo en vivo del repo y del tablero.
3. "pulleá de main, que Santiago ya subió su parte. Hagamos las slides, con
   gráficos de los resultados de la encuesta y una línea de tiempo del uso
   de IA end to end."

**Resultado:** `docs/presentacion/vuelto-avance.html` (16 slides HTML
autocontenidas, navegables con teclado). Los datos de los gráficos salen
literalmente de `docs/product/encuesta-resultados.md` (51 respuestas); el
estado del tablero se leyó con `gh project item-list`. Quedó marcado para
verificar con la fuente (Google Forms) que la suma de las opciones de
"mayor frustración" da más de 100%, por lo que ese dato se usó solo como
"la más citada".

---

## 2026-09-21 — Cierre de la presentación: chequeo contra la pauta, diagrama de arquitectura y marca

**Herramienta:** Claude Code (Sonnet 5), con la skill de terceros `archify`
(`npx skills add tt-a1i/archify -g`) para el diagrama de arquitectura.

**Objetivo:** chequear la presentación y el repo contra la pauta del examen
del 22/09 (stakeholders, modelo de negocio, estudio de plataformas, líneas
futuras, marca, legajos), corregir duplicaciones entre slides, reemplazar el
diagrama de arquitectura por uno generado con una herramienta dedicada, y
aplicar la paleta e imagen de marca oficial del equipo a todo el deck.

**Prompts principales:**
1. "chequea nuevamente si cumple con estos requisitos" — auditoría línea por
   línea de la pauta contra el repo y el deck; se identificaron como
   faltantes stakeholders, modelo de negocio, estudio de plataformas, líneas
   futuras, marca/logo y legajos.
2. Ampliación de `logica-de-negocio.md` con el research legal de Agustín
   (MODO sin restricción de scraping ni redistribución, a diferencia de
   Mercado Pago/Galicia/BBVA) y la estrategia de crecimiento (pedir permiso a
   los bancos más populares).
3. Legajos de los 5 integrantes, agregados a `roles-scrum.md` y a la slide de
   roles.
4. "Diapositiva 14 y 15 de más [...] la 18 tiene que estar en arquitectura
   [...] ver si la 19 está duplicada [...] sacar la 5" — se eliminaron las
   slides de Estudio de plataformas y Stack (contenido ya cubierto por los
   ADRs y la arquitectura), se fusionó "IA en el producto" al bloque de
   Arquitectura (presentado por Agustín), se recortaron 2 tarjetas
   duplicadas de "Automatización y límites", y se eliminó "Research y datos:
   lo que sigue" migrando sus 2 pendientes únicos a "Líneas
   futuras". El deck bajó de 23 a 20 slides.
5. "instala esta skill [...] mostrando el flow de tecnologías" — instalación
   de `archify` y generación de un diagrama de arquitectura validado
   (`archify validate/deliver`, 9/9 checks, 0 errores) a partir de
   `arquitectura.architecture.json`. El embed inicial vía `<iframe>` al
   archivo entregado no cargó en el entorno de preview (restricción de
   `file://` entre documentos) — se optó por extraer el `<svg>` generado y
   sus reglas de color, e inlinearlo directo en el deck para no depender de
   un archivo externo en la presentación en vivo.
6. Nuevos logos (`vuelto-logo-light.svg`, `vuelto-logo-dark.svg`) y paleta
   oficial de marca (Verde Bosque, Verde Salvia, Blanco Hueso, Dorado
   Champán, Gris Neutro) — re-tematizado de punta a punta: variables CSS del
   deck, el diagrama de arquitectura y `docs/product/marca.md`.

**Resultado:** `vuelto-avance.html` con 20 slides, sin desbordes verificados
por medición geométrica en las 20; `docs/presentacion/arquitectura.architecture.json`
nuevo (spec fuente del diagrama); `docs/presentacion/assets/logo-light.svg`
y `logo-dark.svg` nuevos; `docs/product/marca.md`, `docs/product/roles-scrum.md`
y `docs/product/logica-de-negocio.md` actualizados; `guion.md` reescrito
para la estructura final.

---

## 2026-09-26 — Backlog de implementación, sprints y constitución de spec-kit

**Herramienta:** Claude Code (Opus 5.5), con `gh` y la skill `speckit-constitution`.

**Objetivo:** pasar de research a implementación con la agenda de la cátedra
(Sprint Review 1 el 13/10, 2da entrega el 27/10, documentación final el
10/11) y tener una V1 funcionando en dos semanas.

**Prompts principales:**
1. Buscar los issues de GitHub y proponer cómo dividir y asignar el trabajo
   entre los 4 integrantes.
2. Cruzar el cronograma de la cátedra (captura) contra lo que ya está hecho
   en el repo.
3. Crear las historias de usuario como issues para implementar con IA (con
   spec-kit donde haga falta), repartirlas en sprints para tener la V1 en
   dos semanas y ordenarlas por épica y dificultad.

**Resultado:** 26 issues nuevas (#31–#56) escritas como historias de usuario
o habilitadores, cada una con criterios de aceptación, dependencias nativas
de GitHub, sub-issue de su épica, label de MoSCoW y de área, milestone de
sprint (`Sprint 1 · V1`, `Sprint 2 · Ticket e ingesta`, `Sprint 3 · Cierre`)
y `Size` en el tablero. Las issues #5, #9 y #10 se integraron al plan.
Constitución de spec-kit completada (`.specify/memory/constitution.md`), para
que el chequeo de `/speckit-plan` haga cumplir las reglas de `CLAUDE.md`.
Se corrigieron dos docs de arquitectura que todavía describían la revisión
humana que ADR-005 había eliminado.

---

## 2026-10-13 — Monorepo con npm workspaces y CI en verde (issue #32)

**Herramienta:** Claude Code (Opus 5.5), con `gh` y los subagentes
`test-runner` y `code-review` (ejes Standards y Spec en paralelo).

**Objetivo:** implementar la issue #32 (que también cierra la #5). Es una
issue S, así que fue sin spec-kit: estructura del monorepo, configuración
compartida de TypeScript y ESLint, esqueleto de `@vuelto/motor` y CI
funcionando con código real.

**Prompts principales:**
1. "Vamos a resolver la issue #32 [...] Es una issue S: va SIN spec-kit."
   Venía con las reglas que no se negocian: el motor no tiene
   `dependencies`, `strict: true`, solo se reservan los cuatro workspaces y
   no se suman dependencias que ningún criterio justifique.
2. Pipeline pedido: implementar, actualizar `CLAUDE.md` §Estado, pasar por
   `test-runner` (y `debugger` si algo fallaba), `/code-review`, bitácora,
   commit y un punto de control antes del push y el PR.

**Resultado:**
- Se creó el `package.json` raíz con los workspaces `packages/motor`,
  `apps/mobile`, `supabase` e `ingesta`. Los scripts `lint`, `typecheck`,
  `test` y `build` recorren todos los workspaces con
  `--workspaces --if-present`.
- `tsconfig.base.json` usa `strict` y `noUncheckedIndexedAccess`. ESLint 10
  quedó con flat config y `typescript-eslint` en la raíz.
- Se creó `packages/motor` (`@vuelto/motor`). Sus únicas devDependencies son
  `typescript` y `vitest`, y tiene un `src/index.ts` y un test trivial. Los
  otros tres workspaces son solo un `package.json` mínimo; la app Expo
  queda para la #39.
- Vitest 5 y ESLint 10 no soportan Node 20, que además está fuera de
  soporte, así que el CI pasó a Node 22. La versión se fija en `.nvmrc` y
  `engines` pide `>=22.13`. TypeScript quedó alineado en 6.0.3 en la raíz y
  en el motor, porque `typescript-eslint` todavía no acepta la 7.
- La revisión de código encontró los jobs `check-project` y `no-code-yet`,
  que ya eran código muerto, y se borraron del CI. También corrigió la
  versión mínima de Node, que había quedado en 22.12 y ESLint pide 22.13.
  Quedó anotado como pendiente que el `dist` del motor no va a cargar en
  Node ESM ni en Deno cuando tenga imports relativos internos.
- Se actualizaron `CLAUDE.md` §Estado (con los comandos reales),
  `docs/product/estado.md` y `docs/architecture/04-infrastructure.md` §CI.
- `npm ci && npm run lint && npm run typecheck && npm run test && npm run build`
  pasa en local.

---


## 2026-10-13 — Spec de perfil: bancos, tarjetas y redes (issue #41)

**Herramienta:** Claude Code (Sonnet 5), con `gh` CLI, `/speckit-specify`, el subagente
`spec-critic` y `curl` directo contra la API pública de MODO para verificar datos.

**Objetivo:** regenerar `specs/001-perfil-billeteras/spec.md` (desactualizada desde el
19/09, listaba 6 billeteras genéricas) para la issue #41, alineada al alcance vigente
(una sola fuente, MODO, donde las promociones se definen por banco + tipo de tarjeta +
red). Solo la spec — la implementación queda bloqueada por #34 y #40, ambas abiertas.

**Prompts principales:**
1. Traer la issue #41, leer la spec vieja y `alcance-mvp.md`/`requisitos.md`, con datos
   ya verificados contra la API real de MODO que corrigen a la issue original: el
   catálogo trae 82 bancos (no ~28), 32 marcados `on_hub_list`; tipo de tarjeta y red
   no están en el catálogo de bancos sino en cada promoción; la red es un enum fijo de
   9 marcas de tarjeta (no redes interbancarias).
2. `/speckit-specify` con el cuerpo de la issue como entrada, reemplazando el spec.md
   existente en la misma carpeta `001-perfil-billeteras` (no una carpeta nueva).
3. `spec-critic` sobre la spec recién generada: encontró 3 huecos de modelado
   bloqueantes (clave de join del banco sin definir, cardinalidad banco×tipo×red
   contradictoria entre requisitos y ejemplos, y redes del enum sin emisor
   catalogable) más 7 hallazgos altos (semántica de búsqueda, estado transitorio de
   "banco sin tarjeta", edición offline y atomicidad del guardado, aislamiento por
   usuario, mapeo valor↔etiqueta de redes, alcance real de las historias de usuario,
   y una inconsistencia con `docs/product/fuentes-promos.md` sobre el conteo de
   bancos).
4. Verificación directa contra la API real (`GET /promos/api/rewards/banks`) para
   resolver dos de los bloqueantes con datos en vez de supuestos: confirmó 82
   bancos / 32 `on_hub_list`, y que de los 9 valores de red, `naranja` sí tiene banco
   homónimo en el catálogo ("NaranjaX") pero `confiable` y `tarjeta_sol` no — se
   documentó como limitación conocida del MVP, no como bug.
5. Reescritura de la spec con las 3 correcciones bloqueantes y los 7 hallazgos altos
   aplicados; checklist de calidad actualizado para no autoaprobarse en silencio.

**Resultado:** `specs/001-perfil-billeteras/spec.md` reemplazada y
`specs/001-perfil-billeteras/checklists/requirements.md` actualizado, en la rama
`spec/issue-41-perfil-bancos-tarjetas`. Lista para `/speckit-plan` apenas cierren #34 y
#40. Quedan como pendiente de otra sesión (fuera de alcance de esta): corregir
`docs/product/fuentes-promos.md` (dice "~28 bancos", el dato real es 82) y revisar el
uso de "billetera" en `docs/product/requisitos.md` y `docs/architecture/01-data-models.md`
ahora que el perfil declara banco + tarjeta + red, no una billetera genérica. El
subagente `spec-critic` también sumó 2 entradas a su memoria persistente del proyecto
(`.claude/agent-memory/spec-critic/`): el patrón de "clave de join sin definir" y el
de "checklist autoaprobada" (spec-kit marca todo en verde sin revisión real) — quedan
para que la próxima corrida de `spec-critic` los busque de entrada en otras specs.

---

## 2026-10-13 — Mover el motor de recomendación al backend (issues #43, #45, #36, #19, #39, #42)

**Herramienta:** Claude Code (Sonnet 5 / Opus 5), con `gh` CLI.

**Objetivo:** corregir las historias de «¿Con qué pago?» y «Mis topes» para
que el cálculo de la recomendación deje de correr en el dispositivo, y
resolver en cascada las issues que quedaron desactualizadas con esa
decisión.

**Prompts principales:**
1. Pedido de cambiar la pantalla «¿Con qué pago?» de recalcular en cada
   dígito tipeado a un botón explícito que dispare el cálculo en el
   backend, en vez de en vivo en el cliente.
2. Señalamiento del conflicto de esa decisión con reglas ya documentadas
   (ADR-001, RNF-02, "modo avión") antes de aplicar el cambio, y
   confirmación explícita de seguir adelante aceptando el costo de perder
   la garantía de funcionamiento offline para ese flujo.
3. Corrección de una ambigüedad propia en la primera redacción ("el motor
   lo puede ejecutar tanto el dispositivo como la Edge Function"), tras la
   aclaración de que la app no debe tener ninguna lógica de cálculo, ni
   siquiera como fallback — solo el backend.
4. Pedido de revisar si alguna otra issue había quedado inconsistente con
   el cambio (escaneo de los 56 issues abiertos por palabras clave), y
   confirmación de que ninguna estaba ya resuelta antes de tocarlas.
5. Decisión de qué hacer con la issue #42 (sincronizar el corpus al
   dispositivo), que quedó sin objeto: cerrarla y recortar el PR que la
   tocaba a solo la parte todavía válida.

**Resultado:**
- Issue #43 («¿Con qué pago?»): reescrita con el contrato de
  `POST /functions/v1/recomendar` (Edge Function que llama a
  `recomendar()` de `@vuelto/motor`), botón "Simular", manejo explícito de
  sin conexión, y el criterio de que `apps/mobile` no tenga
  `@vuelto/motor` como dependencia.
- Issue #45 («Mis topes»): mismo patrón, con `GET /functions/v1/topes`; se
  avisó a la persona asignada (jeqm0302) con un comentario, porque el
  cambio le reescribe el enfoque de implementación.
- ADR-001: sección "Actualización (13/10/2026)" documentando el cambio sin
  reescribir el registro histórico original.
- RNF-02 (`requisitos.md`): deja de exigir "funciona en modo avión"; pasa
  a exigir que `@vuelto/motor` no tenga dependencias de red propias y que
  la app no lo tenga como dependencia.
- Issues #36, #19 (motor y su épica): se corrigió la frase "corre en el
  celular" / "en el dispositivo y sin red", que había quedado
  contradictoria con el cambio.
- Issue #39 (app base): se sacó el criterio de aceptación que pedía
  importar `@vuelto/motor` en una pantalla de prueba — ya no aplica.
- Issue #42 cerrada: su objetivo completo ("recomendación sin señal")
  quedó obsoleto. El PR #58, que originalmente corregía la ventana de
  sincronización de esa issue, se recortó a solo la política de retención
  de 90 días en `privacidad.md` (lo único que seguía siendo válido);
  `pendientes.md` se actualizó para reflejar que la sincronización quedó
  descartada, no resuelta.
- PR #60 (dos commits — el segundo corrige la ambigüedad "dispositivo o
  Edge Function"), y PR #58 recortado — ambos sin conflictos contra
  `main`.

---

## 2026-10-15 — Auditoría UX del mockup de Stitch y design system

**Herramienta:** Claude Code (Opus 5.5), con el MCP de Google Stitch y las
skills `design:design-critique`, `design:accessibility-review`,
`design:ux-copy` y `stitch-design-taste`.

**Objetivo:** revisar el mockup de Stitch ("Remix of Vuelto App Mobile
Design v2", 7 pantallas) contra los requisitos del producto, definir un
design system propio y regenerar las pantallas sin perder lo que ya
funcionaba.

**Prompts principales:**
1. Conectar el proyecto de Stitch y confirmar que se podían leer las 7
   pantallas (screenshots + HTML).
2. Instalar skills de diseño (`taste-skill`, `expo-native-ui`) y pedir una
   recomendación de cuáles aplicar para mejorar la UX, incluyendo las ya
   instaladas (`apple-design`, `emil-design-eng`, etc.).
3. "Dale, arrancá con la auditoría" → después, "hagamos el design md de
   stitch" y crear 7 pantallas nuevas sin modificar las originales.
4. Objeción: las pantallas nuevas quedaron "demasiado vacías y sin
   personalidad" respecto de las anteriores; pedido de justificarlo o
   recuperar elementos de las originales.
5. Pedido de revisar si tenían demasiado color y llevarlas a la paleta de
   la marca.

**Resultado:**
- `docs/design/auditoria-stitch-v2.md`: auditoría con 8 choques contra
  requisitos (topes sin "≈" ni base — RF-07; medio de pago preseleccionado
  en el ticket — RF-10; "Tope ok" de otro integrante en grupo — RF-19;
  Mercado Pago con topes aunque el MVP solo ingesta MODO; "estrategia
  semanal" fuera de alcance; "OCR 98%"), contrastes medidos (el gris
  secundario `#65786C` y el ámbar no llegaban a 4.5:1) y tabla de copy.
- `docs/design/DESIGN.md`: design system con paleta accesible medida,
  regla de topes estimados como componente, tab bar fija, glosario de
  copy, set único de datos ficticios con cuentas verificadas y lista de
  prohibiciones. Subido a Stitch como design system "Vuelto".
- Pantallas en Stitch (las originales no se tocaron): v3 corrigió las
  reglas pero quedó vacía — error de la IA, que aplicó como reglas del
  producto lo que eran preferencias de estilo. v4 recuperó la personalidad
  de las originales (tarjeta oscura, alcancía, cuenta regresiva, ticket
  dibujado) y la versión sobria de v4 sacó los colores de marca de bancos
  y comercios que había agregado la IA. El DESIGN.md quedó con las dos
  lecciones: "calma no es vacío" y "el color comunica, no decora".
- Skills instaladas a nivel proyecto: las 14 de `leonxlnx/taste-skill` y
  `expo-native-ui` de `expo/skills` (`skills-lock.json`). Se recomendó
  aplicar solo `redesign-existing-projects`, `stitch-design-taste` y, para
  la etapa de código, `expo-native-ui`, `apple-design`, `animate-expo` y
  `emil-design-eng`; el resto apunta a landings web.
- La "estrategia semanal" quedó fuera del MVP por ahora, a pedido del
  usuario.


---

## 2026-10-18 — Contrato de tipos del dominio y arquitectura de la capa externa (issue #33, ADR-009)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI, `curl` contra la
API pública de MODO para verificar datos, `/code-review` (ejes Standards y
Spec en paralelo) y el subagente `rules-guardian`.

**Objetivo:** retomar la implementación priorizando lo que destraba al
resto del Sprint 1. La issue #33 (contrato de tipos) bloquea a #34, #35,
#36 y #48. En el camino, revisar el PR #61 (spec de perfil, issue #41)
porque define parte de esos tipos, y dejar documentada la arquitectura de
las Edge Functions antes de que el equipo empiece a implementarlas.

**Prompts principales:**
1. Relevamiento del estado del proyecto: issues asignadas, dependencias
   entre ellas y blockers, para definir por dónde arrancar.
2. Revisión del PR #61 contra el contrato de tipos de la issue #33, con
   verificación directa contra la API de MODO, y aviso a las issues #51 y
   #35 de que el banco de cada promo se traduce de nombre a id del
   catálogo con comparación normalizada.
3. Revisión del diseño del contrato antes de escribir código: qué venía
   definido por la issue, los RF y el PR #61, y qué se agregaba en esta
   issue. Decisión de tratar las categorías como datos para que una
   categoría nueva de MODO no descarte promos en silencio.
4. Discusión de diseño sobre clases frente a interfaces y funciones, y
   sobre cómo organizar el backend (controller, service, repositorio,
   inyección de dependencias, SOLID), incluyendo cómo funciona la
   autenticación de Supabase y cómo escalaría la arquitectura si el
   producto crece.
5. Decisión de documentar la arquitectura en un ADR referenciado desde
   `CLAUDE.md`, en vez de comentar en cada issue, para que cualquier
   integrante que tome una Edge Function con Claude la siga sin ruido extra.
6. Triage de los hallazgos de la revisión: qué se corrige en esta issue y
   qué se deriva a la issue que corresponde (#36, #38, #51), para no
   adelantar diseño ajeno.

**Resultado:**
- PR #61 aprobado. Comentarios en las issues #51 y #35: las promos de MODO
  solo traen `name_bank`, y hay que traducirlo al UUID del catálogo
  comparando normalizado (minúsculas, sin acentos).
- `packages/motor/src/tipos.ts`: contrato completo, sin campos opcionales.
  Se aparta de la propuesta de la issue en: `Red` con los 9 valores de
  MODO (del PR #61), `CategoriaId = number` (categorías como datos, con la
  lista inicial en `categorias.ts`), `BorradorPromocion` para la salida de
  la ingesta y `nombreParaMostrar` en `Perfil` (ADR-008).
- `publicable.ts`: `CAMPOS_OBLIGATORIOS_PROMO`, `camposFaltantes()` (para
  registrar por qué se descarta un borrador, útil para la issue #53) y
  `esPromocionPublicable()` como guardia de tipo. 11 tests.
- ADR-009 (núcleo funcional, capa imperativa): datos del dominio como
  interfaces, Edge Functions con handler → service → repositorios
  inyectados, sin framework ni contenedor de DI, y etapas de crecimiento
  fuera del MVP. Referenciado desde `CLAUDE.md`.
- `01-data-models.md`: qué es `bancoId`, campos obligatorios, categorías
  como datos y lo que queda fuera de alcance (sucursales, tarjetas
  excluidas). `pendientes.md`: RF-16 resuelto; nuevos pendientes para
  distinguir "sin tope" de "tope no informado" y para validar rangos
  (porcentaje, vigencia) en el esquema del extractor (issue #51).
- Revisión: `rules-guardian` pasó todas las reglas duras. `/code-review`
  cumplió los 5 criterios de aceptación. Se corrigieron una contradicción
  en `01-data-models.md` y varios nombres de tipos. La base del tope
  estimado queda para la issue #36 (reusando el tipo de la issue #38) y el
  fragmento de origen de cada campo, para la issue #51. La jurisdicción de
  la compra no hacía falta en el contrato: la issue #36 ya la fija como
  constante del MVP (CABA/AMBA).
- Se detectó que la definición del subagente `rules-guardian` está
  desactualizada (todavía exige revisión humana antes de publicar promos,
  contra ADR-005); queda para un PR aparte.
- Error de la IA en el proceso: el primer commit incluyó un archivo que no
  estaba en la lista aprobada (un borrado que había quedado en staging).
  Se detectó al verificar el commit y se rehízo antes de subirlo.
- Queda para la issue #34: sumar la tabla `categorias`.


---

## 2026-10-20 — Motor de recomendación: spec, plan e implementación (issue #36)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit (`/speckit-specify`,
`/speckit-plan`, `/speckit-tasks`, `/speckit-implement`), el subagente
`spec-critic` (dos pasadas) y `gh` CLI para leer las issues #36, #37 y #38.

**Objetivo:** implementar el núcleo del producto: dada una compra, decidir
con qué medio de pago conviene pagar y por qué las demás promos no sirven.
Antes de escribir código, cerrar las decisiones de producto que la issue
dejaba abiertas y acordar la frontera con las issues #37 (topes
compartidos) y #38 (estimación de topes).

**Prompts principales:**
1. "Antes de escribir la spec, leé completas las issues #36 y #37 y decime
   dónde termina una y empieza la otra." Así quedó claro que los topes
   semanales y "por compra" ya eran de la #37, y se respetó esa división.
2. "Mostrame qué encontró el revisor de specs y qué proponés para cada
   punto." Después, decisión por decisión:
   - Si el usuario no tiene tarjetas cargadas, que la app se lo pida.
   - Los montos, en centavos.
   - Una compra grande nunca puede gastar más tope del que existe.
   - Si la promo no informa tope, se aplica el porcentaje completo.
3. "No entiendo para qué sirve marcar una compra como estimada: ¿es para
   recomendar, es por si no cargan el ticket? ¿Cómo está pensado en la
   UI?" Revisando las pantallas diseñadas vimos que hoy la app no tiene
   dónde cargar el reintegro real, y se decidió mantener el dato como lo
   proponía la issue #38.
4. "Contá las promos de CABA, Provincia de Buenos Aires y las nacionales;
   las de otras provincias, como Córdoba, no."
5. "Implementalo por etapas y frená al terminar cada una para que revise el
   código antes de seguir."
6. "¿Cómo es eso de que el motor compilado no carga en Deno? ¿Qué es Deno y
   dónde se usa? ¿No sirve importar con `.ts`?" Se eligió escribir los
   imports con `.ts` y que TypeScript los pase a `.js` al compilar.
7. "Corregí lo chico de la revisión de código; el texto del motivo de
   jurisdicción tiene que ser más formal." Lo que la revisión marcó sobre
   cómo se guarda el tope se deja para la issue #37, que va a rehacer esa
   parte.

**Resultado:**
- Quedó documentada la funcionalidad completa en
  `specs/002-motor-recomendar/`: qué tiene que hacer, el plan técnico y 25
  tareas internas.
- El motor ya recomienda. Recibe la compra, las tarjetas del usuario y las
  promos, y devuelve con cuál conviene pagar, las alternativas ordenadas y,
  para cada promo que no sirve, el motivo (por ejemplo, "Hoy no aplica: la
  promo es los sábados").
- Tiene en cuenta el tope que el usuario ya usó en el mes. Si está agotado,
  la promo se descarta y se indica en cuántas compras se basa esa
  estimación.
- Se agregó al modelo de datos la opción de marcar una promo como "de otra
  provincia". Sin eso, una promo válida solo en Córdoba se habría
  recomendado en CABA.
- Pasan 79 tests automáticos, incluido uno que verifica que con 2.000 promos
  la respuesta tarda menos de un segundo.
- Errores de la IA en el proceso:
  - Marcó como completa la lista de control de la spec cuando no lo estaba;
    el revisor encontró una regla que nunca podía fallar.
  - Recomendó resolver los topes "por compra" en esta issue sin haber leído
    antes la issue #37, y lo corrigió al leerla.
  - Uno de los hallazgos del revisor era incorrecto y no se aplicó.
- Se resolvió un pendiente que venía de la issue #32: el motor compilado no
  cargaba fuera de los tests, porque sus archivos se importaban entre sí
  sin extensión. Eso habría hecho fallar la Edge Function de la issue #43,
  que corre en Deno. Ahora los imports llevan `.ts` y TypeScript rechaza
  cualquier import sin extensión, así que el error no puede volver sin que
  el typecheck lo marque.
- La revisión de código (estándares y cumplimiento de la spec), los tests y
  el control de reglas del proyecto no encontraron incumplimientos. Se
  corrigieron cuatro detalles: el monto mínimo ahora también se compara en
  centavos, se sumaron dos pruebas de punta a punta del tope, el motivo de
  jurisdicción pasó a "La promo no es válida en tu jurisdicción" y el
  ADR-009 aclara que las clases de error sí se permiten en el motor.
- Queda para la issue #51: que el extractor marque las promos de otras
  provincias.


---

## 2026-10-22 — Tabla de requisitos bloqueados (PR #69)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** dejar al día la tabla "Requisitos bloqueados por definiciones
pendientes" de `docs/product/requisitos.md`.

**Prompts principales:**
1. "Arreglá el #69."
2. "Verificá si está resuelto el #33; si está resuelto, sumalo."

**Resultado:**
- Al sacar la fila de la constitución (ya resuelta en la 2.0.0) había
  quedado una línea vacía en el medio de la tabla, que la cortaba en dos y
  dejaba afuera la fila de RNF-14. Se borró.
- Se sacó la fila de RF-16: el umbral de campos obligatorios para publicar
  una promo se resolvió en la issue #33 (PR #67, `CAMPOS_OBLIGATORIOS_PROMO`
  en `packages/motor/src/publicable.ts`). La definición de RF-16 sigue en
  la tabla de requisitos; solo dejó de estar bloqueado.

---

## 2026-10-24 — Edge Function de recomendación: spec, plan e implementación del servidor (issue #43)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit (`/speckit-specify`,
`/speckit-plan`, `/speckit-tasks`, `/speckit-implement`), los subagentes
`spec-critic` y `rules-guardian`, la skill `/code-review` (ejes de
estándares y de spec) y `gh` CLI para leer las issues.

**Objetivo:** adelantar la issue #43 (pantalla «¿Con qué pago?») mientras
siguen abiertas las issues de las que depende (#34 esquema de Supabase, #39
app base, #40 login, #41 perfil): escribir la spec completa y construir y
testear la parte del servidor que no necesita la base de datos.

**Prompts principales:**
1. "Escribí la spec de la issue #43 con el endpoint que recomienda del
   lado del servidor, según ADR-001 y ADR-009. Marcá la frontera con las
   issues #36, #37, #41, #44 y #46, y dejá bloqueado lo que depende de
   #34, #39, #40 y #41."
2. "Pasá la spec por `spec-critic` y corregí cada hallazgo. Ojo con
   cualquier filtro que haga el servidor antes del motor: no puede
   duplicar ni esconder reglas del motor."
3. "Definí el contrato HTTP del endpoint, con un código y un cuerpo para
   cada error, y que los registros del servidor no guarden datos del
   usuario."
4. "Implementá la capa del servidor escribiendo primero los tests y con
   repositorios en memoria, sin depender de la base. Cubrí las fechas en
   hora de Argentina, el cambio de mes y el aislamiento entre usuarios."
5. "Revisá los cambios con `rules-guardian` y `/code-review`, y corregí
   lo que encuentren."

**Resultado:**
- Quedó documentada la funcionalidad completa en
  `specs/004-recomendar-pantalla/`: 4 historias de usuario, 30 requisitos,
  el plan técnico, 10 decisiones técnicas, el contrato del endpoint y 42
  tareas. Las tareas que dependen de otras issues quedaron marcadas como
  bloqueadas, con la issue que las bloquea.
- El revisor de specs (`spec-critic`) encontró 13 problemas en la primera
  versión y se corrigieron todos. Los principales:
  - El servidor iba a filtrar las promos "vigentes hoy" antes de pasarlas
    al motor. Eso escondía las promos de otro día de la semana, y el
    usuario no se enteraba de que existían. Ahora el servidor filtra solo
    por rubro y fechas, y el día lo evalúa el motor.
  - No estaba definido qué responde el servidor cuando algo falla. Ahora
    cada caso tiene su código y su mensaje, y la app sabe qué mostrar en
    cada uno.
  - Entrar con la clave pública de la app, sin haber iniciado sesión, no
    tiene que contar como usuario logueado.
  - La pantalla no puede llegar a usuarios reales antes de la issue #37:
    hasta entonces, los topes semanales y "por compra" se calculan como si
    fueran mensuales.
- Ya existe la primera Edge Function del proyecto (`recomendar`, en
  `supabase/functions/`). Recibe la compra que carga el usuario, verifica
  que haya iniciado sesión, valida los datos, junta sus tarjetas, las
  promos del rubro y sus compras del mes, y llama al motor. No agrega
  ninguna regla propia: la recomendación sigue saliendo solo del motor.
- Las piezas comunes (sesión, mensajes de error, validación y acceso a
  datos) quedaron en `supabase/functions/_shared/`, para reusarlas en las
  próximas funciones (#45 topes, #48 tickets).
- El motor ahora comparte su función de fecha con el servidor, para que
  los dos calculen "hoy" con la hora de Argentina. No cambia ninguna regla
  del motor.
- Pasan 34 tests nuevos, que corren sin base de datos ni internet. Entre
  otros, verifican que:
  - el resultado es el mismo que llamar al motor directamente;
  - una consulta a las 22:00 del último día del mes cuenta las compras de
    ese mes y no del siguiente;
  - nunca se mezclan datos de otro usuario;
  - cada error responde lo que dice el contrato;
  - los registros del servidor no guardan datos del usuario.
- El CI ahora también revisa la carpeta `supabase` (lint, tipos y tests).
  Se completó `docs/architecture/02-api-routes.md`, que estaba vacío.
- El control de reglas del proyecto (`rules-guardian`) no encontró
  incumplimientos. La revisión de código encontró dos problemas, ya
  corregidos:
  - Si el servicio de inicio de sesión de Supabase estaba caído, la app
    iba a decir "sesión vencida" y mandar al usuario a loguearse de nuevo,
    lo que no arreglaba nada. Ahora muestra "Probá de nuevo".
  - Un emoji en el nombre del comercio contaba como 2 caracteres.
- Errores de la IA en el proceso:
  - Lanzó un comando de consola que quedó esperando una respuesta y lo
    tuvo que cortar.
  - Las dos primeras corridas de lint y typecheck fallaron por detalles de
    configuración y de tests, y se corrigieron.
  - El caso del inicio de sesión caído no lo previó al escribir el código;
    lo detectó la revisión.
- Queda pendiente:
  - La conexión con la base de datos real y la lista de comercios, que
    dependen de la issue #34.
  - La pantalla en la app, que depende de #39, #40 y #41.
  - Proponer al equipo dos ajustes al ADR-009, que hoy no coinciden con
    cómo quedó el código: el handler vive en su propio archivo y la
    verificación de sesión se inyecta como las demás dependencias
    (motivos en el research, R3 y R4).

---

## 2026-10-25 — Plan y tareas del perfil de bancos y tarjetas (issue #41)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit (`/speckit-plan`,
`/speckit-tasks`) y `gh` CLI para leer las issues #34, #41 y #45.

**Objetivo:** dejar lista la implementación de la issue #41 (perfil: bancos,
tarjetas y redes) mientras siguen abiertas las issues de las que depende
(#34 esquema de Supabase, #39 app base, #40 login). La spec era del 13/10,
anterior a varias decisiones de arquitectura, así que había que cruzarla
con lo decidido después.

**Prompts principales:**
1. "Generá el plan de la spec `specs/001-perfil-billeteras/` cruzándola con
   lo decidido después del 13/10: constitución 2.0.0, ADR-001
   §Actualización, RNF-02, ADR-009 y el contrato de tipos de la issue #33.
   Indicá qué partes quedan bloqueadas por #34, #39 y #40."
2. "Generá las tareas y marcá cada fase bloqueada con la issue que la
   bloquea."
3. "Revisá los artefactos del plan y uní en `plan.md` y `tasks.md` todo lo
   que esté repetido entre archivos."
4. "Releé el plan y las tareas como si tuvieras que implementar la issue sin
   contexto, y completá lo que te haría dudar o perder tiempo."

**Resultado:**
- El plan confirma que la spec sigue vigente y no hubo que cambiarla. Lo
  decidido después se resolvió así:
  - El perfil no necesita Edge Function: la app lee y escribe directo en
    Supabase, y el RLS garantiza que cada usuario vea solo lo suyo
    (ADR-009).
  - La app no puede importar el motor, ni siquiera sus tipos (RNF-02).
    Declara los suyos con los mismos valores, y la base rechaza cualquier
    otro.
  - Se mantiene la lectura del perfil sin conexión. La actualización del
    13/10 sacó del celular el motor y el cálculo, pero no el perfil, que
    solo se muestra.
- Ocho decisiones técnicas, entre ellas:
  - Que no se repita la misma tarjeta lo controla la base, no la pantalla.
    Así también se cubre el caso de dos celulares o un doble toque.
  - Que el perfil no quede vacío lo controla la app. Una regla en la base
    habría impedido borrar la cuenta, y si el perfil igual queda vacío, la
    Edge Function de la issue #43 ya lo detecta.
  - El onboarding se guarda en un solo pedido: entra todo o nada.
  - El buscador filtra los 82 bancos en el celular, sin acentos ni
    mayúsculas, con los bancos frecuentes primero y un orden que no depende
    del idioma del teléfono.
  - Los bancos nunca se borran del catálogo, para que una tarjeta ya
    declarada siempre tenga su banco.
- Quedó una lista de lo que la issue #34 tiene que garantizar en las tablas
  `bancos` y `medios_de_pago`, para coordinarlo con quien la tiene asignada.
- 13 tareas. Las funciones puras (reglas del perfil, buscador y clasificación
  de errores) se pueden hacer con sus tests apenas cierre la #39. Las
  pantallas necesitan además la #34 y la #40.
- Errores de la IA en el proceso:
  - La primera versión del plan repartía el mismo contenido en seis
    archivos: la tabla de medios de pago aparecía descrita tres veces y los
    escenarios de prueba copiaban los de la spec. Se unió todo en `plan.md`
    y `tasks.md`.
  - Al unirlos quedaron huecos para implementar, que se encontraron en una
    segunda lectura:
    - no se decía cómo detectar cada error;
    - Perfil necesitaba bajar el catálogo solo para mostrar el nombre del
      banco;
    - el selector de tarjeta lo usaban dos pantallas y no tenía un archivo
      propio.
- Queda pendiente:
  - Avisar en la issue #34 qué necesita esta feature de las tablas.
  - El catálogo crudo de bancos de MODO que cita un comentario de la #34
    (`docs/product/data/modo-bancos-raw.json`) no está en el repo.

---

## 2026-10-25 — Topes semanales, compartidos y promos acumulables (issue #37)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit (`/speckit-specify`),
el subagente `spec-critic`, `gh` CLI y consultas a la API pública de MODO y
a la página de cada promo para leer su letra chica.

**Objetivo:** completar el cálculo del tope en el motor: que se renueve en
el período real de cada promo (mes, semana o compra), que varias promos
puedan compartir un mismo tope y que las promos acumulables se sumen sobre
la misma compra. Antes de especificar, cerrar las decisiones que la issue
dejaba abiertas, con datos reales de MODO.

**Prompts principales:**
1. "Traete los últimos cambios y arrancá con la issue #37."
2. "Si dos promos del mismo grupo informan montos distintos, dame un
   ejemplo. Si dos promos aplican al mismo comercio, se tiene que aplicar
   la que más da." Se aclaró que el motor compara pesos de ahorro y no
   porcentaje (con tope, un 20% puede devolver más que un 30%), y se
   confirmó ese criterio.
3. "No entendí el escenario de las compras de promos vencidas: mostrame un
   ejemplo. ¿Cuál sería el grupo de una compra?" Con el ejemplo de dos
   promos que comparten tope, una ya vencida, se decidió que la Edge
   Function le pase al motor también las promos de las compras del mes.
4. "¿Hay promociones acumulables realmente en MODO?" Se revisó la letra
   chica de 15 promos de supermercados: 9 se declaran acumulables, 2 no y
   4 no lo dicen. También apareció que el tope más común es semanal y que
   no hay topes compartidos explícitos.
5. "Opción 1 en A y no en B": una promo que se queda sin tope dentro de
   una combinación sigue en ella con $0, y las promos vencidas de un grupo
   cuentan su consumo pero no su monto.
6. "No entendí lo de 'el tope compartido se agota con el 20% en
   supermercados'." Con el ejemplo de dos promos del mismo banco que se
   reparten un tope, se eligió un texto más simple para la que queda en $0:
   "sin tope disponible: lo usa otra promoción de este banco".

**Resultado:**
- Spec en `specs/003-motor-topes-acumulables/`: topes mensuales, semanales
  (de lunes a domingo) y por compra; topes compartidos entre promos de un
  mismo grupo; y promos acumulables sumadas en una sola opción, con el
  detalle de cuánto aporta cada una.
- Cambio de contrato acordado: cada opción de pago pasa a llevar una lista
  de promos aplicadas, cada una con su ahorro, su tope restante y su base.
- Se suma la medición de cobertura de tests al CI (mínimo 90%), como pide
  la issue.
- `spec-critic` no encontró nada bloqueante; se corrigieron 8 detalles,
  entre ellos qué promos cuentan como parte de un grupo y que la Edge
  Function mande las compras desde el lunes de la semana cuando la semana
  empieza en el mes anterior.
- Plan técnico: el cálculo pasa a "saldos" de tope, propios de una promo o
  compartidos por un grupo, que se calculan una sola vez por consulta. Las
  promos de una combinación se reparten el saldo en un orden fijo, así el
  resultado es siempre el mismo. La cobertura se mide con la herramienta de
  Vitest dentro del mismo paso de tests del CI.
- 23 tareas internas en tres etapas con revisión entre cada una: topes
  semanales y por compra; promos acumulables; topes compartidos y cierre.
- Etapa 1: la opción de pago pasó al formato nuevo (lista de promos) sin
  cambiar ningún resultado de la issue #36, y el motor ya distingue topes
  mensuales, semanales (de lunes a domingo, aunque la semana cruce de mes)
  y por compra. Se sumó la medición de cobertura a los tests: da 100% de
  las líneas del motor.
- Etapa 2: las promos acumulables de una misma tarjeta se suman en una sola
  opción, que muestra cuánto aporta cada una y respeta el tope de cada
  promo. Las no acumulables, o las que no lo informan, siguen compitiendo
  por separado.
- Etapa 3: las promos de un mismo grupo comparten un único tope. Lo que se
  gasta con una se descuenta para las otras, aunque la promo con la que se
  compró ya haya vencido. Si dos promos del grupo se suman en una misma
  compra, entre las dos nunca pasan lo que le queda al grupo.
- Cierre: 128 tests en verde y 100% de las líneas del motor cubiertas; lint,
  typecheck y build limpios, y el motor sigue sin dependencias.
- La revisión de código (estándares y cumplimiento de la spec), los tests y
  el control de reglas del proyecto no encontraron incumplimientos. Se
  corrigieron: el texto de la promo que queda en $0, que además ahora solo
  aparece cuando otra promo de la misma opción usó el tope; el desempate
  entre opciones, que compara la lista de promos una por una; un test que
  faltaba (una promo vencida no aporta su período al grupo); y detalles de
  nombres y código repetido. Unificar en un solo lugar la regla de qué promo
  tiene tope queda para la issue #38. Quedan 131 tests en verde.
- Errores de la IA en el proceso: en dos tests escritos antes del código
  puso mal el resultado esperado (el orden de las promos dentro de una
  opción y la causa de descarte de una promo vencida). Los detectó al
  revisarlos contra la spec y los corrigió antes de escribir el código.

---

## 2026-10-26 — Edge Function de recomendación con los topes de la issue #37 (PR #71)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI y el subagente
`rules-guardian`.

**Objetivo:** resolver los conflictos del PR #71 (issue #43) con `main`
después del merge del PR #73 (issue #37), sin romper ninguno de los dos, y
revisar qué issues de la #41, #43, #45, #47 y #56 se pueden avanzar.

**Prompts principales:**
1. "Resolvé los conflictos del PR #71 con `main` en
   `.claude/agent-memory/spec-critic/MEMORY.md`, `.gitignore` y
   `docs/bitacora-prompts.md`, y revisá si alguna de las issues #41, #43,
   #45, #47 y #56 se puede avanzar."
2. "Compará los cambios del PR #73 y del PR #71, quedate con lo mejor de
   cada uno y dejá todo funcionando con la solución más simple."

**Resultado:**
- Los tres conflictos eran de texto y se resolvieron conservando los dos
  lados: las líneas de `.env` y la de `coverage/` en `.gitignore`, las dos
  notas del revisor de specs y las entradas de la bitácora en orden de
  fecha.
- Había un conflicto más que git no marca. La #37 cambió la respuesta del
  motor (cada opción de pago trae ahora una lista de promos) y le pide dos
  cosas nuevas a quien lo llama. Por eso fallaban 4 tests y el typecheck de
  la Edge Function. Se adaptó así:
  - las compras se piden desde el lunes de la semana cuando la semana
    empezó el mes anterior, con la función de fechas del motor, sin
    duplicar el cálculo en el servidor;
  - se le pasan al motor también las promos de las compras registradas
    aunque hayan vencido, para que descuente bien los topes compartidos;
  - se corrigieron los 4 tests y se sumaron 3: semana que cruza de mes,
    tope compartido con una promo vencida y no pedir dos veces la misma
    promo.
- Del PR #73 se adoptó la medición de cobertura con un mínimo de 90%,
  también para la Edge Function, que da 100% de las líneas. Del PR #71 se
  mantuvieron la Edge Function, sus piezas comunes y las specs.
- Se actualizaron la spec, el contrato del endpoint y
  `docs/architecture/02-api-routes.md` con la respuesta nueva. Quedó
  resuelto el requisito que impedía publicar la pantalla hasta que cerrara
  la #37.
- Había dos specs con el número `003`. La de la issue #43 pasó a
  `specs/004-recomendar-pantalla/` y se actualizaron todas sus referencias.
- Lint, typecheck y build limpios, con 131 tests del motor y 37 de la Edge
  Function en verde. `rules-guardian` no encontró incumplimientos.
- Errores de la IA en el proceso: dos scripts de edición fallaron, uno por
  los finales de línea de Windows (CRLF) y otro por las comillas de la
  consola. Se corrigieron con un script en archivo aparte.
- Queda pendiente:
  - Las issues #41, #43, #45, #47 y #56 siguen esperando a #34, #38, #39,
    #40 y #44. La #43 ya no depende de la #37.

---

## 2026-10-26 — Revisión de la Edge Function de recomendación (PR #71) y estimación de topes (issue #38)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI, los subagentes
`test-runner`, `rules-guardian` y `spec-critic`, la revisión de código en
dos ejes (estándares y cumplimiento de la spec) y spec-kit
(`/speckit-specify`).

**Objetivo:** revisar antes de aprobar el PR #71 de jeqm0302, que conecta
el motor con la Edge Function de «¿Con qué pago?», y arrancar la issue #38:
que el motor estime cuánto tope le queda al usuario en cada uno, con su
base, para la pantalla «Mis topes».

**Prompts principales:**
1. "¿El PR #71 está listo para aprobar y mergear? ¿No tiene conflictos?"
   No tenía conflictos y el CI estaba en verde, pero faltaba revisarlo. Se
   pidió revisarlo antes de aprobar.
2. "Publicá el comentario y aprobá el PR, pero en vez de 'todo bien,
   apruebo' poné 'aprobado'."
3. "Arrancá con la issue #38." Al comparar la issue con el diseño de la
   pantalla aparecieron diferencias, y se decidió seguir el diseño.
4. "Para el filtro por tarjetas, ¿se puede hacer parametrizable, por si se
   quiere usar sin la información del perfil?" Se hizo opcional, dejando
   escrito para qué sirve.
5. "1a, 2 y 3a": respetar la regla del 20% para "queda poco" aunque un
   ejemplo del diseño no la cumpla, que cada pantalla ponga sus etiquetas y
   mostrar "menos de $100" cuando queda casi nada.

**Resultado:**
- PR #71 revisado: 168 tests en verde, sin violaciones de las reglas del
  proyecto y sin errores de lógica. Cumple las dos condiciones que el motor
  le pide a la Edge Function. Se aprobó con un comentario de 7 pendientes
  que no bloquean (documentación desactualizada, el código de error cuando
  el usuario no tiene tarjetas, dos tests de casos borde y un chequeo de
  Deno en el CI). La función todavía no lee la base de datos: eso queda para
  la issue #34.
- Spec de la issue #38 en `specs/005-motor-estimar-topes/`: una estimación
  por cada tope que se va gastando, solo de promos vigentes que sirven para
  las tarjetas del usuario, con su base y los textos del diseño
  ("≈$6.500", "según 3 compras de octubre", "queda poco", "vuelve el
  1/11", "Sin compras registradas este mes: todavía no podemos estimar
  cuánto te queda.").
- Se suma a la issue #38 lo que quedó pendiente de la revisión de la issue
  #37: dejar en un solo lugar la regla de qué tipo de tope tiene cada promo.
- `spec-critic` encontró dos bloqueantes: un criterio que pedía reproducir
  textos del diseño que se contradicen entre sí, y etiquetas sin dueño
  claro. Se corrigieron junto con los demás hallazgos.
- Error del diseño detectado: un ejemplo de `DESIGN.md` marca "queda poco"
  con el 29% de tope restante, contra su propia regla del 20%.
- Plan técnico: la estimación reutiliza los saldos de la issue #37, una
  función nueva deja en un solo lugar la regla de qué tipo de tope tiene
  cada promo, y los textos se arman con los montos exactos para que el
  redondeo de la cifra no cambie el estado del tope.
- 13 tareas internas en dos etapas con revisión entre ellas: unificar la
  regla del tope y estimar cada saldo; después, los textos y el cierre.
- Etapa 1: la regla de qué tipo de tope tiene cada promo quedó en una sola
  función que usa todo el motor, sin cambiar ningún resultado de las issues
  anteriores. El motor ya devuelve, para cada tope que se va gastando, cuánto
  es, cuánto se usó, cuánto queda, en qué compras se basa, hasta cuándo dura
  y con qué tarjetas del usuario se usa.
- Etapa 2: el motor arma los textos de cada tope como los pide el diseño:
  la cifra con "≈" y redondeada hacia abajo, "según 3 compras de octubre",
  "queda poco", "vuelve el 1/11" y el aviso de que sin compras todavía no se
  puede estimar. Ningún texto muestra una cifra sin su base.
- Cierre: 168 tests en verde, 99,5% de las líneas del motor cubiertas;
  lint, typecheck y build limpios, y el motor sigue sin dependencias.
- La revisión de código (estándares y cumplimiento de la spec), los tests y
  el control de reglas del proyecto no encontraron incumplimientos. Se
  corrigieron detalles: dos funciones de fecha con el mismo nombre y distinto
  formato, código repetido, números sin nombre, un posible empate en el orden
  de los topes y cuatro tests de casos borde que faltaban. Quedan 172 tests en
  verde.
- Error de la IA en el proceso: al unificar la regla del tope, el primer
  diseño hacía que una promo de un grupo sin monto informado dejara de
  aportar sus compras al grupo. Se detectó al leer el código antes de
  escribirlo y se ajustó el diseño.

---

## 2026-10-26 — Pendientes de la revisión del PR #71 (issue #43)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI y Deno.

**Objetivo:** resolver los 7 pendientes no bloqueantes que dejó el
compañero al aprobar el PR #71.

**Prompts principales:**
1. "Mirá lo que aprobó mi compañero y lo que comentó. En base a eso,
   resolvé todas las indicaciones del comentario. No subas nada ni hagas
   un merge hasta que yo lo apruebe."
2. "Velo bien y decime si cumple con todo esto."

**Resultado:**
- Perfil sin medios de pago responde 422 en vez de 409, el código acordado
  en la issue #36. Se cambió en el código, los tests, la spec, el contrato
  (también en lo que muestra la pantalla), el plan del perfil (#41) y
  `docs/architecture/02-api-routes.md`.
- `tasks.md`, `plan.md` y `research.md` de la spec 004 describen la versión
  posterior a la #37: se exportan `fechaArgentina` e `inicioDelPeriodo`, las
  compras se piden desde el día 1 del mes o el lunes de la semana y el
  autenticador lanza un error propio si Supabase Auth no responde.
- ADR-009 suma una sección «Actualización»: el handler vive en
  `handler.ts`, separado de `index.ts`, y la autenticación es la interfaz
  `Autenticador` con la clase `AutenticadorSupabase`.
- `CLAUDE.md` ya no marca el workspace `supabase` como reservado.
- El CI suma el job `deno-check`, que chequea los `index.ts` de las Edge
  Functions (quedaban fuera de `tsc`, ESLint y la cobertura).
- 3 tests nuevos: una compra registrada sin promo (`promocionId: null`) y
  un pedido sin comercio, en el servicio y en el handler. 131 tests del
  motor y 40 de la Edge Function en verde, 100% de líneas cubiertas.
- Se corrigió la descripción del PR (la spec es la `004`, y son las compras
  del período, no del mes).
- Errores de la IA en el proceso: un test nuevo no compilaba porque la base
  del tope puede ser `null`; lo detectó el typecheck y se corrigió.
- Queda pendiente: la #43 sigue abierta hasta que existan las tablas (#34)
  y la pantalla (#39, #40, #41).

---

## 2026-10-16/17 — App mobile base y las 18 pantallas (issue #39)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit, `spec-critic`,
Stitch MCP y las skills `vercel-react-native-skills`, `expo-native-ui` e
`impeccable` (piso de craft e `ios.md`).

**Objetivo:** crear `apps/mobile` (issue #39) e implementar las 18
pantallas de Stitch v5 conectadas entre sí, aplicando las correcciones de
`docs/design/auditoria-pantallas-v5.md`.

**Prompts principales:**
1. Pedido completo: leer CLAUDE.md, DESIGN.md, la auditoría, la issue #39 y
   los ADR 002, 007 y 008; seguir ADR-007 (specify → spec-critic → plan →
   tasks → implement); traer las 18 pantallas de Stitch al scratchpad;
   Expo Router con tab bar Inicio · Comprar · Topes · Perfil; tema en un
   solo archivo; Hanken Grotesk; `<Icon>` por plataforma; datos de ejemplo
   detrás de `src/data/`; correcciones P1 y P2 obligatorias.
2. Cuatro decisiones del PO antes de implementar: un solo PR con un commit
   por fase; PATCH 2.0.1 de la constitución (monto opcional); excepción al
   Principio II para un servidor simulado aislado; instalar Xcode para el
   simulador.
3. "Intentar nuevamente" tras una interrupción de la sesión.

**Resultado:**
- `specs/006-app-mobile-pantallas/`: spec, plan, research, data-model,
  contratos, quickstart y 56 tareas. `spec-critic` encontró 3 bloqueantes:
  el monto opcional chocaba con la letra del Principio I, la cámara estándar
  de Expo escribe la foto al cache (se sacó la cámara de esta versión) y el
  botón "Usar Galicia" no tenía comportamiento definido (pasó a abrir
  Revisá tu compra en modo recomendación).
- Constitución 2.0.1: una compra concreta es el comercio elegido; el monto
  refina el estimado.
- `apps/mobile`: Expo SDK 58, tema de tokens con lint y test contra hex
  sueltos, solo modo claro, capa de datos con 17 tests de reglas (≈ y
  base, ADR-008, cuentas que cierran), y las 18 pantallas.
- Ajustes de coherencia de datos: el 15/10/2026 es jueves, así que "hoy
  miércoles" pasó al 14/10; el umbral de "Queda poco" pasó a 30% para que
  Santander (29%) cierre con su estado; el ejemplo de grupo ya no nombra la
  tarjeta de Lucía (ADR-008 §3).
- Docs: `docs/architecture/03-frontend.md` completo, contrato en
  `02-api-routes.md` y DESIGN.md actualizado con las reglas corregidas.
- Lección: Stitch HTML sirvió para copy y estructura; varias correcciones
  (tarjeta oscura en todas las pantallas, total de topes, fechas de 2024)
  venían del diseño, no de la implementación.

**Continuación (2026-10-27):**
1. "como hago lo de xcode?": se guió al usuario para aceptar la licencia y
   seleccionar Xcode (`sudo` no lo puede correr la IA).
2. Al traer `main` aparecieron la Edge Function `recomendar` (#43) y la spec
   004 con botón "Simular" y monto obligatorio. El PO decidió mantener la
   respuesta en un toque y adaptar la capa de datos al contrato real. Se abrió
   la issue #75 (monto opcional en la Edge Function y alinear la spec 004).
3. Verificación en el iOS Simulator (iPhone 17, iOS 27), con capturas de las
   18 pantallas en `docs/design/capturas-app/` y una pasada con el texto más
   grande de accesibilidad.

**Resultado de la continuación:**
- El simulador encontró cuatro bugs que la prueba en web no mostraba: el
  onboarding abría el sheet de cuenta como primera pantalla, el formSheet con
  detents no pintaba un ScrollView, el aviso de confirmación quedaba debajo del
  stack nativo y, con el texto más grande, se cortaban palabras al medio.
  Los cuatro se corrigieron y se volvieron a verificar.
- `rules-guardian`: sin bloqueantes; 10 hallazgos corregidos (bases en el
  grupo, rubro inventado, texto del ticket). `/code-review`: sin violaciones
  duras; se unificaron textos de base y catálogo de rubros, y la spec quedó
  alineada con lo que hace la app.
- La spec se renumeró a 006 (002 ya era del motor en `main`).

---

## 2026-10-27 — Explicar por qué se recomienda cada medio de pago (issue #46)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** que cada recomendación y cada promo descartada digan con
claridad por qué, con los textos del diseño, y dejarle a la pantalla los
datos para armar el "¿por qué no X?". Es una issue chica: va sin spec-kit.

**Prompts principales:**
1. "Tenemos que trabajar en las issues #46, #48, #10 y #55. Fijate si hay
   alguna que podamos ir tomando." Las issues #48, #10 y #55 están
   bloqueadas por tareas de otros compañeros; se arrancó con la issue #46,
   solo la parte del motor, porque la pantalla depende de las issues #43 y
   #39.
2. "Hacé las tres cosas como las proponés": que la recomendación diga
   cuánto tope queda después de la compra y en qué se basa, en el mismo
   texto; que los descartes usen el tono del diseño, sin el "Descartada:"
   de la issue; y que cada descarte diga a qué medios de pago del usuario
   le servía la promo.
3. "¿Existe alguna promo con tope de $0?" No existe en la realidad: solo
   puede venir de un error del extractor. "Arreglalo en el origen: si
   aparece, es un error y no hay que tomarla como promoción."
4. "Avanzá con los arreglos de la revisión y sumalos a la bitácora."

**Resultado:**
- La recomendación ahora dice, por ejemplo, "20% en supermercados los
  miércoles · te quedan ≈$1.600 de tope, según 3 compras de octubre". Si no
  hay compras registradas no da cifra, y si la compra usa todo el tope lo
  avisa.
- Los descartes dicen, por ejemplo, "Hoy no aplica, la promo es los
  sábados" o "Tope agotado este mes, según 2 compras".
- Cada descarte trae los medios de pago del usuario a los que aplicaba la
  promo, así la pantalla muestra "¿por qué no X?" sin calcular nada.
- Una promo con tope de $0 o negativo ya no se publica: la regla de
  publicación la toma como un error de lectura.
- Se actualizó el ejemplo del contrato de la Edge Function (spec 004).
- La revisión de código no encontró incumplimientos de las reglas; se
  ajustaron nombres, un comentario y un caso que faltaba testear. 192
  tests del motor y 40 de la Edge Function en verde.
- Queda pendiente: la pantalla del "¿por qué no X?" (issue #43) y avisar
  en la issue #51 que el extractor no publique topes de $0.

---

## 2026-11-01 — Estado de issues y versiones; motor en la app con Redux (ADR-010)

**Herramienta:** Claude Code (Sonnet 5.5), con la CLI `gh`.

**Objetivo:** resumir el avance (issues, milestones, PRs) y repartir lo que
falta; después, documentar el cambio de arquitectura para que la recomendación
se recalcule en vivo en la app.

**Prompts principales:**
1. "Haceme un resumen de cómo venimos en cuanto a issues, versiones, y qué nos
   falta por hacer, así nos dividimos"
2. "ok dale, con prioridades primero (de última asignáme lo de supabase a mí
   también…). Y recordá crear un issue que diga mejorar la UX, asignada a mí"
3. "ah en alguna de las issues habría que poner uno de los detalles técnicos
   que charlamos: […] implementar Redux […] mientras vamos cargando el monto va
   a ir reloadeando el medio de pago más conveniente"
4. "[…] la constitución lo veníamos hablando cuando no habíamos hecho un
   análisis muy intensivo […] Lo que sí puedes hacer es, si querés un PR,
   aclarando todo esto, poniendo unas nuevas decisiones de diseño […] la
   lógica de negocio, o la mayoría de lo que se pueda, directamente en la app"

**Resultado:**
- Resumen y reparto por prioridad; las issues #9 y #34 (Supabase) pasaron a
  Joaquín y se creó la #79 («Mejorar la UX»). El detalle técnico de Redux quedó
  como comentario de la #43.
- Se propuso al PO una opción 1 (debounce más llamada a `recomendar`) y una
  opción 2 (motor en la app). El PO eligió la 2: es lo que hace posible el
  cálculo en vivo y sin señal, y Redux resuelve el estado del cliente, que fue
  la razón por la que el 13/10 se movió el cálculo al servidor.
- ADR-010 (supera la Actualización del 13/10 de ADR-001), constitución 3.0.0
  (MAJOR, Principio II), RNF-02, `CLAUDE.md`, `rules-guardian`, arquitectura,
  privacidad y pendientes alineados; notas en las specs 004 y 006.
- Alcance acordado del PR: **solo documentación y decisiones**. El código
  (Redux, motor en la app, sincronización) llega con las issues del plan de
  ADR-010.
- Riesgos que quedaron anotados y sin resolver: el tamaño del corpus frente al
  tope de AsyncStorage en Android y la resolución de `@vuelto/motor` en Metro.

---

## 2026-11-01 — Esquema inicial de Supabase con RLS (issue #34)

**Herramienta:** Claude Code (Sonnet 5.5) con spec-kit, `spec-critic`,
`rules-guardian`, `test-runner`, `/code-review` y la skill
`supabase-postgres-best-practices`.

**Objetivo:** las tablas base de Supabase, cada una con su RLS en la misma
migración, más los requisitos del ADR-010 §4 que la issue no dice: promociones
con `actualizada_en` (trigger) para sincronizar solo lo nuevo, lectura para
autenticados y escritura solo de la service role.

**Prompts principales:**
1. Pedido con la issue #34, el ADR-010 §4, el modelo de datos y los tipos del
   motor, y el flujo de la constitución para issues M: specify, `spec-critic`,
   plan, tareas, implement, `/code-review`, `test-runner` y `rules-guardian`.
2. Requisitos extra: `actualizada_en` con trigger, test de RLS (A no lee
   compras de B; un autenticado no inserta en `promociones`), `db reset`
   limpio, sin columna de imagen de ticket y sin borrar `recomendar`.

**Resultado:**
- Spec 007 con 25 requisitos. `spec-critic` encontró 5 decisiones abiertas;
  se resolvieron con defaults que quedan para confirmar en el PR: un medio de
  pago con compras no se borra; una captura referenciada no se borra; las
  promociones se dan de baja (`dada_de_baja_en`), no se borran; los comercios
  se comparan sin mayúsculas ni espacios de más; forma de `capturas_crudas`.
- 7 migraciones, `seed.sql` y 4 suites pgTAP (129 pruebas). Una FK compuesta
  `(user_id, medio_de_pago_id)` impide usar el medio de pago de otro usuario,
  porque una FK simple no aplica RLS.
- Las pruebas encontraron un error real: la service role no tenía privilegios
  sobre las tablas nuevas; se agregó el `grant` explícito. Se comprobó además
  que las pruebas fallan si se rompe una policy a propósito.
- `/code-review` y `rules-guardian`: sin violaciones duras. Se aplicó el
  `revoke execute` de las funciones auxiliares; el resto fueron decisiones de
  juicio o columnas que el tipo `Compra` pide.
- El seed solo trae a Galicia con id real de MODO; el resto del catálogo de
  bancos lo carga la ingesta. El job de CI `supabase-rls` no se corrió todavía
  en GitHub.

---

## 2026-11-01 — Motor en la app y store de Redux (issue #81)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit, `spec-critic`, `/code-review`,
`test-runner`, `rules-guardian`, el simulador de iOS y el navegador integrado.

**Objetivo:** pasos 1 y 2 del plan de ADR-010: que la app calcule la
recomendación y los topes con `@vuelto/motor` sobre un store de Redux, para que
la recomendación cambie mientras se tipea el monto, sin red.

**Prompts principales:**
1. "Issue #81, siguiendo docs/decisions/010-motor-en-la-app-y-redux.md (plan,
   pasos 1 y 2) y la constitución 3.0.0 […] Empezá por lo que más riesgo tiene y
   verificalo antes de seguir: que Metro resuelva @vuelto/motor (paquete
   compilado a dist/) dentro del monorepo, en Expo Go, en la web y en el build
   preview de EAS. Si no resuelve, proponeme la solución antes de elegirla."
2. "Después: borrar servidor-simulado.ts y que api.recomendar use el motor real
   sobre fixtures.ts; Redux Toolkit con los slices sesion, perfil, corpus,
   compras, simulacion y contactos; selectRecomendacion y selectTopes con
   createSelector; `ahora` como valor del store […] La recomendación NO se
   guarda en el store ni en AsyncStorage."
3. Elección del PO ante la propuesta: `prepare` en el motor (en vez de resolver
   el código fuente con una condición de Metro) y un solo build de EAS al final.

**Resultado:**
- **Riesgo de Metro, medido primero**: con `dist/` el motor se empaqueta en iOS,
  Android y web sin `metro.config.js`; sin `dist/` (checkout limpio, como EAS y
  el CI) falla. Se propusieron dos salidas y el PO eligió `"prepare": "npm run
  build"` en `packages/motor` (research R1 de la spec 008).
- Spec 008 con `spec-critic`: las cifras de los escenarios coincidían con el
  motor, pero faltaban el mapeo de los fixtures a la forma del motor, el
  instante exacto del reloj (mediodía de Argentina, para que la zona no cambie
  el día) y en qué slice vive `ahora` (`sesion`). Se corrigieron antes del plan.
- Paso 1 (commit propio): `fixtures.ts` con la forma del motor, `calculo.ts`
  (motor → vista) y el grupo evaluado con el motor por integrante; se borró
  `servidor-simulado.ts`. Cambio de comportamiento aceptado: "queda poco" pasa
  del 30% del mock al 20% del motor (Santander, $2.300 de $8.000, queda
  "disponible").
- Paso 2: seis slices con solo datos de entrada; `selectRecomendacion` y
  `selectTopes` con `createSelector`; persistencia propia (listener) de perfil,
  corpus, compras y cuenta, con validación por parte y migración de
  `vuelto.perfil.v1`; `useReloj` escribe `ahora`. Se borraron `sesion.ts` y
  `perfil-local.ts`.
- Al mergear `main` (PR #77, issue #46) el motor pasó a incluir el tope y la
  base en el `motivo` y los medios en cada `Descarte`: la vista muestra solo
  "qué da" la promo en el título (la cifra y la base van aparte) y la spec se
  renumeró a 008 (007 ya era el esquema de Supabase).
- Tests: 136 en la app (cálculo, reducers, selectores con memoización y reloj,
  persistencia sin nada derivado ni compras de otro período).
- Verificado en la web: al tipear 1-0-0-0-0 la tarjeta cambia en cada tecla, sin
  ningún pedido de red; guardar la compra baja el tope de Galicia a ≈$4.500
  según 4 compras, y sigue ahí después de recargar. En lo guardado hay solo
  datos de entrada.
- Verificado en el simulador de iOS (Expo Go): el tipeo cambia la cifra en
  cada tecla; guardar recalcula la misma pantalla y Topes; al reabrir la app
  sigue la compra y la simulación arranca vacía. Capturas en el PR #86 y en
  `specs/008-motor-app-redux/capturas/`. Build `preview` de EAS en verde.
- `rules-guardian`: sin bloqueantes; se corrigió que al disco llegaran compras
  de períodos anteriores (privacidad.md).
- `/code-review`: sin violaciones duras. Se aplicaron las fechas del motor en vez
  de duplicarlas (el motor solo suma exports), el desfase horario en un único
  lugar, y la spec y el contrato quedaron alineados con el código.

---

## 2026-11-02 — Registrar una compra: borrar, promo quitable y cola de subida (issue #44, spec 010)

**Herramienta:** Claude Code (Sonnet 5.5), con spec-kit, `spec-critic`, `rules-guardian` y
`test-runner`; Supabase local con Docker para probar el esquema.

**Objetivo:** cerrar lo que faltaba de la issue #44 sobre el store de Redux (#81) y el esquema
de Supabase (#34) ya mergeados. La captura local de la compra ya existía; faltaban borrar,
la promo aplicada visible y quitable, y subir lo registrado a la cuenta aunque no haya señal.

**Prompts principales:**
1. «Issue #44: registrar una compra aceptando la recomendación ("Pagué con esto", origen
   excepcion) o cargándola a mano (origen manual). […] se sube a Supabase cuando hay red y
   queda en cola si no. Una compra sin confirmar no modifica ningún tope. Flujo spec-kit para
   issues M y rules-guardian antes del PR.» (con la nota de que #43, #40, #41 y #42 no estaban)
2. Mensaje de la sesión coordinadora: renumerar la spec de 009 a 010 para no chocar con la de #42.

**Resultado:**
- `spec-critic` encontró 5 bloqueantes en la primera spec (la promo del corpus de ejemplo y el
  medio Mercado Pago no se pueden subir nunca; a quién pertenece la cola; borrar durante un
  envío; qué error es transitorio). Todos se resolvieron en la spec antes de planificar.
- Borrar una compra (hoja de confirmación, no `Alert`, que no anda en la web); «Mis compras» lista
  todo el período de topes.
- Cola de operaciones en un slice aparte (`vuelto.cola.v1`), escrita antes que `compras`, con
  estados, dueño, compactación y un solo vaciado a la vez. La subida real queda **desconectada**
  (`Extra.subida = null`) hasta #40, #41 y #42.
- Un hallazgo al probar el cierre de la app entre escrituras: anular un guardado con su borrado
  dentro del mismo paso dejaba una compra sin operación; se separó `compactar` de `encolarBorrado`.
- Probado contra un Supabase local con el cliente real: `upsert` con `ignoreDuplicates` no duplica,
  borrar dos veces es éxito y los inválidos dan `23514` y `23503`. Se sumó un pgTAP con esos casos.
- Verificado a mano en el navegador: borrar, quitar la promo y que «Te devolvieron» no cambie.
  **No** se probó en el simulador de iOS.
- Coordinación con la sesión de #42, que proponía `pendientes` dentro de `EstadoCompras`: se le
  respondió con una nota (cola aparte + `aplicarPendientes`) y un mensaje.

---

## 2026-11-01 — Login y registro con Supabase Auth (issue #40)

**Herramienta:** Claude Code (Sonnet 5.5), con la CLI `gh`, el simulador de iOS y un
Supabase local.

**Objetivo:** email y contraseña en `apps/mobile`. Se empezó sobre `sesion.ts`
porque el store de Redux (#81) no estaba mergeado; al llegar #81 a `main` el
usuario pasó al slice `sesion`.

**Prompts principales:**
1. "Issue #40: login y registro con email y contraseña con Supabase Auth en
   apps/mobile. Es chica: sin spec-kit, pero con /code-review, test-runner y
   rules-guardian. Tiene que convivir con el store de Redux (#81) […] Probalo en
   el simulador con un usuario de prueba que crees en el Supabase local o de dev
   (nunca uses credenciales reales mías)."

**Resultado:**
- `lib/auth.ts` (validación, errores en español por `code`, con tests),
  `data/auth.ts` (thunks: sesión persistida y `SIGNED_OUT`), pantallas `login` y
  `registro` y cierre de sesión en Perfil. Toda la app queda detrás de la sesión
  y el usuario nuevo sin medios va al onboarding.
- Merge con #81: `sesion.usuario` y `sesion.authLista` (en memoria) reemplazan
  a `sesion.cuenta`, que era el viejo «guardar perfil» y se persistía; los
  tokens los guarda el cliente de Supabase. Cerrar sesión o una sesión vencida
  despachan `sesionCerrada`.
- Decisión que tomó el código y conviene revisar: la issue pide la app detrás
  de la sesión, así que desaparece el modo invitado de la spec 006 («Ahora no»,
  email sin contraseña, «Continuar con Apple»).
- Probado contra un Supabase local con usuarios de prueba, en web y en el
  simulador de iOS (Expo Go): registro, onboarding, sesión que sobrevive a
  matar y reabrir la app, cerrar sesión (vuelve a Bienvenida y borra el perfil
  del dispositivo), contraseña incorrecta y login. Esa prueba fue antes del
  merge con #81; después se repitió solo lo automático (tests, lint, typecheck). En el simulador hubo que
  tocar la tecla `@` a mano: el inyector de texto la deformaba.
- Revisiones: `test-runner`, `rules-guardian` y `/code-review` sin hallazgos
  graves; se corrigieron un fragmento sobrante en Perfil y un helper duplicado.

---

## 2026-11-02 — Perfil: plan alineado con ADR-010 y piezas base (issue #41)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit (plan y tareas de la
spec 001) y `gh` CLI.

**Objetivo:** actualizar el plan de la #41, escrito el 25/10, con ADR-010 y
con lo que dejó la #34 en `main`, e implementar lo que no depende de la #81
(store de Redux) ni de la #40 (sesión).

**Prompts principales:**
1. "Actualizá `plan.md` y `tasks.md` de `specs/001-perfil-billeteras/` con
   ADR-010 y con las tablas reales de la #34. Marcá qué fases quedan
   bloqueadas y por qué issue. La spec no cambia."
2. "Implementá test-first las fases que no dependen de la #81 ni de la #40:
   modelo, buscador de bancos, acceso a Supabase con el cliente por
   parámetro y el selector de banco, tipo y red. No conectes las pantallas:
   eso lo reescribe la #81."
3. "Corré lint, typecheck, test y build, y abrí el PR sin cerrar la issue."

**Resultado:**
- Plan y tareas actualizados:
  - El perfil vive en el slice `perfil` de Redux, que lo persiste: se cayó
    el cache propio de la feature (decisión 6).
  - `Red` y `TipoTarjeta` se declaran con los valores del motor hasta que la
    #81 sume `@vuelto/motor`; un test compara las dos listas (decisión 2).
  - Perfil vacío: lo detecta el motor con `PerfilSinMediosError`, ya no la
    Edge Function (decisión 4).
  - Nueva decisión 9: `on_hub_list` es `boolean | null`, porque la tabla
    `bancos` no lo tiene. Nunca se inventa un valor.
  - Las fases 2b y 3 (conectar onboarding y Perfil) quedan bloqueadas por la
    #81 y la #40.
- Código en `apps/mobile/src/perfil/` (`modelo.ts`, `buscar-bancos.ts`,
  `datos.ts`) y `components/selector-medio.tsx`. 33 tests nuevos.
- Lo que encontró el plan al cruzarse con la #34:
  - la tabla `bancos` no tiene `imagen` ni `on_hub_list`, así que US3
    (bancos frecuentes primero) no se cumple con datos reales;
  - las columnas son `user_id` y `creado_en`, no `usuario_id` y `creado`.
- Errores de la IA en el proceso: el primer intento de editar el plan con un
  script falló por las comillas en la terminal; se reescribió el archivo
  entero.
- Queda pendiente:
  - Conectar el onboarding y Perfil (T008 a T011) cuando cierren la #81 y la
    #40.
  - Migración que sume `on_hub_list` (y `imagen`) a `bancos`, y que la
    ingesta lo cargue.
  - El selector no se probó en pantalla: todavía no lo usa ninguna.

---

## 2026-11-02 — Sincronizar el corpus y las compras del período (issue #42)

**Herramienta:** Claude Code (Sonnet 5.5), con spec-kit, `spec-critic`, `rules-guardian` y un Supabase local
en Docker para verificar las consultas.

**Objetivo:** implementar la issue #42 (reabierta tras ADR-010): que la app baje el corpus de promos y las
compras del período al store de Redux y siga funcionando sin señal.

**Prompts principales:**
1. "Implementá la issue #42 […] Primero medí […] y decidime con números si va en AsyncStorage […] Implementá la
   sincronización al store […] No inventes un store ni una base de mentira para destrabarte, y no midas el corpus
   con datos inventados"
2. (`/speckit-specify` → `spec-critic` → `/speckit-plan` → `/speckit-tasks` con la issue y las restricciones)

**Resultado:**
- `spec-critic` encontró 4 bloqueantes: marca sin margen de relectura, bajas que borraban el consumo de los topes
  compartidos, mezcla con el corpus de ejemplo (vigente hasta el 31/12) y reloj de ejemplo en la primera
  sincronización. Se reescribió la spec antes de planificar.
- Verificado contra un Supabase local aislado (puertos 563xx): el cursor `(actualizada_en, id)` no pierde los
  empates; `neq.otra_provincia` solo excluye las filas con jurisdicción `null` (hay que usar `or(is.null, neq)`);
  `supabase-js` no tiene `.and()` y dos `.or()` repetidos se combinan con AND.
- Decisiones que se apartan del texto de la issue, para que las apruebe el PO: la ventana de compras es el período
  (el más temprano entre mes y semana), no "los últimos N días del mes"; el corpus va en su propia clave de
  AsyncStorage.
- La medición del tamaño del corpus **no se hizo con datos reales** (#35 está abierta): queda el instrumento
  (`npm run medir:corpus`) y una proyección rotulada con promos de ejemplo (2.000 promos ≈ 880 KB).
- Sin `tsx` instalado, el medidor se corre con Vitest (sin dependencias nuevas).
- La prueba manual en modo avión queda bloqueada por #40 (login), #35 (corpus) y #41 (medios en la base).

---

## 2026-11-01/02 — Integración de PRs, análisis de ADR-010 y monto opcional en el motor (issue #75)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** destrabar los PRs pendientes (#77, #83, #84), revisar qué
issues propias se pueden cerrar o arrancar dentro de ADR-010 e implementar
la que no tiene dependencias (#75). Es una issue chica: va sin spec-kit.

**Prompts principales:**
1. "El PR #77 tiene conflicto con `main` en `docs/bitacora-prompts.md`.
   Resolvelo sin borrar ni reescribir ninguna entrada: dejá las de las dos
   ramas en orden de fecha, con el separador de siempre. Mostrame la
   solución antes de aplicarla y no mergees a `main`."
2. "Mergeá el PR #77 y actualizá `main`. Después resumime los PRs #83 y #84:
   qué hacen, si chocan con `main` o entre ellos y si cumplen las reglas de
   `CLAUDE.md`. No los mergees hasta que lo apruebe."
3. "Revisá criterio por criterio si las issues #41, #43 y #45 se pueden
   cerrar con lo que hay en `main`, y qué las bloquea."
4. "Leé completos el ADR-010 y el PR #80 y cruzalos con las issues
   abiertas: qué se puede arrancar ya, qué está bloqueado y qué quedó
   desactualizado."
5. "Implementá la #75 en el motor (`monto: number | null`) con los criterios
   de la issue y sus tests. Si la issue no define un caso, decidilo y
   avisame. No subas nada hasta que lo apruebe."

**Resultado:**
- PR #77: el conflicto era de dos entradas agregadas en el mismo lugar. Se
  dejaron las tres (#39, #46 y ADR-010) por fecha, sin perder ninguna línea.
  Mergeado con el CI en verde.
- PRs #83 (secrets, cierra #9) y #84 (esquema con RLS, cierra #34):
  mergeados, sin conflictos y con el CI de `main` en verde, incluido el job
  `supabase-rls`. Se aceptaron las 5 decisiones abiertas de la spec 007.
- Ninguna de las issues #41, #43 y #45 se puede cerrar: las tres dependen de
  la #81 (motor en la app y store de Redux). La #75 no depende de nada y la
  #43 la necesita.
- #75 implementada:
  - Sin monto, el ahorro es $0 y se muestra el tope disponible antes de la
    compra, con su base. Con cero compras registradas no hay cifra.
  - Orden sin monto: mayor porcentaje (las acumulables suman los suyos) y
    después mayor tope disponible; una promo sin tope informado va antes.
  - Decisión propia, aprobada: una promo con compra mínima no se descarta
    sin monto; el motivo avisa "pide una compra mínima de $X".
  - Con monto, el motor no cambia. La Edge Function `recomendar` no se tocó
    (ADR-010 §5).
  - 13 tests nuevos; 205 del motor y 40 de la Edge Function en verde.
    Contrato de la spec 002 y `01-data-models.md` actualizados.
- Errores de la IA en el proceso:
  - Dijo primero que a la #41 solo la bloqueaba el login (#40). Al leer
    ADR-010 se corrigió: el perfil pasa a Redux, así que también depende de
    la #81.
  - El lint y el typecheck fallaron al principio por un `node_modules`
    desactualizado, no por el cambio; se resolvió con `npm ci`.
- Queda pendiente:
  - `theme.test.ts` de la app falla solo en Windows: arma las rutas con `/`.
    En el CI (Linux) pasa.
  - El ADR-010 sigue en estado «propuesto» y nombra las tablas en singular;
    en la base quedaron en plural.
  - Sumar la #81 como dependencia en la #41 y la #44, y aclarar en la #45
    que el comentario sobre la Edge Function de topes quedó superado.
  - El plan de la #41 (`specs/001-perfil-billeteras/`) es anterior a
    ADR-010: dice que la app no importa el motor y no usa Redux.

---

## 2026-11-03 — Mis topes: tocar un tope muestra sus compras (issue #45)

**Herramienta:** Claude Code (Opus 5.5), con `test-runner`, `rules-guardian`, `/code-review`, un Supabase
local aislado (puertos 573xx) y el navegador integrado.

**Objetivo:** el único criterio pendiente de la #45: "Tocar un tope muestra las compras que lo consumieron".
Es S: sin spec-kit.

**Prompts principales:**
1. "Selector memoizado en apps/mobile/src/store/selectores.ts que, dado un tope (promo o grupo de tope
   compartido), devuelva las compras del período que lo consumieron. Debe salir de lo mismo que usa
   estimarTopes del motor; si el motor no expone qué compras consumió cada tope, NO dupliques la lógica en la
   app: proponé el cambio mínimo en @vuelto/motor y avisame antes de tocarlo. […]"
2. "ok" (aprobación del cambio en el motor)

**Resultado:**
- El motor no exponía las compras de cada saldo, y la app no podía derivarlas sin repetir su lógica: un grupo
  cuenta las compras de miembros **vencidos** (que no están en `promocionIds`) y su período depende de los
  miembros. Se propuso y aprobó `compraIds` en `EstimacionTope`, que se llena en el mismo loop que
  `base.comprasRegistradas` (mismo largo, orden `compararIds`). `BaseEstimacion` y `recomendar()` no cambian.
  Contrato y modelo de datos de la spec 005 actualizados.
- App: `selectComprasDeTope(state, clave)` sale de `selectTopes` y solo cruza esos ids con `compras.lista`.
  `TopeDetalle` es tocable y lleva a `/tope/[clave]`, que muestra el tope con su base, las promos de un tope
  compartido y las compras (con `CompraRow`, que permite borrarlas).
- `/code-review` y `rules-guardian` encontraron un caso: una compra con un medio fuera del catálogo contaba en
  la base pero no se podía pintar, y la lista contradecía el "según N compras". Primero se avisó aparte; al
  mergear #100 (que muestra esas compras como "medio que sacaste de tu perfil") el aviso sobró y se sacó: la
  lista ahora siempre coincide con la base. También se tipó la clave del tope y el test la usa.
- Verificado a mano en la web con un usuario de prueba y con Supabase apagado (sin red): registrar una compra
  pasa el tope a "según 4 compras" y la suma a la lista; borrarla desde la pantalla del tope vuelve a 3, y el
  estado sobrevive a recargar. Para eso hubo que apagar el REST de Supabase antes del login: la base local no
  tiene promos y sus bancos son UUID, no los ids de la app (#41), así que el corpus de ejemplo solo queda si la
  sincronización falla. El corpus de ejemplo no tiene topes compartidos: la agrupación se verificó solo con
  tests. **No** se probó en el simulador de iOS.
- Visto al pasar: `CompraRow` corta los nombres de comercio a 375 px ("Farmaci/ty"), también en «Mis compras».
## 2026-11-03 — Fila de compra legible a 375 px

**Herramienta:** Claude Code (Opus 5.5 / Sonnet 5.5), navegador integrado con `mobile-web`.

**Objetivo:** que `CompraRow` no parta el nombre del comercio a mitad de palabra
y se lea bien a 375 px, también con texto grande, sin cambiar lo que muestra.

**Prompts principales:**
1. «Arreglar el layout de `compra-row.tsx` a 375 px (Farmaci/ty, medio de pago en tres líneas), verificar con capturas antes y después.»

**Resultado:**
- Reproducido en «Mis compras» con viewport mobile. Causa: la columna derecha
  (monto + reintegro) y el botón de borrar le dejaban poco ancho al bloque central.
- Fila reorganizada: renglón 1 comercio + monto, renglón 2 medio de pago, renglón 3
  origen (y marca de subida) + reintegro, que envuelve si no entra. Mismo contenido y
  misma etiqueta de accesibilidad.
- Verificado con texto escalado a 1,5× en el navegador. Lint, typecheck y tests en verde.
- Errores de la IA: el primer intento dejó el medio de pago en tres líneas; se movió el
  reintegro al renglón del origen.
## 2026-11-02 — Corpus de promociones sembrado a mano desde MODO (issue #35, parte de Supermercados y Farmacias)

**Herramienta:** Claude Code (Sonnet 5.5), con spec-kit, el agente `spec-critic`, la CLI `gh`,
el navegador integrado, Docker (Postgres y PostgREST de Supabase) y la API pública de MODO.

**Objetivo:** dejar listo el corpus real de las categorías 1 y 4 para la demo con la ingesta
apagada, y las herramientas para armarlo, validarlo y cargarlo. Spec `specs/011-corpus-promociones-seed/`.

**Prompts principales:**
1. "Mi parte es la de spazos32, ¿con qué podemos avanzar?" (con la tabla de reparto por prioridad).
2. "Fijate que hubo un par de PR, decime si la parte que tengo que hacer yo está bloqueada por algo
   que falte." → #9 y #34 ya estaban mergeadas; quedaban cuatro huecos del esquema.
3. "Sí, pull y #35", con tres decisiones: resolver `skills-lock.json` con la versión de `main`;
   las promos sembradas llevan `fuente = 'manual'`; el corpus incluye solo CABA/AMBA.
4. Dos decisiones más en el camino: una promo que no aclara dónde rige se guarda con
   `jurisdiccion = null` (se trata como global); un tope que ni el detalle ni la letra chica
   informan queda `monto = null`.
5. "Avanzá con eso pero no hagas ningún PR todavía" y, por tandas, "Sí, Phase 4", "Sí, Phase 6" y
   "Sí, documentos".

**Resultado:**
- Spec, plan, investigación, modelo de datos, contrato, quickstart y 56 tareas. `spec-critic` encontró
  2 bloqueantes (de dónde sale la letra chica y la regla de jurisdicción) y 9 hallazgos altos; todos
  se resolvieron o quedaron como decisión escrita.
- **Hallazgo clave:** MODO sí tiene un endpoint de detalle por promo
  (`GET /promos/api/rewards/v2/benefit/<slug>`) con los legales, el tope estructurado, el monto
  mínimo, el canal y los bancos por id. Una lectura anterior («no existe») era un error de búsqueda.
- Workspace `ingesta/` con el cliente de MODO (User-Agent `VueltoBot (UADE)`, pausa de al menos 1 s,
  reintentos), el mapeo del detalle a borrador por código (sin ningún modelo de lenguaje), el validador,
  los ids UUID v5, la traducción de banco con alias, `resaltar` (marca frases de la letra chica sin
  interpretarlas), el generador de SQL y fixtures, la carga remota idempotente y el reporte de cobertura.
  El motor solo suma el export de `normalizar`.
- Relevamiento real (2026-11-02): 171 promos vigentes (117 y 54). Los datos reales corrigieron el
  diseño varias veces: `physical-card`, `all`, `reset_by: promo`, `limits: null`, la red
  `patagonia_365`, la categoría 15 y que «Exclusivo con» es exclusividad de banco y no el alcance del
  tope. 12 promos multibanco generan 258 de las 408 entradas candidatas.
- Hallazgos para el pitch (`docs/product/corpus-semilla.md`, `alcance-mvp.md`): Coto, Carrefour,
  Jumbo, Disco, Vea, Día y La Anónima tienen 0 promos vigentes; 21 promos que MODO lista como
  vigentes tienen una fecha de fin ya pasada en su letra chica; 121 de las 171 exigen pagar con MODO.
- Verificado con la imagen de Postgres de Supabase y PostgREST locales: las 7 migraciones, el seed,
  82 bancos y 408 promos reales de prueba cargan sin violar ningún `check`; la carga remota con el
  cliente real de `supabase-js` es idempotente (segunda carga sin cambios, `actualizada_en` quieto),
  da de baja y reactiva. La versión original de `rls.test.sql` falla justo las 2 aserciones que se
  ajustaron cuando hay corpus cargado.
- Lo que hizo el código y conviene revisar: un tope diario no se aproxima (se propone
  excluir como `tope_no_representable`, ver abajo); las redes que el contrato no tiene se ignoran con una nota; se partieron las
  promos multibanco en una entrada por banco; `montoMinimo` y `canal` no exigen fragmento de la letra
  chica porque salen de campos estructurados.
- **Errores propios corregidos con los tests:** el relevamiento abortaba entero ante un 500
  transitorio de MODO; el parser de argumentos tomaba el valor de una bandera suelta; el `dist/` del
  motor estaba desactualizado y Node no veía `normalizar`; dos mensajes ambiguos y una regex al revés.
- **Revisiones (`/code-review` con sus dos ejes, `test-runner` y `rules-guardian`).** No hubo violaciones
  duras de las reglas del proyecto. Encontraron defectos reales que se corrigieron con tests primero:
  `corpus:relevar` y `corpus:borrador` resolvían la carpeta de crudos contra el directorio actual y
  rompían con `npm run … -w ingesta` (el comando que documenté); las claves de `Object.prototype`
  (`constructor`, `toString`) pasaban como día o período válido; el validador lanzaba con un
  `exclusiones.json` malformado; la convivencia con la ingesta comparaba el `fuente_id` exacto y no el
  slug; `mapear.ts` leía la letra chica contra lo que decía la spec (la nota de fecha pasó a
  `corpus:borrador`); la alarma «transversal» se disparaba antes del filtro por dueño; `nivel_de_cliente`
  y el contraste del nombre de banco estaban en la spec pero no en el pipeline; y la verificación de
  desfase del generador no estaba en ningún gate (ahora es un test sobre los archivos reales). También
  se unificó la lista de columnas de `promociones` (estaba repetida en 8 lugares), se movieron los
  helpers duplicados a `crudo.ts` y `args.ts` y se quitó un ciclo de tipos.
- **Errores propios de esta etapa:** afirmé que los comandos documentados andaban cuando solo había
  probado `node ingesta/src/corpus/…` desde la raíz; y los scripts de edición que pasé por shell
  perdieron un nivel de barras invertidas (una regex quedó con caracteres de control y otra sin
  escapar), lo que se detectó con los propios tests y se corrigió con las herramientas de edición.
- **Decisión del equipo (tope diario):** `rules-guardian` señaló que cargar el tope diario (`reset_by =
  day`, 4 promos) como «por compra» puede sobrestimar el tope restante. El equipo decidió excluirlo: se
  propone como `tope_no_representable`, igual que el tope «para toda la promo». Con los crudos reales
  quedan 159 promos con 399 entradas candidatas y 12 exclusiones propuestas.
- **No verificado:** `supabase db reset` con la CLI (lo corre el job `supabase-rls` del CI; se probó el
  equivalente con la imagen de Postgres de Supabase, incluidas las cinco pruebas pgTAP), Node 22 (solo
  Node 24.14) y la revisión humana de las promos, que es lo que falta.

---

## 2026-11-03 — Review de los PR #92 y #93 y sus correcciones (issue #35)

**Herramienta:** Claude Code (Opus 5.5).

**Objetivo:** auditar los PR del corpus sembrado a mano (#92: spec 011 y workspace `ingesta`; #93:
relevamiento de MODO) y aplicar las correcciones del review.

**Prompts principales:**
1. "hace una auditoria y review de estos PR" (#92 y #93)
2. "podrias mandar directamente las correcciones y subirlas al PR?"

**Resultado:**
- Review publicado en los dos PR después de correr lint, typecheck, los tests de `ingesta`,
  `corpus:generar -- --verificar` y `corpus:cobertura`, y de cruzar las cifras de `corpus-semilla.md` con
  los 171 crudos.
- **Convivencia con MODO:** la carga remota salteaba una manual que ya existía como `modo` activa, pero
  no la daba de baja si seguía en el archivo: quedaban las dos activas. Ahora la da de baja, también si
  es una partida (`slug#b-…`), y el contrato de #51 dice que compara por slug, no por `fuente_id`.
- **Tope doble:** una promo con tope por período y además tope por transacción se cargaba solo con el
  primero (el segundo quedaba en una nota). `Tope` guarda uno solo, y quedarse con el del período
  sobrestima el reintegro de una compra grande: se propone como `tope_no_representable`, como el
  diario. Hoy ningún crudo tiene los dos.
- `CLAUDE.md` aclara que los scripts `corpus:*` piden Node ≥ 22.18.
- Quedaron sin cambiar, a propósito: el índice de bancos que se arma por llamada (barato; lo puede
  resolver #51), la detección de nivel de cliente por título (la cubre la revisión humana) y la cita
  «ADR-005 §Consecuencias», que el repo ya usa así en `requisitos.md`. La carga por lotes sin
  transacción ya estaba documentada en el contrato (M13): el review se equivocó al marcarlo.

---

## 2026-11-03 — El relevamiento leía una sola sección de MODO (issue #35)

**Herramienta:** Claude Code (Opus 5.5), con el navegador integrado para ver qué pide la web de MODO.

**Objetivo:** corregir de dónde lee las promos `corpus:relevar`, después de que el equipo marcara que no podía
ser que Coto, Jumbo, Disco, Vea y Día no tuvieran ninguna promo vigente.

**Prompts principales:**
1. "NO PUEDE SER que no haya promociones de los supermercados que marco el #93, son los principales que suelen
   aparecer casi siempre. Eso significa que el #92 esta mal hecho"
2. "Sí, arrancá por ahí" (corregir primero de dónde se leen las promos)

**Resultado:**
- La sospecha era correcta. Abriendo www.modo.com.ar/promos y mirando sus pedidos de red: la web arma la
  página con un contenedor de seis secciones (carrusel, destacadas, supermercados, exclusivas online,
  financiación y más promos), cada una pedida a `/v2/slots`. El relevamiento leía solo «más promos» con el
  endpoint anterior (`/slots`). Las promos de noviembre de Coto (25% los martes), Jumbo, Disco, Vea, Día y La
  Anónima están en carrusel, destacadas y supermercados, no en «más promos».
- `modo.ts` lee el contenedor activo, sus secciones y cada sección página por página; `relevar.ts` filtra
  vigentes, reintegros y categoría con los campos de la tarjeta nueva, y cuenta una vez la promo que aparece
  en varias secciones. `crudo.ts` lee comercio y banco de la tarjeta nueva y de la anterior.
- Al regenerar #93 apareció el caso inverso: 4 promos vigentes según su detalle (farmacias para jubilados
  del BNA, Grupo Farmacity con Hipotecario, Lácteos El Puente con Macro) que la web no muestra en ninguna
  sección pero el listado anterior sí. El relevamiento usa los dos listados y junta por slug o id.
- Las conclusiones de #93 sobre supermercados quedan inválidas: hay que volver a relevar.
- **Error de la sesión anterior:** en el review de #92/#93 verifiqué que las cifras de los documentos
  coincidieran con los crudos, pero no que los crudos estuvieran completos.

---

## 2026-11-03 — Las promos nunca se cargan a mano: ingesta automática diaria (issue #35, ADR-011)

**Herramienta:** Claude Code (Opus 5.5).

**Objetivo:** reemplazar el corpus sembrado a mano de #92 por una ingesta automática que publique las promos
de MODO todos los días, sin nadie en el medio.

**Prompts principales:**
1. "Las promos NUNCA se cargan a mano, es un error de decision y es inaceptable, las promos son cargadas
   automaticamente cada cierto tiempo, o cada vez que cambien."
2. Respuestas a las preguntas de diseño: sin revisión humana; GitHub Actions programado; una vez por día;
   rehacer #92 hacia lo automático.
3. "Sí, avanzá" (sobre el plan: qué se borra, qué se reutiliza y cómo se publica).

**Resultado:**
- `ingesta/src/corpus/ingestar.ts`: lista MODO (todas las secciones de la web más el listado anterior, las 13
  categorías), baja el detalle de cada promo vigente y el catálogo de bancos, mapea por código, valida y
  publica en Supabase: capturas crudas (solo si cambiaron), promos `modo` con su captura, y bajas.
- `.github/workflows/ingesta.yml`: todos los días a las 06:00 ART y a mano desde Actions.
- Descartes automáticos con motivo (vencida, tope diario o por toda la promo, nivel de cliente, más de tres
  categorías, formato desconocido, no publicable). Resguardos: no da de baja una promo cuyo detalle falló y no
  escribe nada si publicaría menos de la mitad de las activas.
- Decisión de la sesión: una promo de varios bancos se guarda una vez por banco, pero las partes comparten un
  solo tope (`modo:<slug>`), para no prometer un tope por banco.
- Se borró lo manual: `promociones.json`, exclusiones y grupos de tope, `corpus:borrador`, `corpus:generar`,
  `corpus:cobertura`, `corpus:relevar`, el seed de promociones y las fixtures del motor. ADR-011 reemplaza la
  consecuencia de ADR-005 sobre sembrar a mano.
- Lo que no hace todavía: leer la letra chica (#51) ni decir **cómo pagar** (QR/NFC de MODO, tarjeta física u
  online), que es el próximo paso.

---

## 2026-11-02 — Perfil: onboarding y Perfil conectados a Supabase (issue #41, fases 2b y 3)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** cerrar las fases 2b y 3 de la spec 001 ahora que la #81 (Redux) y
la #40 (sesión) están en `main`, y antes revisar que nada contradiga ADR-010.

**Prompts principales:**
1. "Analizá #80 (ADR-010) y decime si hay algún cambio; si no, comenzá con las
   fases 2b y 3."
2. Ante el hallazgo de abajo, el PO eligió la opción A: el slice guarda el medio
   completo.

**Resultado:**
- Hallazgo: el slice `perfil` guardaba solo ids del catálogo de ejemplo y el
  motor, las vistas y las compras se apoyaban en ellos. Un medio real de
  Supabase (UUID, banco de MODO) no se hubiera recomendado nunca.
- `perfil.medios` pasa a ser la lista de `medios_de_pago` tal como la devuelve
  Supabase (`id`, `bancoId`, `nombreBanco`, `tipo`, `red`). El motor la usa
  directo (`medioDelMotor`) y las pantallas arman el nombre con `medioVista`
  ("Galicia Visa crédito", "Crédito · Banco Galicia"). Sin catálogo aparte.
- Los datos de ejemplo pasan a la misma forma (`mediosGuardados`), con los
  mismos ids: las compras de ejemplo siguen coincidiendo y un test comprueba que
  los textos no cambiaron. Lo guardado con ids viejos se migra una vez.
- Thunks en `store/perfil-remoto.ts` (`leerMedios`, `confirmarMedios`,
  `agregarMedio`, `sacarMedio`, `leerBancos`) sobre `perfil/datos.ts`, inyectado
  en el store (`Extra.perfilRemoto`). Estado de la lectura (`carga`) en el
  slice, sin persistir.
- Onboarding: buscador de bancos, tipo y red; nada se guarda hasta «Confirmar»,
  que manda todo en un pedido. Pestañas: si el celular no tiene medios, esperan
  la lectura de Supabase y, si tampoco hay, mandan al onboarding.
- Perfil: lista del slice, agregar, sacar (nunca el último) y modo solo lectura
  sin conexión.
- `Red` y `TipoTarjeta` salen del motor (T012).
- Una compra con un medio que se sacó del perfil se sigue mostrando ("Medio que
  sacaste de tu perfil"); antes desaparecía de «Mis compras».
- Verificación: lint, typecheck, build y tests en verde (motor 192, app 222,
  supabase 40). No se probó en Expo Go ni en el simulador.
- Queda pendiente:
  - T013: `rules-guardian`, `/code-review` y `test-runner`, y el PR.
  - El seed de `bancos` tiene solo Galicia: los ~28 bancos los carga la ingesta
    (#35), y faltan `imagen` y `on_hub_list` (US3).
  - Un usuario que confirma sus medios y cierra la app antes de terminar el
    onboarding, al volver salta comercios y primera respuesta (sus medios ya
    están en Supabase).

---

## 2026-11-02 — Perfil: comercios habituales (issue #47)

**Herramienta:** Claude Code (Opus 5.5).

**Objetivo:** que el usuario marque los comercios donde compra seguido y los
elija con un toque en «¿Con qué pago?». Issue chica: sin spec-kit.

**Prompts principales:**
1. "Adelantá mis tickets" → se propuso #47 porque #41 la destrabó.
2. "#47, terminalo y subilo."

**Resultado:**
- `perfil.comercios` pasa de ids del catálogo de ejemplo a las filas de
  `comercios_habituales` (`{ id, nombre }`). Lo guardado con ids viejos se migra
  con el nombre del catálogo.
- `perfil/datos.ts` suma leer, confirmar (un solo insert), agregar y sacar, sin
  mandar `user_id`. Thunks en `store/perfil-remoto.ts`; se leen al entrar, junto
  con los medios. Si falla la lectura no se avisa: son opcionales (RF-02).
- Repetidos: mismo criterio que el índice único de la base (sin mayúsculas ni
  espacios de más; los acentos cuentan). Un repetido no llega a Supabase.
- Onboarding: «Continuar» guarda los elegidos en un pedido; «Saltar» no guarda
  nada; si falla, se puede saltear.
- Perfil: lista con quitar, y agregar con autocompletar del catálogo o el nombre
  escrito a mano. Uno del catálogo abre su pantalla; uno escrito a mano no
  (no tiene rubro).
- «¿Con qué pago?»: los habituales reemplazan a los frecuentes de ejemplo como
  accesos rápidos (`selectComerciosFrecuentes`), armados por nombre.
- Verificación: lint, typecheck, build y tests en verde (app 450, motor 192,
  supabase 40). No se probó en Expo Go.

**Ajustes del 2026-11-03** (después de integrar main con #41 cerrada, #92 y #93;
prompts: "Terminemos el otro que tengo asignado", "sigue los pasos para los
arreglos y haz la opción A"):
- rules-guardian sin hallazgos; `/code-review` marcó que los comercios no seguían
  los cuidados que #41 dejó para los medios. Se alinearon: las escrituras pasan
  por `escribir` (cambio de cuenta, sin conexión → solo lectura), `leerComercios`
  descarta una lectura que se cruzó con una escritura (contador propio por
  lista), `sacarComercio` verifica la fila borrada y Perfil edita solo con
  `carga === "lista"`.
- Onboarding: los repetidos se comparan con `comercioRepetido` («coto» = «Coto»)
  y un duplicado muestra el mensaje de comercios, no el de tarjetas.
- Opción A (elegida por el usuario): un habitual escrito a mano se puede tocar en
  Inicio y avisa «No conocemos promos para …» en vez de quedar en blanco.
  Asignarle categoría queda para #43.
- Limitación conocida: el autocompletar sale del catálogo de ejemplo (12
  comercios), no del corpus real de MODO; queda pendiente para #43.
- Segunda pasada de revisiones (prompt: "Arreglalo y subilo"): rules-guardian
  sin hallazgos. Se ajustó que en el onboarding un comercio ya guardado no se
  desmarque (se saca desde Perfil), que `comercioPorNombre` use el mismo criterio
  de repetidos que la base, que uno escrito a mano no sea un botón que no hace
  nada en Perfil y que el onboarding tenga su propia acción del slice
  (`comerciosConfirmados`).
- Verificación: lint, typecheck, build y tests en verde (motor 213, app 469,
  supabase 40, ingesta 274). No se probó en Expo Go.

---

## 2026-11-03 — "Queda poco" al 30% del tope, como pide el diseño

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** alinear el motor con el diseño nuevo de la app: un tope pasa
a "queda poco" con el 30% o menos, no con el 20%.

**Prompts principales:**
1. "Analizá el PR #76 y fijate si nuestro motor encaja con eso. ¿Podés
   mirar también las imágenes?" Se revisaron las capturas de la app y el
   código que traduce la respuesta del motor. Aparecieron cuatro choques;
   uno era que el diseño subió "queda poco" al 30% y el motor seguía en 20%.
2. "Traete los últimos cambios del proyecto: ya debería estar el cambio de
   que el motor corre en la app con Redux." Ya estaba (ADR-010 y los PRs
   de la app de Joaquín), y el motor seguía en 20%.
3. "Hacé el cambio al 30%."

**Resultado:**
- El motor marca "queda poco" con el 30% del tope o menos. El ejemplo de
  Santander del diseño ($2.300 de $8.000) ahora sale bien, y deja de ser el
  error que se había anotado en la issue #38.
- Se actualizaron los tests del motor, la spec 005 y un test de la app que
  esperaba el 20%. 193 tests del motor, 378 de la app y 40 de la Edge
  Function en verde.

---

## 2026-11-03 — La pantalla muestra el porqué de cada medio de pago (issue #46)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** terminar la issue #46 ahora que existe la pantalla, y hacer
los arreglos chicos que quedaron del monto opcional (PR #87, de jeqm0302).

**Prompts principales:**
1. "Revisemos el PR #87: ¿qué toca y afecta algo de lo que veníamos
   charlando?" Ya estaba mergeado. Toca los textos del motor de la issue
   #46, y el aviso nuevo de compra mínima se perdía porque la app corta el
   texto del motor en el " · ".
2. "¿Podemos hacer nosotros los arreglos chicos después de aprobarlo? ¿Bajo
   qué issue?" Bajo la issue #46, que sigue abierta.
3. "Revisá la pantalla." Mostraba el motivo y las otras tarjetas, pero no
   las tarjetas sin ninguna promo, y podía mostrar promos de bancos que el
   usuario no tiene.
4. "Avanzá así": si una tarjeta ya es una opción, no repetir sus descartes;
   si tiene dos promos descartadas, mostrar las dos.

**Resultado:**
- El motor manda, por cada promo, el texto de qué da y de qué período es su
  tope. La app deja de cortar los textos del motor, así el aviso de compra
  mínima llega al usuario y un tope semanal ya no dice "de octubre".
- La app le pasa al motor el monto vacío, no un 0: sin monto, las opciones
  se ordenan por porcentaje y las promos con compra mínima no se descartan.
- En "Otras opciones", cada tarjeta del usuario dice por qué no conviene, o
  "Sin promo para esta compra". Ya no aparecen promos de bancos que no
  tenés, ni la tarjeta recomendada repetida.
- Dentro de una opción con varias promos acumulables, van por porcentaje.
- Se actualizaron los contratos y las specs 005 y 008. Las revisiones de
  código no encontraron incumplimientos de reglas; se ajustaron nombres,
  una conversión repetida y un lugar que deducía el período leyendo un
  texto. 211 tests del motor, 385 de la app y 40 de la Edge Function en
  verde.

---

## 2026-11-03 — PR #98 al día con main (conflictos con el perfil del PR #100)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** que el PR #98 se pueda mergear después de que entró a `main` el
perfil con los medios guardados del usuario (PR #100).

**Prompts principales:**
1. "Traete los últimos cambios al repo."
2. "Revisás mi PR 98, que al parecer tenía conflictos con lo que está ahora en main?"

**Resultado:**
- Chocaban tres archivos. En el cálculo de la app, el PR #98 había borrado la
  lista de promociones que servía para adivinar el banco, y el PR #100 la había
  adaptado a los medios del perfil. Quedó borrada, como quería el PR #98, y la
  pantalla usa los medios que guardó el usuario, como quería el PR #100.
- Ahora "Sin promo para esta compra" aparece para los medios reales del perfil
  del usuario, no para los de ejemplo.
- En la bitácora quedaron las dos entradas, en orden de fecha.
- Tests en verde: 213 del motor, 447 de la app, 40 de la Edge Function y 274
  de la ingesta. Lint y typecheck en verde.

---

## 2026-11-03 — «¿Con qué pago?» sin monto, con el motor en la app (issue #43)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI, el navegador integrado
(`expo start --web`) y subagentes (`/code-review`, `test-runner`,
`rules-guardian`).

**Objetivo:** cerrar lo que faltaba de la #43 una vez mergeada la #75 (PR #87,
`monto: null` en el motor). Es XS/S: va sin spec-kit.

**Prompts principales:**
1. "Leé CLAUDE.md, el ADR-010 y la issue #43. Trabajá en un branch nuevo desde
   main (con #87 ya mergeado). Falta: `recomendarSeguro` sin el parche
   `pedido.monto ?? 0`, pasando `null` al motor; el `MontoInput` de
   `comercio/[id].tsx` siempre visible; verificar a mano cada criterio de
   aceptación (dígito por dígito, inspector de red, modo avión, sin promo,
   alternativas, «Pagué con esto»); test del selector contra `recomendar()`
   directo. Después `/code-review`, `test-runner` y `rules-guardian`. PR con
   «Closes #43» y entrada en la bitácora. Decime qué criterio no pudiste
   verificar."

**Resultado:**
- La IA frenó antes de empezar: el PR #87 todavía no estaba mergeado (en
  `main`, `monto` seguía siendo `number`). Se esperó a que el PO lo mergeara.
- `recomendarSeguro` pasa el pedido tal cual: sin monto, el motor recibe
  `null`, ordena por porcentaje y tope y no descarta por compra mínima.
- `queDa` conservaba el aviso «pide una compra mínima de $X» que el motor
  agrega sin monto. Al traer `main` quedó de más: con la #46 la razón sale de
  `textoPromo` del motor (`razonDe`), que ya trae el aviso y no depende de
  cortar el texto. Se tomó la versión de `main`.
- El campo de monto se ve siempre, también sin promo; ahí no muestra el texto
  "te decimos cuánto te devuelven", porque el monto no cambia la respuesta.
- Tests nuevos: el selector con monto 10.000, 2.500 y `null` llama a
  `recomendar()` con los mismos argumentos que una llamada directa armada
  aparte y da lo mismo; compra mínima sin monto.
- Verificación a mano en la web, con un usuario de prueba en un Supabase
  local:
  - Al elegir Coto aparece la recomendación sin monto: tope ≈$6.500 según 3
    compras de octubre.
  - Tipeando 10000 dígito por dígito, el tope después de la compra pasa por
    $6.500, $6.498, $6.480 y $4.500, y queda «Te devuelven ≈$2.000».
  - Ningún request de red al tipear (inspector de red).
  - Sin red (`fetch` y XHR bloqueados y Metro apagado): YPF, Farmacity y Coto
    siguen funcionando y «Usar Galicia» lleva a «Revisá tu compra» en modo
    excepción, con cero intentos de red.
  - No se probó en el simulador ni con modo avión real: no había simulador
    booteado ni Expo Go instalado.
- `rules-guardian`: sin violaciones. `/code-review` (estándares): sin
  violaciones duras. La deuda que marcó (`queDa` dependía del texto del
  motivo) desapareció al tomar `razonDe` de `main`.
- `/code-review` (spec) marcó criterios de la #43 que el código todavía no
  cumple: elegir categoría, presencial/online, autocompletar desde el corpus,
  descartadas plegadas (DESIGN.md §6 pide lo contrario: visibles), el botón
  dice «Usar Galicia» y no «Pagué con esto» (DESIGN.md §5) y la fecha de
  sincronización no aparece en la pantalla del comercio.
- Decisión del PO: el PR #95 queda con «Refs #43» y no cierra la issue
  hasta resolver esos criterios.
- Conflictos con `main` (#46, #97, #98, #100): `calculo.ts`, `contracts.ts` y
  `vista-recomendacion.ts` quedaron como en `main`, que ya pasaba `null` al
  motor. El test del selector se adaptó al perfil con medios guardados
  (`mediosConfirmados`). En la bitácora quedaron todas las entradas, en orden.
## 2026-11-03 — Perfil: `on_hub_list` y logo en `bancos` (issue #41)

**Herramienta:** Claude Code (Sonnet 5.5), sesión lanzada desde la revisión del PR #88, con `supabase` CLI.

**Objetivo:** cerrar los pendientes que dejó el review del PR #88: que `bancos` tenga `on_hub_list` y el
logo, y que el slice `perfil` guarde lo que devuelve `perfil/datos.ts`.

**Prompts principales:**
1. "Sumá `on_hub_list` e `imagen` a `bancos` con su test pgTAP y hacé que `leerBancos` los pida."
2. "Reconciliá el slice `perfil` (hoy `medios: string[]`) con `MedioDePago`, sin conectar pantallas."
3. "Resolvé los conflictos del PR contra `main`."

**Resultado:**
- Migración `20261103000008_bancos_hub.sql`: `on_hub_list boolean` y `logo_url text`, ambos nullables
  (RLS y permisos sin cambios). El seed local los carga desde `docs/product/data/modo-bancos-raw.json`
  (32 bancos en el hub de 82). `leerBancos` pide `on_hub_list`.
- Error de la IA: la columna se llamó `imagen` y el test de estructura de RNF-06 ("ninguna columna
  guarda la imagen de un ticket") falló; se renombró `logo_url` en vez de aflojar el test.
- El slice `perfil` (`mediosGuardados`) se descartó al resolver los conflictos: mientras tanto el PR #100
  ya había dejado `medios: MedioGuardado[]` y las pantallas conectadas, con la misma idea. Se tomó la
  versión de `main` para todo `apps/mobile/src/store/`.
- Verificado: lint, typecheck y tests de los 4 workspaces; `supabase db reset` y `supabase test db`
  (165 tests) en un Supabase local con puertos propios.
- Queda pendiente: la ingesta no carga `on_hub_list` ni `logo_url` (`publicar.ts` escribe `id` y
  `nombre`); en el proyecto alojado quedan `null` hasta que se haga.

## 2026-11-10 — Revisión del flujo de gasto compartido

**Herramienta:** Claude Code (Sonnet 5.5), sesión derivada de una de planificación de pendientes (visual, grupo e
ingesta), con la app web (`mobile-web`) para recorrer las pantallas.

**Objetivo:** revisar de punta a punta el flujo de contactos y gasto en grupo (ADR-008, RF-19 a RF-22, spec 006
US5) y dejarlo escrito, sin tocar código de la app ni del backend.

**Prompts principales:**
1. "Hacé la parte B del plan: una revisión del flujo de gasto compartido, solo un documento, con el flujo esperado,
   el recorrido en la app en claro y oscuro, los bugs con archivo:línea y lo que falta del backend."

**Resultado:**
- `docs/product/revision-gasto-grupo.md` con 14 hallazgos (7 altos, 4 medios, 3 bajos), la lista de lo que falta del
  backend (#54/#56) y un orden sugerido. Capturas en `docs/design/capturas-grupo/`.
- Dos hallazgos reproducidos en la app: un comercio habitual fuera del catálogo deja el resultado cargando para
  siempre (G-04), y sin contactos el botón de armar queda deshabilitado sin salida (G-11).
- Aviso sobre el método: la app no inicia sesión sin Supabase y no había Docker ni credenciales, así que las pantallas
  se vieron con un cambio local temporal (sesión y perfil de ejemplo) que se revirtió antes de commitear. Por eso lo
  observado es el comportamiento sobre datos de ejemplo; lo demás se confirmó leyendo el código y el documento lo
  dice caso por caso.
- Error de la IA corregido al verificar: el primer borrador decía que el reparto mostraba "≈" aun sin reintegro; el
  código usa pesos exactos en ese caso (`resultado.tsx:128`) y se sacó la afirmación.
- Decisión que queda para el equipo: cómo resolver el choque entre `security definer` (ADR-008 §4) y
  `estructura.test.sql`. Se recomienda un schema propio con wrappers `security invoker` en `public`.
- No se corrió `supabase`: no hay migraciones nuevas.

---

## 2026-11-10 — Ingesta: que una promo que no se pudo leer no se dé de baja

**Herramienta:** Claude Code (Sonnet 5.5), sesión lanzada desde un plan de pendientes de varias partes
(visual, gasto compartido e ingesta); esta es la parte de ingesta.

**Objetivo:** revisar `ingesta/` y arreglar los riesgos que podían dar de baja promos vigentes por un
problema pasajero o de lectura, sin tocar el motor ni correr nada contra una base real.

**Prompts principales:**
1. "Revisá el script de consumir promociones" (exploración previa, solo lectura).
2. "Arreglá, cada uno con su test: formato desconocido y no publicable sin baja, 400 con reintento,
   429 con backoff y `Retry-After`, y timeout en cada pedido."

**Resultado:**
- `ingestar.ts`: un formato desconocido o una promo que no pasa la validación (banco fuera del
  catálogo, valor fuera de rango) agrega a `slugsSinDatos` el slug del listado y el del detalle
  (el `fuenteId` sale de `detalle.slug`), así `publicar` no la da de baja. Antes solo lo hacía un
  detalle caído y el único resguardo era el de la mitad de las promos.
- `modo.ts`: timeout de 30 s por pedido (`AbortSignal.timeout`, cuenta como corte de red); 429
  reintentado hasta 4 veces con el mayor entre `Retry-After` y un backoff exponencial (tope 60 s),
  sin gastar los reintentos de los 5xx; un 400 del detalle se reintenta una vez (los slugs de ICBC
  que siempre dan 400 cuestan un pedido más cada uno).
- ADR-011 ajustado en la línea de los resguardos. Tests nuevos en `modo.test.ts` e `ingestar.test.ts`.
- No se corrió `--aplicar` ni el workflow: todo se probó con Vitest sin red.
- Queda sin arreglar (va en la descripción del PR): escrituras no transaccionales, `max_rows` supuesto
  en 1000, sin índice en `capturas_crudas.origen`, sin resumen de GitHub, listado por categoría que
  corta con menos de 100, workflow sin tests previos y duraciones inconsistentes.

---

## 2026-11-10 — Rediseño v8: sin píldoras, profundidad, tema elegible e Inicio nuevo

**Herramienta:** Claude Code (Opus 5.5 para el plan, Sonnet 5.5 para la implementación), con el navegador integrado
para las capturas. Dos sesiones aparte (revisión del gasto compartido y arreglos de la ingesta) salieron del
mismo plan y tienen su propia entrada.

**Objetivo:** cinco pendientes de la lista del equipo: sin píldoras y rediseño de Inicio, modo oscuro, mejor
colorimetría (la app quedaba plana), confirmar el flujo de gasto compartido y revisar el script de ingesta.
Esta entrada cubre solo la parte visual.

**Prompts principales:**
1. "Corré estas cosas pendientes en sesiones o como prefieras, hagamos un plan primero." (modo plan, con
   tres exploraciones en paralelo: UI y tema, gasto compartido, ingesta).
2. "Implementá el plan."

**Resultado:**
- El modo oscuro ya existía (#115): faltaba elegirlo. Perfil → Apariencia (Sistema, Claro, Oscuro) con el
  slice `apariencia`, guardado en `vuelto.apariencia.v1`; en iOS se le pasa a `Appearance.setColorScheme`.
  En la web ese método no existe, así que `TemaProvider` resuelve el esquema con la preferencia.
- DESIGN.md v8: el claro se veía plano porque `canvas`, `surface` y `surfaceStrong` estaban a pasos
  mínimos y las tarjetas no tenían sombra. Ahora la tarjeta es lo más claro y lleva sombra suave, lo hundido
  es lo más oscuro, y en el oscuro sigue la elevación por tono. Se suma un segundo acento (Lago, solo
  información), `success`, la banda `heroBg` y cinco colores por rubro. `theme.test.ts` valida los
  contrastes de los roles nuevos en los dos temas.
- Inicio: panel oscuro con margen y degradé tono sobre tono (solo en la superficie), avatar y saludo,
  el monto estimado con el «≈» atenuado y su base, y tres atajos (Con qué pagar, Escanear ticket, Tus
  topes); cada tope en su tarjeta. La primera versión, una banda a sangre, no le gustó al equipo; la
  segunda se inspiró en tres referencias que trajo. Las skills `impeccable` y `apple-design` aprobaron
  el degradé como superficie y lo prohíben en el texto, así que el «≈» se atenúa con color. Se quitó el
  acceso a Topes de arriba a la derecha y «gastaste» por redundantes.
- Sin píldoras: la tab bar pasó de cápsula a rectángulo redondeado; los chips de tipo y red de la
  tarjeta, y los escenarios de desarrollo, a un control segmentado (`segmentado.tsx`); la fecha de
  Revisá y los comercios sugeridos a filas; los comercios del onboarding a cuadrados marcables. Se
  borraron `chip.tsx`, `badge.tsx` y `comercio-search.tsx`, que no se usaban.
- Decisión del equipo antes de implementar: se pidió ver capturas antes de tocar las píldoras y se
  eligieron tab bar rectangular, segmentado más filas y el Inicio con banda.
- Para sacar las capturas sin cuenta real (no hay `.env` de Supabase) se usó un acceso temporal al store
  desde el navegador, que no se commiteó.
- Verificado: lint, typecheck y tests; la web en claro y oscuro (Inicio, Compras, Comercios, Perfil,
  Topes, primera respuesta, primer paso de comprar). **No verificado:** el selector de tema en iOS (no se
  probó en un simulador), el selector de tipo y red (la lista de bancos necesita Supabase), Revisá,
  contactos y grupo en oscuro.

---

## 2026-11-06 — Build de EAS de respaldo para el pitch (issue #56)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI y `eas-cli`.

**Objetivo:** dejar listo el APK de respaldo del pitch. Es S: va sin spec-kit.

**Prompts principales:**
1. "Mirá mis tickets asignados y decime qué puedo adelantar hoy."
2. "Arrancá con #56."

**Resultado:**
- `apps/mobile/eas.json`: el perfil `preview` ya existía (#39, APK interno);
  se le sumó `"environment": "preview"` para que tome
  `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` del entorno de
  EAS, porque el `.env` local no se sube al build (está en `.gitignore`).
- `docs/presentacion/build-respaldo.md`: requisitos (ingesta con promos,
  sesión en `joaconzs-team`, variables en EAS), comando del build, checklist
  de prueba en Android y tabla para el link de descarga.
- La issue citaba "corpus sembrado e ingesta apagada (RF-18)", que dejó de
  existir con ADR-011: el APK baja las promos de Supabase al abrir.
- Hallazgo: la ingesta diaria falla desde el 2026-11-03 con
  `permission denied for table promociones`; sin promos publicadas el APK
  no tiene qué recomendar.
- Queda pendiente: login en EAS, variables en EAS, el build en sí, la prueba
  en un Android real y el link en la tabla.

---

## 2026-11-08 — Build de respaldo: config y guía listas, el build espera a #107 (issue #56)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI; subagentes `rules-guardian`,
`/code-review` y `test-runner`.

**Objetivo:** retomar la #56 ahora que la ingesta publica promos reales (#117) y
dejarla lista hasta el último paso, sin gastar un build del free tier antes de
tiempo.

**Prompts principales:**
1. "¿Qué tickets de jeqm0302 se pueden terminar ya?" Quedaban dos: #43 (PR #107,
   con cuatro observaciones de la auditoría de Joaconz) y #56 (sin bloqueo desde
   que la base tiene promos).
2. "¿En qué orden conviene cerrarlos?" Primero #107; la #56 se adelanta en
   paralelo, pero el build espera al merge para que el APK traiga la pantalla
   del comercio y no gastar dos builds de los 15 por mes.
3. "Prepará el PR de la #56 con la config y la guía, sin cerrar la issue." Va
   como `Refs #56`: falta el build y la prueba en un Android real.

**Resultado:**
- `apps/mobile/eas.json` y `docs/presentacion/build-respaldo.md` de la sesión del
  2026-11-06, sin cambios de fondo. El bloqueo que anotaba esa sesión (la
  ingesta fallaba con `permission denied`) quedó resuelto: secret corregido y
  corrida manual con 3088 promociones publicadas.
- El criterio de la issue "corpus sembrado e ingesta apagada (RF-18)" se
  reinterpreta según ADR-011: la prueba en Android se hace con las promos de la
  ingesta automática.
- Revisiones: `rules-guardian` sin violaciones (a EAS van solo la URL y la anon
  key; no hay valores de claves en ningún archivo). `/code-review` sin
  violaciones, con un ajuste.
- Error de la IA: la checklist de prueba nombraba «¿Con qué pago?» y «Mis
  topes», que la app no muestra; se cambió por los rótulos reales, pestaña
  «Comprar» y pestaña «Topes».
- Verificado: lint, typecheck y tests de los 4 workspaces (1015 en verde);
  `eas.json` es JSON válido.
- Queda pendiente:
  - Login en EAS y variables del entorno `preview`: los carga el responsable,
    con su cuenta.
  - El build, después del merge de #107; la prueba en un Android real con la
    checklist, y el link y el modelo de celular en la tabla de la guía.
## 2026-11-04 — «¿Con qué pago?»: comercios del corpus, rubro, canal y descartadas plegadas (issue #43)

**Herramienta:** Claude Code (Opus 5.5).

**Objetivo:** dos de los criterios de #43 que el PR #95 dejó pendientes: el
buscador con los comercios de las promos reales (no la lista de ejemplo) y la
fecha de la última sincronización en la pantalla del comercio. Sin spec-kit: la
spec ya existe (004, FR-030).

**Prompts principales:**
1. "Mira lo que me queda asignado y arma una ruta" → #43 en dos PRs (A: corpus
   y fecha; B: categoría, presencial/online y descartadas plegadas), #56 al final.
2. "Arranca".

**Resultado:**
- `data/comercios.ts` (funciones puras): `comerciosDelCorpus` arma los pares
  únicos (comercio, rubro) de las promos con comercio que siguen vigentes; un
  comercio en dos rubros sale dos veces y el chip lleva el rubro. Una categoría
  de MODO sin rubro propio en la app conserva su id y se nombra como en MODO.
- `selectCatalogoComercios` (ADR-010): con corpus sincronizado, esos comercios;
  antes de la primera sincronización, el catálogo de ejemplo (va con las promos
  de ejemplo). Lo usan el buscador de Inicio, el onboarding, Perfil, «Revisá tu
  compra» y el gasto en grupo. `api.ts` ya no tiene `getCatalogoComercios`,
  `buscarComercios` ni `getComercio`.
- Buscador de Inicio: los habituales que coinciden van primero.
- Onboarding: sin búsqueda, hasta 8 comercios por rubro (con el corpus real son
  cientos).
- Pantalla del comercio: «Promos actualizadas hace …», como en Inicio (lo pide
  #43; spec 009 FR-019 solo lo pedía en Inicio).
- Por sacar los catálogos de `api.ts` también cambian: el gasto en grupo
  (`recomendarGrupo(pedido, comercio?)` recibe el comercio de la pantalla) y
  las sugerencias de Perfil (un chip por nombre, porque el habitual se guarda
  sin rubro).
- Revisiones (rules-guardian sin hallazgos; `/code-review`): guardar una compra
  y la lista de compras usan el mismo catálogo con el que se propuso la promo
  (FR-022), sin catálogo por defecto; un id de antes de sincronizar o el del
  grupo de ejemplo sigue encontrando su comercio; una sola clave para comparar
  nombres (sin mayúsculas, acentos ni espacios de más, FR-002), así «Café» y
  «Cafe» son el mismo comercio; buscando, cada resultado lleva su rubro; un
  habitual que está en dos rubros da un acceso rápido por rubro.
- Limitación: «Revisá tu compra» recibe el comercio como texto; si ese nombre
  está en dos rubros, toma el primero.
- Resuelve el pendiente de #47 (autocompletar desde el corpus) y responde la
  parte de comercios de #102.

**Parte B, en el mismo PR #107** (prompt: "Podés hacer la parte B dentro del
mismo PR #107, así tenemos todo en el mismo PR"):
- Rubro sin comercio (FR-001): «¿No sabés el comercio? Elegí el rubro» despliega
  las 13 categorías de MODO; también aparecen si la búsqueda no encuentra nada
  (Edge Cases). El pedido al motor va sin comercio, así solo aplican las promos
  de todo el rubro, y no se explican promos de un comercio puntual (Principio I).
- Canal (FR-001): «En el local» / «Online» en la pantalla del comercio,
  presencial por defecto (`simulacion.canal`); entra al selector.
- Descartadas plegadas: las otras opciones se ven siempre; los medios sin promo
  quedan detrás de «Por qué no los otros (N)».
- El botón sigue siendo «Usar Galicia» (DESIGN.md §5) hasta que el equipo decida
  contra el «Pagué con esto» de la issue.
- Revisiones de la parte B (rules-guardian sin hallazgos; `/code-review`): el
  canal viaja a «Revisá tu compra» y a la compra guardada (`BorradorCompra.canal`,
  FR-022); otro comercio vuelve a presencial (Inicio no muestra el canal); un
  rubro se reconoce por nombre solo al registrar y listar compras
  (`selectCatalogoParaCompras`), no en los habituales; el rubro elegido queda a la
  vista en Inicio; los chips de canal se anuncian como opciones (`radio`).
- El gasto en grupo sigue evaluando en presencial (fuera de #43).
- Falta la verificación a mano en modo avión real (no hay dispositivo acá).
- Verificación: lint, typecheck, build y tests en verde. No se probó en Expo Go.

---

## 2026-11-08 — La ingesta diaria no publicaba: clave equivocada y chequeo de acceso al arranque

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI.

**Objetivo:** entender por qué la ingesta de `ingesta.yml` fallaba todos los días desde su primera
corrida (2026-11-03) y que no vuelva a tardar 40 minutos en avisar.

**Prompts principales:**
1. "Leé por completo el git y dame un resumen de lo que está y lo que falta en el MVP."
2. "Sí, investigalo" (sobre la ingesta en rojo).
3. "Sí, pero que todas las pruebas queden acá en la compu, nada en el git sin mi aprobación."
4. "Creá en el git un PR explicando todo lo que hicimos para que esto funcionara."

**Resultado:**
- Diagnóstico: las 5 corridas (3/11 al 7/11) fallaban igual, `leer promociones: permission denied
  for table promociones`, en la primera consulta a la base y después de ~40 minutos bajando MODO.
  Las migraciones le dan todo a `service_role` y le sacan todo a `anon`
  (`20261101000006_promociones.sql`), así que el error es el de una clave `anon`/publishable cargada
  como `SUPABASE_SERVICE_ROLE_KEY`.
- Arreglo (a mano, fuera del repo): se reemplazó el secret `SUPABASE_SERVICE_ROLE_KEY` (y se
  reconfirmó `SUPABASE_URL`) por la service role del proyecto. La IA no vio ni manejó la clave.
- Verificado: la corrida manual #6 terminó bien en 43 min: 1779 candidatas, 3088 filas de
  promociones, 82 bancos, 13 categorías y 1776 capturas crudas; 0 errores de detalle y 0 formatos
  desconocidos; 743 descartes automáticos (690 por nivel de cliente).
- Código: `comprobarAcceso` en `publicar.ts` lee `categorias`, `bancos`, `promociones` y
  `capturas_crudas` antes de pedir nada a MODO; `ingestar.ts` la llama al arrancar. Con una clave
  anon o publishable la corrida falla en segundos, con un mensaje que dice qué revisar y sin
  imprimir la clave. Una clave que lee pero no escribe sigue fallando recién al publicar.
  5 tests nuevos. Revisado con rules-guardian, /code-review (Standards y Spec) y test-runner.
- Auditoría del PR (2026-11-10): con la migración de #125, `anon` también lee `categorias`,
  `bancos` y `promociones`, así que el chequeo con esas tres tablas habría dejado pasar la clave
  anon, justo el caso real. Se suma la lectura de `capturas_crudas` (solo la service role) y su
  test.
- Hallazgo: GitHub arranca las corridas programadas (09:00 UTC = 06:00 ART) con 6 a 8 horas de
  atraso; es comportamiento de GitHub Actions, no de la configuración. Queda para decidir con el
  equipo si se adelanta el cron.
- Queda pendiente: alias de bancos que el mapeo no reconoce («Macro Business», «Galicia Éminent»)
  y actualizar `actions/checkout` y `actions/setup-node` (aviso de Node 20).

---

## 2026-11-10 — Lectura sin cuenta de catálogos y promos (issue #112, PR A)

**Herramienta:** Claude Code (Opus 5.5), con Docker Desktop y la CLI de Supabase 2.113.0 instalados en la sesión.

**Objetivo:** la parte de backend de #112 (spec 012 US5, T042 y T045): que la app pueda leer bancos,
categorías y promociones sin cuenta, para dar la primera respuesta antes de crear la cuenta.

**Prompts principales:**
1. "Mirá si me asignaron algo del back; si no, decime qué podemos hacer."
2. "Asignate la #112 y armá el plan."
3. "Instalá Docker Desktop y todo lo necesario para que anden los tests antes del PR A."

**Resultado:**
- Migración `20261110000001_catalogos_lectura_anon.sql`: `select` para `anon` sobre `bancos`,
  `categorias` y `promociones`, con sus policies. Ninguna tabla con datos de usuarios cambia.
- pgTAP nuevo `catalogos_lectura_anon.test.sql`; `rls.test.sql` y `estructura.test.sql` pasan de
  "anon no lee nada" a "anon solo lee los tres catálogos".
- Error en el plan de la spec: research R10 decía que la sincronización ya andaba sin sesión, pero
  `sincronizar.ts` cortaba con `usuario === null`. Ahora baja el corpus sin sesión y saltea las compras.
- Decisión del equipo (de jeqm0302, a propuesta de la IA): sin cuenta se leen todas las promos y no solo
  las vigentes, porque al entrar a una cuenta la sincronización incremental no traería las vencidas del
  período y el tope quedaría subestimado. Se corrigieron FR-032, R10 y T042.
- Errores de la IA en los tests SQL (tipos `uuid` sin castear y una comparación de texto sin collation),
  encontrados al correr `supabase test db` local antes de subir.
- Verificado: `supabase db reset` dos veces y `supabase test db` (198 tests), integración de la app contra
  Supabase local (8 tests, uno nuevo sin sesión), lint, typecheck y tests de los 4 workspaces.

---

## 2026-11-10 — Rediseño de interfaz v9.1 (PR #129)

**Herramienta:** Claude Code (Opus 5.5) en la app de escritorio, con el navegador integrado para ver
la app en Expo web y la skill `emil-design-eng` para la animación.

**Objetivo:** ordenar cinco problemas de interfaz que vio el equipo probando la app, siguiendo
referencias visuales (capturas de apps de pagos, un video y una paleta de seis verdes): pantallas
que mostraban información que no era del día, una recomendación poco clara, un modo claro que se
veía viejo y un cierre de compra sin peso.

**Prompts principales:**
1. Pegado con cinco puntos (Comercios con comercios sin promo hoy, Inicio con topes que no son del
   día, recomendación sin el medio al centro, paleta del modo claro, Compra guardada sin animación),
   una imagen y un video de referencia: "hagamos el plan para lo siguiente".
2. "no me gusta como quedo" sobre la recomendación, con cinco correcciones: panel a sangre hasta los
   marcos, «En el local / Online» abajo, sacar el título, el «≈» en el rótulo y sacar el tope después
   de la compra.
3. "fijate que creo que esta la skill de emil kowalksi que hace eso", para revisar la animación.
4. Cuatro imágenes más: Inicio con panel a sangre como la recomendación, un selector de apariencia
   con miniaturas, "chequear que la paleta de colores es la de la tercera foto" y una torta
   minimalista con atajos.

**Resultado:**
- Paleta: los seis verdes de la referencia en los dos temas; los contrastes AA pasan en
  `theme.test.ts`. Antes de la última imagen la IA había llevado el oscuro a un carbón neutro con un
  verde vivo que no estaba en la paleta; se corrigió al pedir el equipo que siguiera la foto.
- Componente `PanelSuperior` (panel a sangre) para Inicio y la recomendación; la recomendación
  pasa a una tarjeta centrada con «Te devuelven aproximadamente».
- Inicio: monto del mes al centro, cuatro atajos y una torta con el tope que queda (estimado, con su
  base). Los topes y Comercios muestran solo lo que tiene promo hoy (`aplicaHoy` en `calculo.ts`, con
  la fecha del store).
- Compra guardada centrada y animada con Reanimated; respeta «reducir movimiento».
- Perfil: selector de apariencia con miniaturas pintadas con cada tema. `DESIGN.md` pasa a v9.1.
- La primera versión de la recomendación (una tarjeta centrada con margen) no le gustó al equipo y
  se rehízo con sus indicaciones.
- Para ver las pestañas en la web sin cuenta, la IA expuso el store por un rato con datos de
  ejemplo; el cambio se revirtió antes de cada commit.
- Verificado: lint, typecheck y tests de los 4 workspaces (tests nuevos del filtro del día, de
  `aplicaHoy` y de la torta) y revisión en la web en claro y oscuro. Queda pendiente probarlo en el
  simulador de iOS.

---

## 2026-11-10 — Quién lee los tickets: Groq en vez de Gemini (issue #85, ADR-012)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI y búsqueda web.

**Objetivo:** antes de cargar la key de Gemini en Supabase (issue #85),
averiguar qué hace Google con los tickets que le mandamos, y elegir un
proveedor que cuide la privacidad sin costo.

**Prompts principales:**
1. "Arrancá con la issue #85, tené en cuenta que es una investigación."
   Se leyeron las condiciones de Gemini: en el plan gratis, Google usa lo que
   recibe para mejorar sus productos, lo pueden leer personas, y pide no
   mandarle datos personales. Un ticket los tiene.
2. "¿Alguna otra opción que mantenga la privacidad que no sea Gemini?" Se
   compararon cuatro: leer el ticket en el celular, el celular más Gemini
   con el texto sin datos personales, otro proveedor, y Gemini pago.
3. "¿Para qué Gemini si el celular ya saca el texto?" y "o es el celular más
   Gemini, o es solo Groq". Se separaron los dos planes, que se habían
   mezclado.
4. "Investigá más a fondo si es real la privacidad de Groq y las
   limitaciones del plan gratis." El contrato de Groq prohíbe entrenar con lo
   que recibe; sus límites gratis alcanzan para los tickets pero no para la
   ingesta de promos.
5. "Me gusta más la opción de solo Groq: parece más confiable y menos
   setup." Se verificó que Groq tiene un modelo que lee fotos y respeta el
   esquema.
6. "Armá el PR del ADR-012." Al revisarlo, el revisor de reglas avisó que
   varias reglas seguirían diciendo "Gemini" para el ticket. "Sumá las
   enmiendas y mostrame los textos."
7. "¿Las keys se suben o cada uno las tiene en su computadora? ¿Qué es más
   seguro?" Nunca se suben: cada una vive solo donde corre el código que la
   usa (la de Groq en Supabase, la de Gemini en GitHub) y, una vez cargada,
   nadie puede volver a leerla.
8. "Revisá bien cómo se crean las keys: que sea costo 0, si hace falta una
   cuenta, cómo se cargan de forma segura sin que las lea la IA, si vencen y
   cómo se sacan." Lo más seguro es hacer todo desde las páginas web, sin
   archivos ni terminal. Se corrigió la issue #85, que sugería guardar la key
   en un archivo dentro del repo.
9. "Arranquemos con Groq." Se armó la cuenta sin tarjeta, se activó «Zero
   Data Retention» (se pudo, aunque el contrato lo reservaba a ciertos
   clientes) y se cargó la key en Supabase desde la web, con vencimiento a los 90 días
   (8/2/2027). La IA no la vio.
10. Al escribir la spec de la issue #48 se decidió no leer el descuento del
    ticket y que el medio de pago llegue tal como lo dice el ticket. "Corregí
    el ADR-012": decía que se respetaba el formato del lector simulado de la
    app y que el descuento se decidía después.

**Resultado:**
- ADR-012 (propuesto): los tickets los lee Groq; la letra chica de las
  promos sigue con Gemini, porque son datos públicos y sus límites alcanzan.
- La nota en el ADR-006 avisa que esa parte cambió.
- La tabla de secrets dice dónde va cada key: la de Groq en Supabase y la de
  Gemini solo en GitHub Actions. Se corrigieron dos datos de la issue #85:
  hace falta ser Owner o Administrator para cargar secrets, y no hace falta
  volver a desplegar la función.
- Las reglas del proyecto se actualizaron en el mismo PR, para que nunca
  digan cosas distintas: la constitución (3.0.1), CLAUDE.md, los requisitos,
  la política de privacidad y el revisor de reglas, que ahora busca también la
  key de Groq en la app.
- La guía para crear y cargar las keys quedó en la issue #85 y en la tabla de
  secrets: cuentas gratis sin tarjeta, no hacer upgrade en Groq, un proyecto de
  Google sin facturación, cargarlas desde la web y revocarlas en el proveedor
  cuando ya no hagan falta.
- La key de Groq quedó cargada en Supabase, con «Zero Data Retention»
  activado: Groq no guarda los tickets. La política de privacidad y el ADR lo
  dicen.
- Queda pendiente: que el PO apruebe el ADR, cargar la key de Gemini en
  GitHub (issue #85) y ajustar la issue #48 al implementarla.
- Errores de la IA en el proceso: al principio propuso combinar el celular
  con Groq, cuando si el celular ya quita los datos personales, Gemini
  alcanza; lo marcó el usuario y se separaron los dos planes. Además, la
  primera guía de la issue #85 sugería guardar la key en un archivo dentro
  del repo, donde la IA la podría leer; se corrigió por la carga desde la web.

---

## 2026-11-10 — Spec de la lectura del ticket con Groq (issue #48)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit, `spec-critic` y `gh` CLI.

**Objetivo:** escribir la spec del servicio que lee la foto de un ticket y
devuelve sus datos, ya con Groq (ADR-012), para que después la issue #49
lo conecte a la pantalla de confirmar la compra.

**Prompts principales:**
1. "Arrancá la issue #48 sobre el PR #126." Se acordó el alcance: solo el
   servicio y su contrato; la cámara y la pantalla son de la issue #49.
2. "¿Cómo serían las reglas de código para tapar datos personales, si no
   todos los tickets los tienen en el mismo lugar?" Las reglas buscan por la
   forma del dato (tarjeta, CUIT con dígito verificador, DNI anunciado), no
   por su lugar. Los nombres no tienen forma fija: se le pide a Groq que los
   tape, y las reglas quedan como red de seguridad. "Con las dos capas,
   arrancá."
3. "No entendí: ¿quién definió el formato que espera la app? ¿El descuento se
   puede sacar del ticket o se calcula después?" El formato lo armó Joaquín
   para un lector de mentira. Se decidió que el servicio devuelva el medio de
   pago tal como lo dice el ticket (la app lo cruza con las tarjetas del
   perfil) y no leer el descuento: casi ninguna promo bancaria aparece en el
   ticket, y el reintegro ya lo calcula el motor al confirmar.
4. "El ticket va a ser de un solo pago" y "que haga falta tener cuenta".
5. "Pasala por spec-critic y corregí el ADR-012."
6. "Commiteá ambos y seguí con el plan." El plan define cómo se arma el
   servicio (igual que el de recomendar), que Groq devuelve los datos tal
   como están impresos y nuestro código los convierte, el contrato para la
   app (issue #49) con un mensaje sugerido para cada error, y una prueba con 3
   fotos reales que corre el usuario fuera de la sesión de IA antes de
   escribir el servicio.
7. "Commiteá y seguí con las tasks." 28 tareas en 3 etapas. La primera
   termina con la prueba de Groq con fotos reales, que corre el usuario: si
   no pasa, no se sigue. Los tests van antes que el código, sin red ni key.
8. "Arrancá con la etapa 1, hasta la tarea 9 en pausa." Se armó lo mínimo
   para hablarle a Groq: el esquema, su validación en el servidor y la
   conexión, con tests que simulan a Groq. Más un script para que el usuario
   pruebe con fotos reales en otra terminal, sin que la key pase por la IA.
9. "Me devolvió ExtractorNoDisponibleError." El script no decía por qué. Se
   le sumó el código de Groq o el motivo de la falla de conexión, sin datos
   del ticket. En el segundo intento, Groq leyó bien el primer ticket: monto,
   fecha y red correctos, y el tipo de tarjeta vacío porque el ticket no lo
   dice. Eligió la razón social en vez del nombre del local.
10. "Ajustá lo del comercio." La instrucción a Groq y el esquema ahora piden
    el nombre del local (el que reconoce el usuario y el que se cruza con la
    compra por confirmar) y, si no hay, la razón social. Error de la IA: el
    commit anterior dejó un import sin usar porque no se corrió el lint antes
    de commitear; se corrigió en este.
11. "Algunas fotos dan 429. ¿Puede ser que Groq esté dormido y haya que
    darle tiempo, o mandarle una señal antes?" El 429 era el límite de uso
    por minuto, no un arranque en frío. "No venía de probar antes, fueron
    días distintos": la primera explicación de la IA no cerraba, así que se
    pasó a mostrar el mensaje de Groq, que dice qué límite se superó.
12. "¿Las tres fotos se mandan juntas o de a una?" De a una; el script
    muestra los resultados al final. En la app es siempre una foto por
    pedido.
13. Con los mensajes de Groq y los límites que el usuario vio en la consola
    se ajustó: apagar el "pensamiento" interno del modelo (cada ticket pasó
    de unos 3.500 a unos 1.350 tokens), sacar el tope de respuesta (con tope,
    Groq cortaba el texto antes de tiempo; se comprobó con una prueba con y
    sin tope) y reintentar una vez si Groq pide esperar 12 segundos o menos.
    "¿Cuánto esperaría?": lo que diga Groq, solo si entra en los 20 segundos.
14. "Commiteá y seguí con la etapa 2." El servicio convierte lo que lee Groq
    (importes con formato argentino, fechas, red, débito o crédito, últimos 4)
    con reglas probadas que nunca deducen, y tapa en el texto tarjetas, CUIT
    de personas y DNI. Los casos de prueba incluyen formatos reales de los
    tickets del usuario. Para no tapar códigos que no son tarjetas (números
    de factura, códigos de barras), se usa la cuenta de control de las
    tarjetas. Error de la IA: un test del servicio se escribió y se hizo
    pasar sin verlo fallar antes; en el resto de la etapa se volvió al orden.
15. "Commiteá y seguí con la etapa 3." La validación de la foto (formato,
    tamaño y archivo dañado, antes de gastar cupo de Groq), la puerta de
    entrada con un código por cada error y registros de una sola línea sin
    datos del ticket, la entrada de la función y la documentación del
    endpoint para la issue #49.
16. "Revisá los resultados y mostrame todo junto" y "avanzá con los arreglos
    1 a 8". Las revisiones (reglas, estándares y spec) no encontraron
    incumplimientos de reglas, pero sí un caso real: si Groq o la
    verificación de la cuenta se colgaban a mitad de camino, nada cortaba y
    el usuario podía esperar más de 25 segundos. Ahora el corte de Groq cubre
    la respuesta completa y hay un límite de 24 segundos para todo el pedido.
    También: cualquier caída de Groq es "no disponible"; una tarjeta agrupada
    de a 4 se tapa siempre, aunque Groq haya leído mal un dígito (antes
    quedaba visible); el servicio se llama como los demás; y se sacó código
    repetido. Error de la IA: las pruebas de estos arreglos se escribieron
    junto con el código, sin verlas fallar antes.
17. "Pasame el comando del despliegue." El usuario desplegó la función desde
    Git Bash (`supabase login` y `supabase functions deploy` con `--use-api`)
    y la probó con la key pública: respondió `no_autenticado`. O sea, la
    función arranca con la key de Groq de los secrets y rechaza a quien no
    tiene cuenta. "Igual la #49 es mi ticket": las notas para conectar la app
    quedan para esa issue y no como aviso a otro integrante.

**Resultado:**
- Spec 013: qué recibe y qué devuelve el servicio, qué datos personales
  tapa en el texto del ticket, un código distinto para cada error y una
  prueba manual con fotos reales antes de escribir el código.
- Groq devuelve los datos tal como están impresos y nuestro código los
  convierte, así se puede probar que nunca se deduce nada (por ejemplo, la
  red por los dígitos de la tarjeta).
- Dos pasadas de spec-critic: la primera encontró que el contrato no
  coincidía con lo que espera la app y que no estaba claro qué era el
  descuento; la segunda, detalles técnicos que se resolvieron.
- El ADR-012 se corrigió en el PR #126: ya no promete el formato del lector
  simulado de la app.
- Etapa 1: el esquema que recibe Groq y el que valida el servidor no se
  pueden desalinear (un test lo controla), los errores de Groq se traducen a
  los códigos de la spec y ningún error copia valores del ticket. 20 tests
  nuevos, sin red ni key.
- La prueba con fotos reales pasó: 3 tickets leídos bien (montos, fechas,
  red y débito con sus últimos 4). Se escapó un dato personal, el nombre de
  un mozo, y se sumó a la instrucción; se mide en la issue #10.
- Límites reales del plan gratis: unos 2 a 3 tickets por minuto y unos 145
  por día para toda la app. Alcanza para el MVP y quedó escrito en el
  ADR-012.
- La función está completa: 241 tests del servidor sin red ni key, y las
  revisiones de reglas, estándares y spec sin incumplimientos.
- La función quedó desplegada en Supabase y responde.
- Queda pendiente: la issue #49 (ahora del usuario) conecta la app: adaptar
  el formato que espera, sin descuento, y mandar la foto en JPG (el iPhone
  saca HEIC) de 2,5 MB como máximo.

---

## 2026-11-14 — Spec de registrar una compra con la foto del ticket (issue #49)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit, `spec-critic` y `gh` CLI.

**Objetivo:** conectar la app al servicio que lee el ticket (issue #48): sacar
la foto, mandarla y llevar lo leído a «Revisá tu compra», sin que la foto
quede en el celular.

**Prompts principales:**
1. "Arrancá con la issue #49." Antes de escribir la spec se acordó cómo sacar
   la foto, qué hacer con el medio de pago, qué pasa sin cuenta y sin
   descuento.
2. "Había una opción que dentro de la app me dejaba sacar una foto, volver a
   sacarla si no me gustaba, y no se guardaba en la memoria del celular." Es
   la cámara del sistema: muestra «Repetir» y «Usar foto», y no la agrega a
   la galería. Deja una copia temporal en la carpeta privada de la app, que
   se borra enseguida.
3. "Vamos con la cámara del sistema, borrar los temporales, el medio del
   ticket solo como sugerencia, sin cuenta ofrecer iniciar sesión, sin
   descuento y con un ticket de ejemplo para la demo."
4. spec-critic marcó que la constitución decía que la foto nunca va a disco,
   y en el celular eso es imposible. "1a y 2a": se aclara la constitución
   (3.0.2: un temporal que se borra al terminar no cuenta como guardar la
   foto) y la fecha pasa a poder cambiarse en «Revisá tu compra».
5. "Commiteá y seguí con el plan." Tres librerías oficiales de Expo (cámara y
   galería, achicar la foto, borrar archivos), la lógica en una carpeta
   aparte que se prueba sin celular, y un calendario propio para la fecha
   porque el de la comunidad no anda en la versión web de la app.
6. "Commiteá y seguí con las tareas." 21 tareas en 3 etapas: la lógica
   probada sin celular, la cámara y las pantallas (termina con la prueba del
   usuario en su celular) y el cierre.
7. "Commiteá y arrancá con la etapa 1." Toda la lógica, con las pruebas
   escritas primero y vistas fallar antes del código: los mensajes de cada
   error, la sugerencia del medio de pago, los días que se pueden elegir,
   la llamada al servicio y el borrado de la foto en todos los casos.
8. "Commiteá y seguí con la etapa 2." La cámara, «Escanear ticket», el
   calendario y «Revisá tu compra». Antes de escribir el código que borra
   las copias, se revisó en el código de las librerías de Expo en qué
   carpetas las dejan, en vez de suponerlo.
9. "Commiteá y hago la prueba en el celular." Para abrir la app en Expo Go
   hubo vueltas: el login de Expo falla en Windows al abrir el navegador, así
   que se arrancó sin cuenta de Expo (`--offline`). Además, faltaba el
   archivo con la dirección de Supabase de la app, que cargó el usuario.
10. "¿Cómo puedo probar alguno con reintegro? ¿No hay una librería que busque
    por parecido?" La lectura anduvo, pero la compra quedó sin reintegro: el
    ticket dice «COTO C.I.C.S.A.» y el catálogo dice «Coto». Idea del
    usuario: sugerir el comercio más parecido. Quedó como la issue #134,
    siempre como sugerencia que el usuario confirma.
11. "Salió el mensaje de sin conexión, seguí con la etapa 3." Tres revisiones
    en paralelo: las reglas del proyecto, el estilo del código y lo que pide
    la spec.
12. "El E1 no tiene mucho sentido: si la sacás de nuevo va a pesar similar."
    Se aclaró que E1 no era la foto pesada, sino la que no se puede abrir
    (dañada o en un formato raro), que con otra foto sí anda. "Dale, hacé el
    E1."
13. "Mergealo, está bien así." Se mergearon el PR #133 y el PR #135, después
    de resolver los choques con lo que otros PRs habían sumado a `main`.
14. "¿Podemos probar la versión web a ver si las fotos funcionan?" En el
    celular, la web dijo «No pudimos abrir la foto». "¿Cambiamos algo desde
    que funcionó con el QR?" No en la foto: el problema era de Safari, que
    se queda sin memoria al cargar la foto entera de 12 megapíxeles. Se
    cambió para cargarla ya achicada.
15. Probada desde la compu, la web pasó a decir «Sin conexión». El servicio
    no le contestaba al navegador la consulta previa que hace antes de
    mandar un pedido a otro sitio (CORS), y el navegador lo bloqueaba. En la
    app del celular no pasa porque no hay navegador de por medio.

**Resultado:**
- Spec 014: dos botones (cámara y galería del sistema), la foto achicada a
  JPEG de 2,5 MB como máximo, las copias temporales borradas en todos los
  casos, el medio del ticket como sugerencia solo si coincide con una sola
  tarjeta, un mensaje y unas salidas para cada error, y la fecha editable.
- La constitución (3.0.2), la política de privacidad, CLAUDE.md y el revisor
  de reglas dicen qué pasa con la foto en el celular.
- Dos pasadas de spec-critic: la primera encontró el choque con la
  constitución y que el banco de la tarjeta nunca iba a coincidir con el del
  ticket («Banco Galicia» contra «BCO GALICIA»); la segunda, contradicciones
  con la spec 012 que se resolvieron.
- Etapa 1 (lógica, 12 tareas): 80 pruebas nuevas, todas sin celular, más
  las que se ajustaron de la compra por confirmar y los escenarios. Cubren
  el mensaje y las salidas de cada error, cuándo una tarjeta lleva «El que
  dice el ticket», qué días se pueden elegir, qué responde la app a cada
  respuesta del servicio (incluidos los 30 segundos sin respuesta) y que la
  foto y su copia achicada se borren en cada camino, aunque algo falle.
- El medio del ticket ya no se marca solo en «Revisá tu compra»: queda como
  sugerencia. En Perfil se suman los escenarios «Sin red» y «Ticket de
  ejemplo» (este último con «VISA DEBITO», para la demo sin gastar el cupo
  de Groq).
- Etapa 2 (cámara y pantallas): «Escanear ticket» tiene «Sacar foto» y
  «Elegir de la galería», y pide iniciar sesión si no hay cuenta. Muestra
  «Leyendo el ticket…» mientras lee, y un mensaje con sus botones para cada
  error. Al abrirse, borra las copias que hubieran quedado de una lectura
  cortada. En «Revisá tu compra», la tarjeta que coincide con el ticket
  lleva «El que dice el ticket» sin quedar marcada, y la fecha se cambia
  tocándola, con un calendario que no deja elegir días fuera de lo
  permitido.
- Si el ticket dice una fecha anterior a la simulación, se propone el día de
  la simulación, porque la compra no puede ser anterior.
- La versión web de la app se sigue armando bien con las librerías nuevas, y
  la key de Groq no aparece en ningún lado de la app.
- Prueba en el celular (iPhone, con el servicio real): la cámara, la galería
  y una foto HEIC leyeron bien y rápido; la foto no quedó en la galería; sin
  permiso de cámara y sin conexión mostraron sus mensajes. «Sin sesión» no
  se puede probar a mano porque la app no deja entrar sin cuenta.
- Revisiones: no se rompe ninguna regla del proyecto. Se arreglaron dos
  cosas de lo que pide la spec: si la sesión vence durante la lectura,
  ahora siempre se ofrece iniciar sesión, en vez de «Algo falló»; y una foto
  que no se puede abrir ya no dice «La foto es muy pesada», sino que ofrece
  sacarla de nuevo. También se juntó en un solo lugar código que estaba
  repetido y se corrigieron dos textos de la spec para que digan lo mismo
  que lo decidido.
- Los documentos de arquitectura ya dicen que la lectura del ticket es real
  y qué pasa con la foto en el celular.
- Error de la IA: en la primera explicación de E1 no quedó claro que se
  trataba de la foto que no se abre, no de la pesada.
- Se mergearon el PR #133 (issue #48) y el PR #135 (issue #49, con la
  constitución 3.0.2).
- Arreglos para la versión web: la foto se carga ya achicada, que también
  le baja la memoria a la app del celular, y el servicio contesta la
  consulta del navegador. Hay que volver a desplegar el servicio.
- Error de la IA: la prueba en el celular se hizo solo con la app y no con
  la web, y la web era una de las plataformas del plan. Los dos problemas
  aparecieron recién después del merge.

---

## 2026-11-15 — Presentación de la entrega del MVP (issue #131)

**Herramienta:** Claude Code (Sonnet 5.5), con la skill `presentaciones-visuales`.

**Objetivo:** armar el guion con reparto y tiempos de los 4 integrantes y el
deck de la entrega del MVP. El material anterior era de las entregas parciales
y presentaba como futuro lo que ya existe.

**Prompts principales:**
1. Leer `CLAUDE.md`, la issue #131, el guion y el deck anteriores, el alcance, los
   requisitos, `uso-de-ia.md` y `docs/design/`. Antes de redactar: preguntar fecha,
   duración y formato, y armar una tabla de «qué funciona de punta a punta / qué
   está simulado / qué falta» verificada contra el repo, sin asumir.
2. Respuestas al formulario: entrega esta semana (sin día exacto), 10 minutos,
   presencial con proyector.
3. «Sí, seguí» a la tabla, para pasar a redactar el guion y el deck en HTML, en modo
   claro y oscuro.

**Resultado:**
- La tabla se verificó contra `gh issue list --state all`, el código, el CI y el log
  de la última ingesta. Confirmó lo que el usuario ya sabía: la lectura del ticket en
  la app (#49) y el gasto en grupo (#54, #130) están simulados, y la ingesta de MODO
  corre sola todos los días. Encontró lo que faltaba: la Edge Function del ticket
  (#48) está hecha pero en un PR abierto (#133) y sin conectar a la app; el extractor
  de letra chica (#51) no existe; no hay informes de precisión (#10, #53); el APK de
  respaldo (#56) y la auditoría de secretos (#55) no se hicieron; la base alojada
  estuvo con migraciones atrasadas (#127); y 3 de las últimas 10 corridas de la
  ingesta fallaron.
- `docs/presentacion/guion.md` se reescribió para 10 minutos, con reparto por
  integrante, tiempos por slide, qué decir y qué decir «en voz alta» como simulado,
  preguntas probables y lista de control.
- `docs/presentacion/vuelto-mvp.html`: deck de 13 slides con la paleta de la app v9.1,
  modo claro y oscuro (`D`), cronómetro (`T`) y pantalla completa (`F`). Las capturas
  del rediseño quedaron como `[PENDIENTE]`: las de `docs/design/` son de la v8 y no
  había una sesión de Supabase local libre para sacar nuevas.
- `docs/uso-de-ia.md` se actualizó: dice Groq para tickets y Gemini para letra chica,
  y que esta última todavía no está implementada.
- Las cifras del deck salen de las fuentes del repo: la encuesta
  (`encuesta-resultados.md`), `alcance-mvp.md`, el log de la ingesta del 14/11 y el
  conteo de tests (motor 216, app 709, supabase 40, ingesta 295). No se citan
  resultados de #10 ni #53 porque no existen.
- Pendientes marcados `[PENDIENTE: …]`: día y hora de la entrega, capturas v9.1,
  build de respaldo y su link, comercio y monto de la demo, prueba en modo avión en
  un celular real, estado del PR #133 y de las migraciones, y el ensayo completo.
- Error de proceso: las primeras capturas candidatas parecían del rediseño actual y
  eran de la v8 (crema, con datos de ejemplo); se vio al abrirlas y se descartaron.
## 2026-11-14 — Migraciones al día: chequeo en el CI y error claro en la app (issue #127, ADR-013)

**Herramienta:** Claude Code (Sonnet 5.5), con `gh` CLI y el subagente `test-runner`.

**Objetivo:** que no vuelva a pasar que la base alojada quede atrás de las
migraciones del repo sin que nadie se entere (la app falló en el celular con
«No pudimos cargar los bancos» porque faltaban cuatro migraciones).

**Prompts principales:**
1. "Leé CLAUDE.md, la infraestructura y el issue #127 [...] Mi recomendación
   (cuestionala si ves algo mejor): NO aplicar migraciones automáticamente a
   producción en cada merge. Un job de CI con `migration list --linked`, una
   casilla en la plantilla de PR y que la app distinga «servidor no al día» de
   «sin conexión». No ejecutes `db push` ni pidas credenciales. Proponeme el
   plan y esperá mi OK antes de editar."
2. "Aprobado" (el plan con dos desviaciones de la recomendación, ver abajo).

**Resultado:**
- Se leyó antes de proponer y se esperó el OK. Dos cambios sobre lo pedido,
  aprobados por el usuario: el chequeo **no corre en `pull_request`** (un PR con
  una migración nueva fallaría siempre, y un workflow editable por el PR no debe
  leer el secret) y usa **un solo secret, `SUPABASE_DB_URL`**, con
  `migration list --db-url`, en vez del token de acceso de toda la cuenta más la
  contraseña.
- `.github/workflows/migraciones.yml` (push a `main` con cambios de migraciones,
  diario y a mano) lista las migraciones y `supabase/scripts/` las compara. Una
  salida que no se pudo leer falla: no se toma por «al día». No aplica nada.
- Casilla en `.github/pull_request_template.md`, comando en `CLAUDE.md`, pasos
  para cargar el secret en `docs/architecture/04-infrastructure.md` y la decisión
  en el ADR-013 (por qué no aplicar en el merge y cuándo revisarlo).
- En la app, `clasificarError` devuelve `servidor_desactualizado` para columna,
  tabla o función inexistentes y para un 403 con `42501`; el perfil y los bancos
  lo muestran en vez de «sin conexión» o «No pudimos guardar el cambio».
- Lo que **no** se pudo probar: la conexión real a la base alojada, el formato
  de `--db-url` contra el pooler y la ejecución en GitHub Actions (no hay
  secret ni se tocó la base alojada; Docker estaba apagado, así que tampoco se
  comparó contra la salida real de `migration list --local`). El analizador se
  probó con tablas de ejemplo con los dos estilos de separador.
- Quedó fuera a propósito: la subida de compras (`data/compras/errores.ts`)
  sigue tratando los errores desconocidos como transitorios, para no perder
  compras del usuario; hay que decidirlo aparte porque cambia la spec 010.
- Errores de la IA en el proceso: se creó primero `supabase/scripts/` sin los
  tipos de Node en el workspace (falló el `typecheck`; se sumó `@types/node`);
  una fila de la tabla de secrets quedó separada del resto por una línea en
  blanco y se corrigió; un archivo temporal de prueba fue a la carpeta temporal
  del sistema en vez de la del scratchpad y se borró.

---

## 2026-11-15 — Selector de medio: todos los bancos y redes en grilla (issue #128)

**Herramienta:** Claude Code (Sonnet 5.5) en la app de escritorio, con el emulador de Android y Expo Go
para probar en pantalla, y los agentes `test-runner` y `/code-review` antes del PR.

**Objetivo:** arreglar dos problemas del selector de medio de pago (onboarding y «Agregar tarjeta» en
Perfil): la lista de bancos aparecía vacía hasta escribir, y las 9 redes salían encimadas y cortadas
en un control segmentado pensado para 2 o 3 opciones.

**Prompts principales:**
1. Pedido del issue #128 con reglas: verificar los dos problemas en el código y mostrar la opción de
   diseño en una línea antes de editar; bancos completos con el buscador vacío; redes legibles con
   44 pt de área táctil, sin volver a las píldoras; tests primero para `buscar-bancos`; actualizar a
   mano la spec 001; sin tocar ingesta ni base; capturas antes y después; no dar por hecho lo no
   probado. «Mostrame el plan con los archivos que vas a tocar y esperá mi OK.»
2. «Sí, adelante», sobre el plan con la rama cortada desde `origin/main`.

**Resultado:**
- La rama de trabajo estaba 138 commits atrás de `origin/main` y no tenía `apps/mobile/src/perfil`;
  se cortó `claude/128-bancos-y-redes` desde `origin/main`.
- `buscarBancos` devuelve el catálogo completo, ordenado, con el texto vacío; los tests se reescribieron
  primero y se vieron fallar. El issue decía «8 redes» pero lista 9: son 9 (spec y enum).
- `GrillaRedes` (cuadrados de opción de 16 pt, borde de 2 pt y check al elegir) reemplaza al
  `Segmentado` de las redes. `columnasRedes` (función pura, con tests) elige 3, 2 o 1 columnas según
  el ancho del contenedor y la letra del sistema; así «Mastercard» nunca se parte.
- `Screen` deja libre el alto del teclado al final en Android (`useAlturaTeclado`): en el emulador
  con teclado abierto el último banco quedaba tapado. Es un cambio global, lo usan unas 18 pantallas.
- Spec 001 (US1-1, US3-2, FR-001, FR-002, FR-005), `plan.md`, `tasks.md` y `DESIGN.md` (v9.2).
- Capturas antes y después en `docs/capturas/bancos-redes-128/`, en claro y oscuro, con teclado,
  con letra 1.3 y 1.8 y la variante de Perfil.
- Revisión (`/code-review`): sin violaciones duras. Se aplicaron los tokens del tema en la grilla, un
  comentario que contradecía a su constante, `plan.md:80` (decía que con texto vacío no se muestra
  nada) y un aviso para el catálogo vacío. Quedó sin cambiar: el hook del teclado repite el patrón de
  `tab-bar.tsx` y la lista de 82 no está virtualizada.
- Verificado: lint, typecheck y los tests de los 4 workspaces. En pantalla, solo en el emulador de
  Android (API 36) y con un arnés temporal que no se commiteó, porque en esta máquina no hay
  credenciales de Supabase: muestra el `SelectorMedio` real con los 82 bancos del relevamiento de MODO,
  no la pantalla real con la base. No se probó en iOS ni en un celular real; los componentes no tienen
  tests de pantalla.
- Errores de la IA en el proceso: una expectativa mal escrita en un test (Santander es `on_hub_list` y
  va antes que Banco del Sol), un alias `@/` que Vitest no resuelve y que rompió un import, y dos veces
  borró o pisó capturas con un comando demasiado amplio; se restauraron o se volvieron a sacar.

---

## 2026-11-15 — Gasto compartido con los datos de la cuenta (issue #130)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI, el navegador del panel
de Claude y Supabase local (Docker). Subagentes: `test-runner`,
`rules-guardian` y las dos revisiones de `/code-review`.

**Objetivo:** corregir G-01, G-02 y G-04 de la revisión del gasto compartido
(`docs/product/revision-gasto-grupo.md`). Con una cuenta real, «Vos» se
evaluaba con los datos de Martín, todas las cuentas tenían a Lucía y Mateo de
contactos y un comercio que no se podía resolver dejaba el resultado
cargando para siempre.

**Prompts principales:**
1. "Leé CLAUDE.md, los ADR 008 a 010, la revisión y el issue #130. Corregí
   G-01, G-02 y G-04; antes de editar, verificá que cada hallazgo siga igual.
   Proponeme un plan y esperá mi OK." Se decidió implementar directo, sin
   spec-kit: es un issue S de bugs y la revisión ya dice cómo corregirlos
   (ADR-007). G-01 y G-02 seguían igual. G-04 había cambiado en parte:
   armar y resultado ya buscaban el comercio en el store, pero si no lo
   encontraban el pedido seguía cayendo en `comercioPorId`, y el resultado no
   mostraba el error.
2. "OK, avanzá." Primero los tests en rojo (10 fallaban por la razón
   esperada), después el código.
3. Al vaciar la lista de contactos se rompía la última línea del test
   «contactos no se guardan» (`persistencia.test.ts`), que el usuario había
   pedido no tocar. Se le preguntó y eligió cambiar solo esa línea: los
   contactos siguen sin guardarse, y G-03 queda afuera.

**Resultado:**
- G-01: «Vos» se evalúa con los medios, las compras, el corpus y el reloj del
  store (`selectEntradasMotor`). «Hoy» sale de ese reloj, no del reloj de
  ejemplo, así que también se corrige G-12 en este camino. Los contactos
  siguen simulados y se evalúan con el mismo corpus.
- G-02: la lista de contactos arranca vacía y aparece el estado vacío que ya
  estaba diseñado. Lucía y Mateo vienen solo al elegir un escenario de demo.
- G-04: el pedido lleva el `Comercio` ya resuelto y se borró `comercioPorId`.
  El resultado muestra el error con «Reintentar» y armar avisa si no hay
  comercio. «¿Pagan entre varios?» ya no se ofrecía para un comercio sin
  rubro (la recomendación es `null`), así que esa pantalla no se tocó.
- Se verificó en la app web con Supabase local y una cuenta nueva, en claro
  y oscuro, antes y después (`docs/design/capturas-130/`). Con el código
  anterior, la cuenta nueva veía a Lucía y Mateo, el grupo decía «Tu Galicia
  Visa crédito… según 3 compras de octubre» (la cuenta solo tenía una
  Santander y ninguna compra) y un comercio desconocido dejaba el resultado
  en el esqueleto.
- Quedó sin verificar en pantalla el error con «Reintentar» del resultado:
  con el comercio ya resuelto, el simulador no falla. Se va a ver con el
  backend real (#56).
- Lo que marcaron las revisiones y se ajustó: el resultado se recalcula si
  cambian los datos de «Vos»; el error se muestra inline, en `error`
  (DESIGN.md); armar no arma el grupo con otro comercio que el que pide la
  ruta; los tests no repiten el pedido.
- Errores de la IA en el proceso: el plan decía que «¿Pagan entre varios?»
  se seguía ofreciendo sin rubro. Recién al leer la pantalla con más detalle
  se vio que no. Además, la base de Supabase local estaba vieja (le faltaban
  migraciones) y se aplicaron las que faltaban con `supabase migration up`,
  sin borrar datos.

---

## 2026-11-15 — «Revisá tu compra»: la promo de cada tarjeta, con la fecha de la compra (issue #144)

**Herramienta:** Claude Code (Opus 5.5), sin spec-kit (issue chica).

**Objetivo:** que el texto debajo de cada tarjeta, al registrar una compra,
hable solo de esa compra y use su fecha, no la de hoy.

**Prompts principales:**
1. "Cuando pongo «Perfumería Raffe» a mano me dice «La promo es solo en
   FarmaPlus»." La pantalla mostraba el «¿por qué no?» de la recomendación (issue #46),
   que explica también las promos de otros comercios del mismo rubro.
2. "Para el ticket no me sirve saber eso. Y si alguien carga tarde una
   compra de una promo que estaba vigente ese día, ¿no debería contar?" El
   reintegro ya se calculaba con la fecha de la compra, pero el texto de
   cada tarjeta usaba la de hoy: la misma pantalla podía decir «Promo
   aplicada» y «La promo venció». Quedó como la issue #144.
3. "Si es del mismo negocio, como Coto, está bien decir «Hoy no aplica, la
   promo es los miércoles»." Se ajustó la regla: el motivo se muestra si la
   promo es de ese comercio; si es de otro comercio o de otro rubro, «No hay
   ninguna promo».

**Resultado:**
- Cada tarjeta dice cuánto devuelve esa compra (estimado, con su base), por
  qué no aplicó una promo de ese comercio (el día, la vigencia, el canal, el
  monto mínimo o el tope agotado) o «No hay ninguna promo». Nunca promos de
  otros comercios.
- El texto y el reintegro salen de la misma cuenta, con la fecha de la
  compra: una compra cargada tarde cuenta con la promo vigente ese día.
- La recomendación antes de comprar no cambió (es de otro equipo).
- Queda anotado en la issue: la app solo conserva las promos vencidas del
  mes en curso, no las de meses anteriores.

---

## 2026-11-15 — Sugerir el comercio del catálogo (issue #134)

**Herramienta:** Claude Code (Opus 5.5), con spec-kit y `spec-critic`.

**Objetivo:** que al registrar una compra, si el nombre del ticket o el
escrito a mano no coincide con un comercio con promos («COTO C.I.C.S.A.»
contra «Coto»), la app sugiera cuál es y el usuario lo confirme.

**Prompts principales:**
1. "Arrancá con la issue #134, pero antes evaluemos cómo se vería: una opción
   con el negocio sugerido para que el usuario elija, el top 3 o un buscador
   si no lo encuentra, así si se leyó el nombre de la sociedad dueña de las
   franquicias se encuentra el nombre comercial del local." Se mostraron
   tres formas de presentarlo y el usuario eligió «top 3 + buscar». Para la
   razón social se propuso buscar los nombres del catálogo dentro del texto
   completo del ticket, en vez de una búsqueda con un modelo de lenguaje.
2. "No hace falta la otra issue para recordar." Se aclaró que la app no
   recuerda la elección del usuario para la próxima vez.
3. "Aplicá las correcciones como las proponés." spec-critic encontró 13
   puntos. Entre ellos: el rubro elegido se perdía al cambiar el nombre,
   «coincide exacto» tenía dos definiciones, y la medición se ajustaba con la
   misma lista que la medía.
4. "Commiteá y seguí con el plan." Para el parecido entre nombres se eligió
   una comparación propia que cuenta letras de diferencia, en vez de la
   librería Fuse.js: es corta, sin dependencias y su umbral se entiende
   fácil («Carrefur» está a una letra de «Carrefour»).
5. "Commiteá y seguí con las tareas." 16 tareas en 3 etapas: la lógica con
   su medición, la pantalla (termina con la prueba del usuario) y el cierre.
6. "Commiteá y arrancá con la etapa 1." La lógica de la sugerencia, con las
   pruebas escritas primero y vistas fallar antes del código. La prueba de
   tiempo falló al correr junto con todas las demás; en vez de aflojarla, se
   hizo más rápida la búsqueda en el texto del ticket.
7. "Commiteá y seguí con la etapa 2." El recuadro de sugerencias, el
   buscador y los cambios en «Revisá tu compra».
8. "Si la promo es solo online, debería dejarme marcar si hice la compra
   online: con FarmaPlus no me tomaba ningún reintegro." Con ticket o a
   mano, la compra se tomaba siempre como hecha en el local, sin forma de
   cambiarlo. "No hagas otra issue, sumalo a esta rama."
9. "Cuando edité el nombre a «FarmaPlu», me seguía sugiriendo primero
   Kansas, el negocio del ticket." Era un error de la spec: el texto del
   ticket seguía mandando aunque el usuario hubiera cambiado el nombre.
10. "Funciona bien, seguí con la etapa 3." Tres revisiones en paralelo: las
    reglas del proyecto, el estilo del código y lo que pide la spec.
11. "Avanzá así y mostrame la bitácora." Se aplicaron los arreglos
    propuestos de las revisiones.

**Resultado:**
- Spec 015: si el comercio no coincide, un recuadro con hasta 3 sugerencias
  (nombre y rubro), «Buscar otro comercio» y «No está en la lista». Si
  coincide, una línea chica de confirmación. Nunca se elige solo y no hace
  falta elegir para guardar.
- Las sugerencias salen del texto del ticket, del nombre sin «S.A.» ni
  sucursal, y de la búsqueda por parecido. Todo en el celular, sin red.
- La medición queda fija en dos listas dentro de la spec: 20 nombres como
  los de tickets reales y 10 comercios que no están en el catálogo.
- Plan: la lógica en un archivo nuevo que se prueba sin celular, el umbral
  ajustado con una lista distinta de la de medición, y el campo «Comercio»
  avisa cuando el usuario termina de escribir.
- Etapa 1 (lógica): con las dos listas de la spec, el comercio correcto
  sale primero en los 20 nombres de tickets y no se sugiere nada en los 10
  comercios que no están en el catálogo. Con 1.000 comercios, una búsqueda
  tarda unos 12 milisegundos.
- Errores de la IA: dos veces, al generar los archivos con un script, los
  saltos de línea de los textos de prueba quedaron mal escritos y hubo que
  corregirlos a mano.
- Etapa 2 (pantalla): debajo del campo «Comercio» aparece la línea de
  confirmación o el recuadro con las sugerencias, «Buscar otro comercio» y
  «No está en la lista». A mano, el recuadro aparece al terminar de
  escribir; con ticket, al abrir. El rubro elegido se guarda con la compra
  y se borra si se cambia el nombre. Con compra por confirmar o desde una
  recomendación no aparece.
- Después de la prueba del usuario: «Revisá tu compra» pregunta «¿Dónde
  pagaste?» («En el local» u «Online») y recalcula la promo; y el texto del
  ticket solo se usa mientras el comercio sea el que leyó el ticket.
- Error de la IA: la spec ponía el texto del ticket por delante de lo que
  escribía el usuario, y no lo vio ninguna revisión hasta la prueba real.
- La segunda prueba del usuario anduvo: «Online» con FarmaPlus y la
  sugerencia después de editar el nombre.
- Revisiones: no se rompe ninguna regla del proyecto. Se arreglaron:
  - el anuncio del recuadro para el lector de pantalla del iPhone;
  - la línea de confirmación también cuando el comercio viene de la
    simulación;
  - el título sin «¿Cuál es?» cuando no hay sugerencias;
  - que tocar una sugerencia con el teclado abierto no dependa del orden
    en que el celular avisa los toques;
  - el orden entre rubros de un mismo comercio, fijo por categoría.
  Además, la regla de cuándo mostrar la ayuda pasó a una función con sus
  pruebas, y el buscador tomó el estilo de los demás buscadores de la app.
- Los documentos de arquitectura explican la sugerencia y que «Revisá tu
  compra» calcula todo con la fecha y el lugar de la compra.

---

## 2026-11-15 — Gasto en grupo con contactos vinculados (issue #54, spec 016)

**Herramienta:** Claude Code (Opus 5.5), con `gh` CLI, spec-kit, Supabase local
(Docker), Deno y el navegador del panel de Claude. Subagentes: `spec-critic`,
`test-runner`, `rules-guardian` y las dos revisiones de `/code-review`.

**Objetivo:** que «¿quién de nosotros paga?» funcione de verdad con los ADR
008 a 010: contactos vinculados por invitación, el motor como función pura
sobre una foto de los integrantes, y la recomendación en una Edge Function.
Hasta ahora las pantallas corrían sobre datos de ejemplo.

**Prompts principales:**
1. "Leé CLAUDE.md, los ADR 008 a 010, la propuesta, la revisión, el alcance,
   la spec 006 y el issue #54. Confirmá que #130 esté mergeado. Reconciliá el
   issue con los ADR y decime qué queda; no escribas código y esperá mi OK."
   #130 no estaba mergeado: era un issue abierto, sin PR. Se mostró que el
   body de #54 era del nivel 0, que la revisión llamaba #56 al backend (#56 es
   el build de EAS) y que no había nada de base, función ni motor de grupo.
   Se propusieron ocho decisiones.
2. "Sí, todas." Decisiones del PO: sumar #130 a #54 (después #130 se mergeó
   por su lado, PR #141); débito y crédito iguales en la división, y el
   reintegro le llega a quien paga; división en pesos enteros con el resto de
   a $1; compras de los contactos reducidas solo en el servidor; integrantes
   sin cuenta solo con nombre; funciones con permisos elevados en un schema
   propio; crear invitaciones por RPC; link `vuelto://`. Se actualizó #54 y se
   abrieron #137, #138 y #139 para lo que queda afuera.
3. `spec-critic` encontró cuatro bloqueantes. Las cuatro preguntas de producto
   fueron al PO: la app podía llamar la función de datos ajenos con su propia
   sesión (se resolvió con una clave de servidor en Vault); repetir consultas
   deja deducir compras (escalones de $100 y avisarlo); la base sobre la promo
   aplicada; y WhatsApp no deja tocar un `vuelto://` («Tengo una invitación»
   para pegarlo). La unidad del empate se definió en la spec: se decide sobre
   lo que se muestra.
4. Plan, tareas e implementación por capas, con los tests primero en cada
   una: motor (Vitest), base (pgTAP antes de la migración), Edge Function y
   app.
5. "Inténtalo de nuevo" (después de un corte de la API) y el OK para hacer
   `supabase db reset` en la base local, que comparten todos los worktrees.

**Resultado:**
- Motor: `recomendarGrupo` y `dividir`. Las 18 situaciones de US1 tienen su
  test, más 100 permutaciones con semilla fija. Dos mutaciones a propósito (el
  desempate y el escalón) las detectan los tests. El consumo de topes pasó a
  un tipo mínimo, `ConsumoDeTope`, que `Compra` cumple.
- Base: `invitaciones` y `contactos` con RLS en la misma migración. Las
  funciones con permisos elevados viven en `contactos_privado`, y
  `datos_de_contactos` exige la clave de Vault. pgTAP: 69 pruebas propias, y
  267 en total con `estructura.test.sql` sin cambios.
- Edge Function `recomendar-grupo` (handler → servicio → repositorios), con
  una lista blanca de lo que sale de un contacto y un test que busca su tope y
  sus compras en todo el JSON.
- App: contactos reales guardados por cuenta, «Tengo una invitación»,
  errores con su acción en cada pantalla, y se borró la simulación del grupo.
- Verificado: lint, typecheck, 1.764 tests, build, `deno check` de las tres
  funciones, pgTAP completo y la integración contra la base local. La Edge
  Function se probó de punta a punta con `functions serve` (200, 400, 401 y
  409, también después de quitar el contacto). El recorrido en la app web se
  hizo con Supabase local y dos cuentas (`docs/design/capturas-grupo-016/`).
- Sin verificar: escanear el QR con la cámara de un teléfono real, y el link
  `vuelto://` en un build de EAS. Un `mis_contactos` dio 401 justo después de
  entrar, en un navegador con una sesión vieja de antes del reset; la causa no
  quedó confirmada, y Armar ahora recarga la lista al abrirse.
- Lo que encontraron las revisiones y se corrigió: el tipo de la app admitía
  la cantidad de compras de un contacto (FR-023); las pantallas llamaban al
  repositorio sin pasar por el store; Invitar invalidaba el link enviado cada
  vez que se abría; el 400 no decía el motivo; faltaba la base de «Vos» cuando
  paga; y `03-frontend.md` estaba desactualizado. En pantalla salieron dos
  más: la fecha del vínculo en UTC y el link de la versión web.
- Errores de la IA en el proceso: escribió la huella del token como `bytea`
  y chocó con la regla de estructura; puso mal un límite en un test de
  validación; y en zsh pasó una lista de archivos sin separar, así que la
  primera renumeración no hizo nada. También tuvo que renumerar la spec de 013
  a 016, porque `main` ya tenía las 013 a 015.

---

## 2026-11-16 — Por qué no llega Carrefour y mejoras a la ingesta

**Herramienta:** Claude Code.

**Objetivo:** entender por qué no llegan promos de algunas cadenas, como
Carrefour, revisar la ingesta de MODO y mejorar lo que haga falta.

**Prompts principales:**
1. "Fijate qué está pasando con el scraping de las promociones y por qué no
   llegan algunas como Carrefour. Verificá y hacé un review de lo que está
   construido." Se leyó el registro de la última corrida y se consultó la
   API pública de MODO: Carrefour tuvo dos promos en octubre de 2026 y las
   dos terminaron. No tiene ninguna vigente; la ingesta las excluye bien.
2. "Creo que el scraping actual está mal: en la página de Coto hay muchos
   bancos adheridos, no solo Macro." Se abrió la página de
   `coto-noviembre26` en un navegador y se comparó con lo que genera el
   mapeo del repo: 20 bancos en la web y 20 filas en la ingesta, sin
   diferencias. La portada de promos pide los datos a las mismas rutas que
   usa la ingesta.
3. "¿Hay algo para mejorar?" y "Ok, dale." Se hicieron los cambios chicos.

**Resultado:**
- La ingesta trae lo mismo que muestra MODO. Carrefour solo va a aparecer
  cuando vuelva a publicar en MODO o si se suma otra fuente.
- Error de la IA: el primer resumen decía que dos de cada tres promos eran
  de Macro. Contaba el rótulo del listado, donde una promo de muchos bancos
  figura como «Bancos adheridos». Por filas publicadas, Macro ronda el 18%.
  Lo corrigió la objeción del usuario.
- El workflow pasa de las 09:00 UTC a las 07:17 UTC: con la hora en punto,
  las corridas de noviembre arrancaron entre 6 y 10 horas tarde.
- Entran también las promos publicadas que todavía no empezaron
  (`NEXT_FOR_PRODUCT`), con su fecha de inicio.
- El resumen de la corrida desglosa lo que el listado deja afuera (por
  estado, tipo y categoría) y controla ocho cadenas grandes.
- El motivo de una falla se imprime al final del registro y en el resumen
  del job de GitHub Actions.
- Queda pendiente, para una issue aparte: bajar el detalle solo de las
  promos nuevas o cambiadas (hoy son 42 minutos para detectar 5 cambios).
## 2026-11-15 — Prueba en Android y tres arreglos que salieron de ella (issues #43, #147, #148, #149)

**Herramienta:** Claude Code (Opus 5.5), con los agentes `rules-guardian` y
`test-runner` y la skill `/code-review`.

**Objetivo:** cerrar la verificación en Android del issue #43 y arreglar lo
que se encontró al probar la app en un celular real.

**Prompts principales:**
1. "Crea un paso a paso con bancos, tarjetas, comercios y resultados
   esperados para probar la aplicación." Se armó una guía con las tarjetas
   para cargar en el perfil, los comercios para buscar y lo que tenía que
   mostrar cada pantalla.
2. "Mira lo que me salió con cada paso que hicimos y dime si terminamos."
   Se revisaron las capturas de pantalla contra la guía. El flujo de compra
   anduvo, pero aparecieron tres problemas.
3. "Mi modelo de celular es Samsung A53, crea las issues necesarias y
   comiénzalas para terminarlas el día de hoy." Se cerró el #43 con el
   modelo del celular y se abrió un issue por problema, cada uno en su rama.

**Resultado:**
- #43: verificado en un Samsung A53 con Expo Go (SDK 58) y cerrado.
- #147: MODO escribe el mismo local de varias formas («McDonald's» y «Mc
  Donald's»), y la app los trataba como dos comercios distintos, así que se
  perdía la mejor promo. El motor ahora compara los nombres sin espacios ni
  puntuación, y el buscador muestra una sola entrada. «Coto» y «Cotto»
  siguen siendo dos comercios distintos.
- #148: «Por qué no los otros» listaba promos de otros comercios del rubro.
  Ahora cada medio aparece una sola vez, «Sin promo para esta compra».
- #149: la torta de Inicio sumaba el tope de todas las promos del corpus
  (≈$13 millones con una cuenta nueva). Ahora suma solo los topes que ya
  tienen compras este mes y, sin compras, lo dice en vez de mostrar una
  cifra.
- Decisión de la IA: con dos escrituras del mismo comercio, se muestra el
  primer nombre que llegó. Ordenar por nombre convertía «COTO» en «coto».
- Revisiones: `rules-guardian` no encontró nada contra las reglas del
  proyecto. `/code-review` pidió darle un id propio al comercio escrito solo
  con símbolos, unificar el texto de la torta sin compras y actualizar
  `DESIGN.md`, y se arregló.
- Quedan fuera:
  - los comercios habituales del perfil se siguen comparando sin quitar la
    puntuación, igual que el índice único de la base;
  - la torta sin compras la tiene que revisar diseño.

---

## 2026-11-16 — Probar la app antes de crear la cuenta (issue #112, spec 012 US5)

**Herramienta:** Claude Code (Opus 5.5), con los agentes `rules-guardian` y
`test-runner` y la skill `/code-review`.

**Objetivo:** que una persona nueva pueda elegir sus tarjetas y sus
comercios y ver una primera recomendación sin crear una cuenta, y que todo
lo elegido pase a la cuenta cuando la crea al final.

**Prompts principales:**
1. "Mira mis asignaciones y ve que podemos hacer hoy." Se revisaron los
   issues asignados y se eligió el #112, que ya tenía spec y tareas.
2. "Sí, arrancá #112" y "Sí, seguí", una vez por etapa: guardar lo elegido
   en el celular, las pantallas sin cuenta, «Revisá tu email» y la parte de
   privacidad.
3. "La pruebo en mi celular, dame el paso a paso." Supabase local no
   arrancó en la compu (el CLI se rompe en Windows), así que se armaron
   cinco escenarios para probar en Expo Go contra el Supabase del equipo,
   con cuentas de prueba.
4. "Pude con Coto pero no Carrefour, ve por qué pasa esto." La IA consultó
   la base: no hay ninguna promo de Carrefour, y el buscador solo muestra
   comercios con promos.

**Resultado:**
- La bienvenida tiene «Empezar» sin cuenta. Lo elegido (tarjetas,
  comercios y nombre) queda en el celular como borrador por 30 días, y si
  la app se cierra a mitad de camino, la bienvenida ofrece «Seguir donde
  quedé».
- La recomendación de la primera pantalla sale del motor con las tarjetas
  del borrador, sin red ni cuenta (ADR-010).
- Al final, «Guardá tu perfil» crea la cuenta y pasa el borrador. Si la
  cuenta ya tenía tarjetas o comercios, se quedan esos y la app lo avisa
  («Tu cuenta ya tenía tarjetas: quedaron esas»). Si falla una parte, se
  reintenta la próxima vez que se abre la app.
- Si el proyecto pide confirmar el email, aparece «Revisá tu email» y el
  borrador se pasa al entrar. `docs/product/privacidad.md` dice qué guarda
  el borrador y cuándo se borra.
- Revisiones: `/code-review` encontró que el vencimiento usaba otro reloj,
  que una invitación pendiente se perdía, que una falla parcial dejaba el
  borrador trabado y que el nombre se guardaba antes de crear la cuenta.
  Se arregló todo. `rules-guardian` no encontró nada contra las reglas.
- Prueba en el celular: pasaron la cuenta nueva, cerrar la app a mitad de
  camino y entrar a una cuenta que ya tenía datos. «Revisá tu email» no se
  pudo probar porque el proyecto no pide confirmar el email.
- Queda fuera: el buscador no deja marcar un comercio sin promos (como
  Carrefour hoy). Pasa igual sin el #112.

---

## 2026-11-17 — Presentación del MVP: video, un teléfono por slide y nuevo reparto

**Herramienta:** Claude Code (Sonnet 5.5).

**Objetivo:** ajustar el deck de la entrega del MVP (`docs/presentacion/`): sumar el
video de presentación, mostrar la app con un solo teléfono por slide, reducir el texto
y repartir mejor las secciones entre los cuatro integrantes.

**Prompts principales:**
1. "tiene que ser algo similar a lo anterior, pero tampoco repitiendo tanta
   información que ya hemos dado, sino más mostrando los avances de la
   aplicación y tal vez más las pantallas" (sesión anterior, mismo trabajo).
2. "habría que poner este video al principio" y "seguís sin poner las capturas
   reales en la presentación, hacelo": se rehicieron las capturas de grupo con
   dos cuentas locales.
3. "todas las slides tienen demasiada información de más… tener solo un
   'teléfono' en la slide, e ir mostrando el proceso como si fuese en vivo":
   se rediseñó el deck con animaciones (skill `emil-design-eng`).
4. "deberíamos repartirlo mejor": Joaquín pidió redistribuir las secciones; la
   IA propuso un reparto, Joaquín lo ajustó (agenda después del problema y la
   solución, sin demo en vivo) y se aplicó en el guion y en el orden de las
   slides.

**Resultado:** deck de 14 slides con el video primero, capturas animadas y
agenda; guion con el reparto y los tiempos (9:41 con el video). PRs #157, #160
y #162.

**Quedó sin verificar:** ensayo completo con cronómetro y audio del video en el
proyector.

---

## 2026-11-17 — Auditoría de secretos y privacidad antes del pitch (issue #55)

**Herramienta:** Claude Code (Sonnet 5.5), con el agente `rules-guardian`.

**Objetivo:** reunir evidencia de RNF-04 a RNF-07: sin keys de Gemini, Groq ni
service role en la app, sin imágenes de ticket en Storage ni en la base, y toda tabla
con RLS. Con un script para el CI y un informe corto.

**Prompts principales:**
1. "Implementá el issue #55 (`gh issue view 55`) y abrí un PR que lo cierre" (la
   sesión de coordinación lo repartió junto con otros issues en paralelo).

**Decisiones de la IA que conviene revisar:**
- El script prueba primero que el detector detecta (plantó 5 keys falsas): un "0 resultados"
  de un detector que no detecta no prueba nada. Nunca imprime una coincidencia.
- La service role key se detecta decodificando el payload de cada JWT (`role=service_role`),
  no por el prefijo, para no marcar la anon key, que es pública y sí va en el bundle.
- La base local de la prueba se levantó con otro `project_id` y otros puertos (cambio no
  commiteado) porque el stack del proyecto ya estaba corriendo desde otro checkout.

**Resultado:** `scripts/auditar-secretos.sh` + job `auditar-secretos` en el CI, test pgTAP
`privacidad_storage.test.sql` e informe en `docs/product/auditoria-privacidad.md`.

**Quedó sin verificar:** el extractor de Gemini (#51) todavía no existe; hay que repetir la
pasada cuando llegue. La prueba con el valor literal de las keys reales es solo local.
## 2026-11-17 — Estado real del MVP y revisión de issues (issue #132)

**Herramienta:** Claude Code (Sonnet 5.5), sesión lanzada desde otra sesión de
Claude Code.

**Objetivo:** poner al día `docs/product/estado.md` (decía «Sprint 1, el motor
tiene solo el esqueleto») y `docs/product/pendientes.md`, y revisar contra el
código y el historial los issues abiertos que parecen resueltos (#43, #35, #31,
#50, #82, #79 y #103), sin cerrar ninguno.

**Prompts principales:**
1. "Implementá el issue #132 y abrí un PR que lo cierre": reescribir el estado
   real (hecho, falta, simulado), revisar `pendientes.md` ítem por ítem y dar
   un veredicto con evidencia por issue.
2. Reglas dadas: solo documentación, no cerrar ni comentar issues en GitHub
   (la persona decide a partir de la tabla del PR), no marcar como hechos los
   issues que están implementando otras sesiones (#137, #139, #110, #55) y
   escribir «sin verificar» lo que no se pueda comprobar.

**Resultado:** `estado.md` y `pendientes.md` reescritos con fecha de
relevamiento; tabla de veredictos en la descripción del PR. En el camino
aparecieron dos cosas que el repo no mostraba: el workflow `migraciones.yml`
falla en cada corrida por un secret sin cargar (`SUPABASE_DB_URL`) y la ingesta
programada no tiene corridas el 16 y 17/11. Ninguna se tocó, quedaron anotadas
en `pendientes.md`.

**Quedó sin verificar:** si la base alojada tiene las 12 migraciones, si hay un
APK de respaldo generado, el conteo actual de promos publicadas y todo lo que
depende de la cátedra (equipo, exclusiones, formato de requisitos).
## 2026-11-17 — Confirmar la compra por confirmar escaneando el ticket (issue #110, spec 012 US2)

**Herramienta:** Claude Code (Sonnet 5.5), en una sesión lanzada desde otra sesión de Claude Code.

**Objetivo:** que «Escanear ticket» cruce el ticket con la compra por confirmar (spec 012
US2, tareas T021–T025) sin rehacer lo que ya estaba en `main`.

**Prompts principales:**
1. "Implementá el issue #110 y abrí un PR que lo cierre. Primero verificá el estado
   real: revisá qué de la spec ya existe en el código para no rehacer nada."
   La IA encontró hecho `borradorDesdePorConfirmar` con ticket, la sugerencia sin
   marcar en `revisa.tsx`, el ticket de ejemplo con la fecha de hoy y el escenario
   «sin red». Faltaban `normalizarComercio`, `ticketCoincide` y las preguntas de
   `escanear.tsx`.

**Resultado:** `ticketCoincide` (palabra entera, sin tildes ni puntuación, fecha no
anterior a la simulación) y `coincidenteConTicket` (la más reciente) con tests;
`escanear.tsx` pregunta «¿Este ticket es de tu compra en X?» desde la tarjeta cuando no
coincide y «¿Es tu compra por confirmar en X?» desde otro escaneo cuando sí; «No» sigue
como ticket suelto; un ticket del comercio pero anterior a la simulación se avisa y sigue
como suelto (US2-6); si la lectura falla, «Confirmar a mano». La decisión es la función pura
`cruzarConTicket`. `rules-guardian` y `/code-review` (estándares y spec) corrieron antes del PR;
el de spec encontró el aviso de US2-6 que faltaba.

**Quedó sin verificar:** el recorrido completo en el teléfono (quickstart 3 y 4); las
pantallas de Expo no tienen tests automáticos.
## 2026-11-17 — Armar grupo sin contactos y aviso de «solo evaluamos a Vos» (issue #139, G-11)

**Herramienta:** Claude Code (Sonnet 5.5), en una sesión lanzada desde otra sesión
que repartía issues del gasto en grupo.

**Objetivo:** que Armar grupo no sea un callejón sin contactos (estado vacío que lleva
a Invitar) y que el resultado diga cuando nadie más que «Vos» tiene datos.

**Prompts principales:**
1. "Implementá el issue #139 y abrí un PR que lo cierre": con el contexto del
   hallazgo G-11 de `docs/product/revision-gasto-grupo.md`, sin spec-kit (issue S).

**Resultado:** `grupo/armar.ts` decide el estado vacío y el texto del pie (con
tests); `vistaDeGrupo` suma `aviso` cuando el grupo no tiene contactos vinculados
(con tests); Armar muestra el estado vacío con «Invitar a alguien» y el resultado
muestra el aviso.

**Quedó sin verificar:** las dos pantallas no se probaron en un dispositivo ni en
el simulador; solo lint, typecheck y tests.
## 2026-11-17 — La invitación no se pierde con «Ya tengo cuenta» (issue #137, hallazgo G-07)

**Herramienta:** Claude Code (Sonnet 5.5), sesión lanzada desde otra sesión de Claude Code.

**Objetivo:** que quien abre un link de invitación y entra con una cuenta existente llegue
a la pantalla de aceptación, y que `invitacionPendiente` se consuma una sola vez.

**Prompts principales:**
1. "Implementá el issue #137 y abrí un PR que lo cierre" (con el contexto de ADR-008 §1 y
   el hallazgo G-07).

**Resultado:** al leer el código, `(tabs)/_layout.tsx` ya redirigía a la invitación
pendiente (sumado en el PR de la revisión del #112), así que el flujo funcionaba pero sin
test. Se sacó esa decisión a una función pura (`perfil/destino.ts`, `destinoDeTabs`) y se
cubrió con tests del flujo (sesión, perfil listo, onboarding, consumo único). Además, `/i/[token]`
con sesión pero sin perfil listo ya no manda a Bienvenida: va a la raíz y las tabs esperan
el perfil y vuelven a la invitación.

**Quedó sin verificar:** el recorrido completo en el celular (Expo Go) con un link real.

---

## 2026-11-17 — Qué hace «Confirmar» en el resultado del grupo (issue #138, hallazgo G-09)

**Herramienta:** Claude Code (Sonnet 5.5), sesión lanzada desde otra sesión de Claude Code.

**Objetivo:** que «Confirmar» en el resultado del gasto en grupo haga algo coherente con
ADR-008 §6, según la decisión que tomó el PO (17/11/2026).

**Prompts principales:**
1. "Implementá el issue #138 y abrí un PR que lo cierre": si paga «Vos», crear la compra
   por confirmar con el medio recomendado (como «Usar» en la compra individual); si paga
   otro, dejar el aviso con un texto que diga que cada uno registra lo suyo. Registrar la
   decisión en la documentación.

**Resultado:** `grupo/confirmar.ts` (puro: la compra por confirmar de «Vos», la etiqueta y el
aviso) y el thunk `usarRecomendacionDeGrupo`, con tests. `vistaDeGrupo` suma `medioPropioId`
(el id del medio propio de quien paga, que el resultado no traía). El botón dice «Voy a pagar
yo» si pagás vos y «Listo» si paga otro. Decisión registrada en ADR-008 §6 (actualización),
spec 016 y G-09 de `revision-gasto-grupo.md`.

**Decisiones que tomó la IA, a revisar:** el monto de la compra por confirmar es el de la
compra entera (la pagás vos); el botón cambió de «Confirmar que…» a «Voy a pagar yo» / «Listo»
(DESIGN.md §8 no usa «Confirmar» para esto); no navega al paso «Pagá con…»: avisa y vuelve,
como antes.

**Quedó sin verificar:** el resultado en el celular o el simulador; solo lint, typecheck y tests.

---

## 2026-11-17 — Cruzar el ticket con la compra por confirmar (issue #110)

**Herramienta:** Claude Code (Opus 5.5), sin spec-kit (las tareas ya estaban en la spec 012).

**Objetivo:** que al escanear un ticket la app sepa si es de la compra que se simuló, sin
confirmarla en el comercio equivocado ni dejarla duplicada.

**Prompts principales:**
1. "¿Quedan issues por tomar? No solo mías." Se listaron las abiertas y se marcaron las que
   parecían ya resueltas.
2. "Revisá la #110 y la #105." La issue #105 depende de la #110. A la #110 le faltaba el cruce
   del ticket: desde una compra por confirmar, un ticket de otro comercio se confirmaba igual en
   el comercio simulado, y escaneando suelto la compra quedaba colgada (y podía registrarse dos
   veces).
3. "Un ticket de antes de simular no puede ser de esa compra." Se trata como compra aparte, con
   un aviso.
4. "Si la búsqueda devuelve primero el comercio de la compra simulada, no debería preguntar,
   pero tiene que poder cambiarse." El cruce usa la sugerencia de comercio de la issue #134 en
   vez de la regla más simple de la spec 012; el comercio se puede cambiar en «Revisá tu compra».
5. "Desde la tarjeta me dijo que el ticket era de otra fecha y solo me dejó cargarlo aparte:
   debería preguntarme si es un error y es de esa compra." El aviso ahora ofrece las dos
   opciones.
6. "Simulé en Coto, escaneé un ticket de Bonafide desde el recorrido y no me preguntó nada."
   Probando con el ticket de ejemplo se vio que, cuando el comercio no tenía promo, el recorrido
   saltaba directo a cargar la compra a mano: no quedaba compra por confirmar ni se podía
   escanear. "¿Qué tiene que ver la compra por confirmar con que haya o no promo? ¿No deberían
   seguir el mismo camino?" Se unificó.
7. "Diferenciemos: medio de pago para Visa o Master, y tarjeta solo para el recuadro «Por
   confirmar»."
8. Al abrir el PR apareció que otro integrante había hecho la misma issue en paralelo (PR #165,
   ya en `main`). "La 1 y avisale en el PR": se dejó un solo cruce, el acordado con el usuario,
   sumando tres detalles de esa versión (la tarjeta vencida durante el escaneo, la fecha mal
   leída y la compra más reciente cuando coinciden varias), y se le avisó con un comentario.

**Resultado:**
- Desde la compra por confirmar: si el primer comercio sugerido es el simulado (o el ticket no
  trae comercio), sigue sin preguntar; si es otro, pregunta «¿Este ticket es de tu compra en
  X?»; si el ticket es de antes de la simulación, avisa y lo carga como compra aparte.
- Escaneando suelto: si el ticket coincide con una compra por confirmar, pregunta «¿Es tu
  compra por confirmar en X?». Así no queda la compra colgada ni registrada dos veces.
- La app nunca decide sola: pregunta, y el comercio siempre se puede cambiar después.
- El aviso de ticket anterior a la simulación ofrece «Cargar como compra aparte» y «Es de mi
  compra en X», por si la fecha se leyó mal; con esa opción la fecha arranca en el día de la
  simulación y se puede cambiar.
- Con o sin promo, el recorrido es el mismo: queda la compra por confirmar y se puede escanear o
  cargar a mano. Sin promo, la compra por confirmar queda sin medio de pago, que se elige al
  confirmarla.
- Error de la IA: hizo varias pruebas antes de encontrar el problema, cuando con revisar el
  camino sin promo alcanzaba; el usuario lo marcó.
- Contratiempos: al traer los cambios de `main`, los tests fallaron porque el motor compilado
  estaba viejo (hay que recompilarlo cuando cambia, como dice CLAUDE.md), y el chequeo de tipos
  falló por un archivo de rutas generado viejo; ninguno de los dos era un error del código.

---

## 2026-11-17 — Revisión de issues abiertas: #139, #82 y #35

**Herramienta:** Claude Code (Opus 5.5).

**Objetivo:** cerrar las issues que ya estaban resueltas o reemplazadas.

**Prompts principales:**
1. "¿Quedan issues por tomar? ¿Cerraste las que estábamos mirando?" Se listaron las abiertas y
   se marcaron tres que parecían resueltas.
2. "Revisá la #139, la #82 y la #35." Se compararon con el código y las decisiones.
3. "Hacé las tres."

**Resultado:**
- Issue #139 (estado vacío en «Armar grupo»): cerrada, ya la había hecho el PR #164.
- Issue #35 (sembrar promos a mano): cerrada como reemplazada por la ADR-011, que decidió que
  las promos nunca se cargan a mano.
- Issue #82 (publicar la web en cada merge): el workflow ya andaba; faltaba que la
  documentación dijera que la web se publica sola. Se actualizó y se cerró. La versión de prueba
  por PR queda como mejora.

---

## 2026-11-17 — Informe de precisión del lector de tickets (issue #10)

**Herramienta:** Claude Code (Opus 5.5).

**Objetivo:** dejar escrito el informe de acierto por campo que pedía la issue #10 (RNF-09).

**Prompts principales:**
1. "La precisión del lector ya la cerré, ya la probé varias veces." La issue estaba cerrada, pero
   faltaba el informe que pedía su criterio. "Armá el informe." Se avisó que lo registrado no
   alcanzaba para 15-20 tickets, para no inventar números.
2. "Dejame probar con algunos tickets más." El usuario probó en el celular y pasó los resultados
   ticket por ticket (Pastasole y Cardano, uno muy arrugado), sin fotos ni datos personales.
3. "Ya con esos está bien, cerrá el ticket con eso."

**Resultado:**
- `docs/product/precision-extractor.md`: 5 tickets medidos (3 de la issue #48 y 2 nuevos).
  Monto, fecha y comercio, 5 de 5; medio de pago, 3 de 3 (en 2 tickets no figuraba).
- Quedan escritos los límites (muestra chica y pocos rubros), el dato personal que se escapó en
  la issue #48 y cómo se corrigió, y una tabla para seguir sumando tickets.
- `estado.md` y `pendientes.md` dicen que el lector ya se midió.

---

## 2026-11-17 — La letra chica con Gemini pasa a ser una mejora (ADR-014)

**Herramienta:** Claude Code (Opus 5.5).

**Objetivo:** decidir si hace falta Gemini para el MVP y dejar la presentación al día.

**Prompts principales:**
1. "¿Se está corriendo la ingesta todos los días con la API pública?" Sí: el historial de GitHub
   Actions muestra corridas diarias, con una falla el 10/11 y un día sin corrida (16/11).
2. "Entonces lo de Gemini no haría falta: no scrapeamos la letra chica." La API trae casi todo
   ordenado; solo dos datos quedan en la letra chica (si la promo se suma con otras y en qué
   provincia vale).
3. "Pongámoslo como una mejora, no como algo necesario." Para no afirmar sin datos se hizo un
   muestreo: 100 de las 1.830 promos del día. Ninguna promo general estaba limitada a una
   provincia (las que nombran un lugar son de locales puntuales) y solo 4 decían que se suman.
4. "Armá la ADR y los comentarios. En la presentación, sin decir 'API de MODO', Gemini como
   mejora, y la precisión del lector ya no como algo que falta, en un HTML nuevo."

**Resultado:**
- ADR-014: leer la letra chica con Gemini pasa a ser una mejora posterior al MVP, con el
  muestreo como evidencia y los riesgos aceptados escritos.
- `vuelto-mvp-v2.html`: la ingesta toma una API pública; Gemini aparece como mejora para los
  detalles de la promo; la lectura del ticket figura como medida; también se corrigieron las
  issues ya cerradas (#138, #139, #55) y el CI con 7 chequeos. A pedido del usuario, la slide
  10 no muestra el bloque de Gemini (se menciona de palabra), y la slide 11 usa la corrida del
  17/11 (3244 promos publicables; 1 de las últimas 10 corridas falló).
- El guion usa la v2: la lectura del ticket como medida, la letra chica como mejora y los
  números de la corrida del 17/11.
- `CLAUDE.md`, `estado.md` y `pendientes.md` al día; `CLAUDE.md` ya no dice que la ingesta usa
  Playwright.
- Error de la IA: la primera búsqueda de provincias confundió «Cabal» (la red de tarjetas) con
  «CABA»; leyendo los fragmentos a mano se vio que casi todas las menciones eran texto legal.

---

## 2026-11-28 — Spec 017, base de la fuente nueva: página, robots.txt y paginas_modo (issue #177)

**Herramienta:** Claude Code (Opus 5.5), `/speckit-implement` limitado a T001-T009, con
subagentes para escribir en paralelo las pruebas de `pagina.ts`, `robots.ts` y la pgTAP.

**Objetivo:** dejar lo que necesitan todas las historias de la spec 017: fixtures reales,
lectura del payload de la página de una promo, `robots.txt` según RFC 9309 y la tabla privada
`paginas_modo`.

**Prompts principales:**
1. "Implementá los issues #177 y después #178 [...] con un PR por issue. Pruebas primero, sin
   red [...]. Ninguna dependencia nueva. T001 es la única tarea que toca la red [...]. Nunca
   pidas nada bajo /api/."

**Resultado:**
- T001: se bajaron las 6 páginas y el `robots.txt` (1,2 s de pausa, agente `VueltoBot/1.0`), se
  recortaron al payload que usa la ingesta (4 filas en 3 `push`) y se verificó que el objeto de
  la promo del recorte es igual al de la página entera. El sitemap chico se armó a mano.
- `extraerPagina` (`pagina.ts`) lee el payload RSC sin dependencias; el largo de las filas `T`
  se cuenta en bytes UTF-8. `robots.ts` implementa RFC 9309. 76 pruebas nuevas, sin red.
- Migración `paginas_modo` con RLS y sin policies (solo `service_role`) y su prueba pgTAP. La
  prueba estructural suma `paginas_modo` a las tablas sin policies a propósito.
- Desvío de la spec, documentado: T006 pedía que `/promos/api/rewards/x` diera prohibido, pero
  con RFC 9309 `Disallow: /api/` solo alcanza rutas que empiezan con `/api/`. La prueba deja
  constancia de que esa ruta la frena el cliente (FR-001, T010), no `robots.txt`.
- "Corregila acá": la misma premisa estaba en `spec.md` (motivo de la spec, US1, contexto relevado)
  y en `fuentes-promos.md`. Se corrigió: FR-001 queda como decisión prudente propia (la API es
  interna de la web de MODO y las páginas son las que MODO publica para bots), no como algo que
  exija `robots.txt`. El documento de la auditoría legal no está en el repo y no se tocó.

---

## 2026-11-28 — Spec 017, US1: la ingesta pide solo páginas públicas (issue #178)

**Herramienta:** Claude Code (Opus 5.5), `/speckit-implement` limitado a T010-T013, en la misma
sesión que #177.

**Objetivo:** el cliente de páginas públicas de MODO con agente identificado, pausa, reintentos y
`robots.txt`, más la opción `--fuente`, sin cambiar la corrida de hoy.

**Prompts principales:**
1. (El mismo pedido de #177.) "Con --fuente api (el valor por defecto) el comportamiento de hoy no
   cambia: las pruebas existentes tienen que seguir pasando."

**Resultado:**
- `paginas-modo.ts`: `robots()`, `sitemap(url)` (120 s) y `pagina(slug)`. Rechaza cualquier ruta
  con `/api/` antes de pedirla y lo prohibido por `robots.txt`; no sigue redirecciones solo (una
  fuera de `/promos/<slug>` da `inexistente`); un 403 frena la corrida. Un `calculated_status`
  desconocido da `no_se_pudo_leer`, nunca un estado supuesto.
- La espera del 429 y los valores por defecto de los reintentos pasaron a `reintentos.ts`, que
  usan los dos clientes; las pruebas de `modo.ts` siguen iguales y pasan.
- `--fuente api|paginas` (por defecto `api`). Con `paginas` nunca se crea el cliente de la API y,
  como el mapeo llega con US2, la corrida solo pide y clasifica: con `--aplicar` es un error.
- Prueba de integración de SC-001 con el `fetch` falso: 0 pedidos a `/api/`, todos permitidos, el
  agente en cada uno y ≥ 1 s entre pedidos.
- Las dos pruebas existentes de `opcionesDeArgumentos` comparan el objeto entero: se les sumó
  `fuente: "api"`, que es justamente el valor por defecto que no cambia.

---

## 2026-11-28 — Spec 017, US2: el corpus sale de las páginas y se mide contra la base (issue #179)

**Herramienta:** Claude Code (Opus 5.5), tareas T014 a T028 de `specs/017-ingesta-paginas-publicas/`,
con una pausa obligatoria para que una persona revisara los catálogos.

**Objetivo:** mapear cada página pública a las mismas filas que hoy da la API, con los mismos
`fuente_id`, y poder medirlo contra la base con `--comparar` sin escribir nada.

**Prompts principales:**
1. Pedido inicial (resumido): implementar T014 a T028 en orden; T014 contra la base de producción,
   solo lectura, pausa de 1,2 s y nunca `/api/`; después proponer las tablas y "PARÁ ACÁ y mostrame
   las tablas propuestas para que las revise antes de seguir. Son catálogos revisados por una persona
   (FR-013, FR-014): no los des por buenos solos."
2. "Mapeo determinístico, sin modelo de lenguaje; ante la duda se descarta, nunca se adivina un
   banco, una categoría ni un porcentaje. El fuente_id sigue la regla de hoy (FR-018). --comparar no
   escribe nada."
3. Revisión de las tablas: la persona aprobó las cuatro recomendaciones (códigos de segmento de
   Macro con «g» = cliente general; cadenas grandes como etiquetas de categoría; porcentaje con
   cuotas aceptado; «Banco Columbia (Sólo en app bancaria)» sin alias).

**Resultado:**
- El relevamiento (1.115 páginas, solo lectura) quedó en `relevamiento.md`. Mostró lo que la spec
  suponía mal: `next_for_product` en vez de `scheduled` (12 páginas hacían fallar la corrida), que
  «Play Digital S.A.» aparece también en la letra chica de los bancos, que solo 104 páginas tienen
  sección de entidades y que la mayoría de las etiquetas no nombra una categoría.
- `etiquetas.ts` y `ALIAS_ENTIDADES` con lo aprobado; `entidades.ts` (R5), `mapear-pagina.ts`
  (tabla de equivalencias, FR-015, FR-016, FR-018), `comparar.ts` y `--comparar`; FR-018 con
  `comprasEnElPeriodo`; la fuente de páginas no escribe `bancos`; entradas de `workflow_dispatch`.
- Decisiones de la IA, documentadas en el código: `has_differential_amount` (4 páginas, todas de
  Coto) y `apply_to_pct` no se usan; `offer_caps` no vacío da formato desconocido porque su forma
  nunca apareció; una promo cuyo nombre dice otro porcentaje que la tarjeta se descarta; «Business»
  en la tarjeta es nivel de cliente.
- Comparación sin red con las páginas guardadas: 13,1 % de filas reproducidas, lejos del 90 % de
  FR-025. Las causas: 1.153 filas sin categoría determinable por etiquetas, 590 sin banco, 415 de
  nivel de cliente y 240 con `cap_type = bank`, que ahora es un tope por banco y antes uno
  compartido. Con estas reglas el cambio de fuente no pasa.

---

## 2026-11-29 — Spec 017, US3: sitemap y barrido lento (issue #180)

**Herramienta:** Claude Code (Opus 5.5), `/speckit-implement` limitado a T029-T034, en dos tandas.

**Objetivo:** que la ingesta sepa qué páginas de MODO pedir cada día sin recorrer las ~32.000 del
sitemap, en paralelo con el issue #179, que trabaja otra persona.

**Prompts principales:**
1. Revisar qué issues nuevos había y de qué se trataban.
2. Ver si los issues #178 y #179 ya tenían ramas y si se podía avanzar con otro issue de la ingesta
   sin pisar el trabajo de un compañero.
3. Arrancar el issue #180 desde la rama que ya tiene el código del issue #178, sin depender de la
   rama del issue #179.
4. Commitear la primera parte y esperar a que se mergee el PR #186 para el resto.
5. Con el PR #186 ya mergeado, traer `main` a la rama y terminar el issue.
6. Pasar la revisión de código (`/code-review`) y corregir lo que encontró; dejar escrito en el
   contrato que `--barrido` va solo con la fuente de páginas.

**Resultado:**
- La ingesta ya puede leer el sitemap de MODO y quedarse solo con las páginas de promos, en orden.
  Si el sitemap está caído, sigue con las promos que ya conoce.
- Decide qué páginas pedir en cada corrida: las promos activas, las que hay que revisar todos los
  días, las nuevas, las destacadas y un lote de 200 que recorre de a poco el resto del sitio. La
  primera corrida no pide el sitio entero.
- Lleva la cuenta de cada página y solo da de baja una promo cuando MODO dice dos días seguidos
  que ya no existe.
- La primera parte se hizo antes de que se mergeara el PR #186, porque no tocaba lo mismo. La
  conexión con la corrida se hizo después, sobre la versión nueva, para no pisar ese trabajo. Al
  traer `main` solo hubo un conflicto en esta bitácora, y se dejaron las dos entradas.
- Ahora la corrida con las páginas públicas usa todo esto: lee y guarda el registro en la base
  (nunca en modo prueba ni en la comparación), y se puede cambiar el tamaño del barrido con
  `--barrido`.
- La corrida diaria de siempre (con la API) no cambia.
- La revisión encontró un caso que podía hacer pedir el sitio entero: si la primera corrida tenía
  el sitemap caído, la siguiente tomaba las ~32.000 páginas como nuevas. Se corrigió: la primera
  corrida es la que todavía no vio nunca el sitemap. También se corrigió que una promo que sale
  del sitemap deje de revisarse todos los días (solo si el sitemap se leyó entero), que el reloj
  se tenga que pasar siempre desde afuera, y que la comparación no informe bajas que no ocurren.

---

## 2026-11-29 — Spec 017, US4 y cierre de la etapa A (issue #181)

**Herramienta:** Claude Code (Opus 5.5), `/speckit-implement` limitado a T035-T041, en la misma
sesión que el issue #180.

**Objetivo:** que, si MODO cambia sus páginas, la corrida falle con un motivo claro sin dar de baja
promos vigentes, y que el resumen de cada corrida informe todo lo que pide la spec.

**Prompts principales:**
1. Seguir con el issue #181 una vez mergeado el PR #187.
2. Preguntas en el medio para entender la fuente nueva: si las promos se bajan con Playwright y qué
   significa la opción `--fuente api`.

**Resultado:**
- Si la página de una promo publicada deja de traer los datos de la promo, la corrida lo toma como
  un cambio de formato de MODO: falla con el motivo, no da de baja la promo y la vuelve a revisar
  al día siguiente. Si la página nunca fue una promo, se anota y la corrida sigue.
- El resguardo de siempre (no escribir si se publicaría menos de la mitad de las promos) también
  vale para la fuente nueva, con su prueba.
- El resumen de la corrida en GitHub Actions ahora dice cuántos pedidos se hicieron (y cuántos
  reintentos), cuántas páginas fueron nuevas, revisadas o del barrido, qué bancos y etiquetas no se
  pudieron resolver, los avisos y cuántas promos tiene cada cadena grande en la base y en la corrida.
- Se actualizó el relevamiento de fuentes con cómo se leen ahora las páginas de MODO y con la
  cláusula de sus términos que prohíbe el acceso automatizado (el cambio reduce el riesgo, no lo
  elimina). El documento de la auditoría legal no está en el repo, así que no se tocó.
- Pasan lint, typecheck y todas las pruebas del repo. La prueba de la base (`supabase test db`) la
  corre el CI, porque en esta máquina no está la CLI de Supabase.

---

## YYYY-MM-DD — Título de la sesión

**Herramienta:**

**Objetivo:**

**Prompts principales:**
1.

**Resultado:**
