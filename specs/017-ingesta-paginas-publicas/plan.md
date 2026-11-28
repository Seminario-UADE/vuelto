# Implementation Plan: Ingesta de MODO desde sus páginas públicas, no desde su API

**Branch**: `claude/audit-promotion-ingestion-bbf019` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

**Input**: [spec.md](spec.md) v2, con la crítica resuelta ([critica.md](critica.md)) y una muestra de
unas 15 páginas de MODO relevada el 2026-11-27 ([research.md](research.md)).

## Summary

La ingesta deja de pedir `www.modo.com.ar/promos/api/rewards/*` y lee la página pública de cada promo
(`/promos/<slug>`). Esas páginas traen embebido, en el payload de React Server Components, casi el
mismo objeto que la API: estado, fechas, días, canal, redes, monto mínimo y tope. Se mapea con una
tabla de equivalencias explícita. Lo que la página no trae estructurado sale con reglas fijas, sin
modelo de lenguaje:

- los **bancos**, de la sección "Entidades Adheridas" de la letra chica, nombre por nombre contra el
  catálogo de Vuelto;
- la **categoría**, de una tabla revisada de etiquetas de búsqueda;
- el **porcentaje**, del texto de la tarjeta.

Las promos nuevas se descubren con `sitemap.xml` y un registro de páginas en una tabla privada nueva,
más un barrido lento de 200 páginas por corrida. Cada corrida respeta `robots.txt` según RFC 9309.

El cambio se hace en **dos etapas**:

- **A, este plan**: la fuente nueva convive detrás de `--fuente paginas`, con un modo comparación
  contra la base.
- **B, PR aparte**: se pasa a la fuente nueva y se borra el cliente de la API, solo si el reporte
  muestra 90 % o más de filas reproducidas y todas las cadenas grandes.

## Technical Context

**Language/Version**: TypeScript (repo `typescript ^6`) sobre Node ≥ 22.18, ejecución nativa de `.ts`
en `ingesta/`, como hoy.

**Primary Dependencies**: ninguna nueva. El payload RSC, `robots.txt` y el sitemap se leen con código
propio (R1 a R3). Siguen `@vuelto/motor` y `@supabase/supabase-js`.

**Storage**: Supabase Postgres. Tabla nueva `paginas_modo` (privada, RLS en su migración). Se lee
`compras` solo en el caso de FR-018. `bancos` pasa a ser de solo lectura para la ingesta.

**Testing**: Vitest en `ingesta/` sin red (`fetch`, espera y cliente de base inyectados), con páginas
reales guardadas como fixtures en `ingesta/src/corpus/test/paginas/`. pgTAP para la RLS de la tabla
nueva. Cobertura de líneas ≥ 90 %, como hoy.

**Target Platform**: GitHub Actions (`ubuntu-latest`) con el workflow `ingesta.yml`, y la máquina de
quien corre la comparación.

**Project Type**: monorepo con npm workspaces. El cambio vive en `ingesta/`, `supabase/migrations`,
`supabase/tests/database` y `.github/workflows/ingesta.yml`.

**Performance Goals**: una corrida diaria de unas 650 páginas × 1,2 s ≈ 13 min más el sitemap, dentro
de los 90 min del job (SC-005).

**Constraints**: al menos 1 s entre pedidos; nunca `/api/` (FR-001); nada prohibido por `robots.txt`;
sin modelo de lenguaje; costo $0. Las capturas no deben crecer por día sin cambios reales (FR-021).

**Scale/Scope**: ~400 filas activas, ~32.000 URLs en el sitemap y ~46 destacadas.

## Constitution Check

*Constitución v3.0.2. Se re-evaluó después de la Fase 1: sin cambios.*

| Principio | Cumple | Cómo |
|---|---|---|
| I. Decisión, no listado | ✅ | No hay pantallas nuevas. Es un habilitador del corpus que el motor evalúa sobre una compra concreta |
| II. Motor determinístico | ✅ | El motor no cambia. La app no cambia |
| III. Extracción con esquema y `null` explícito | ✅ | Mapeo por código, sin LLM. Lo que no se determina se descarta solo; jurisdicción y acumulable quedan en `null` (FR-019). Cada campo conserva su fragmento (FR-020). Publicación automática sin cola |
| IV. Secretos y privacidad | ✅ | La service role sigue solo en la ingesta. `paginas_modo` nace con RLS en su migración (FR-006). No se tocan datos de usuario: `compras` se lee solo para contar compras por promo (R8) |
| V. Topes estimados con su base | ✅ | FR-018 evita que una compra quede atada a una promo dada de baja, lo que inflaría el tope restante. FR-016 no suma topes por banco a la ligera |
| VI. Test-first en el motor | ✅ (n/a) | El motor no cambia. La ingesta se prueba sin red con fixtures reales |
| Stack: "MODO, a través de su API pública" | ⚠️ enmienda | Texto literal que deja de ser cierto en la etapa B. FR-027 trae una enmienda PATCH ("a través de sus páginas públicas"), con la aprobación del PO en el PR de la etapa B. En la etapa A la API sigue siendo la fuente en producción, así que no hay violación |
| Scraping respetuoso | ✅ mejora | RFC 9309 completo, agente con contacto, pausa sin cambios |
| ADR-011 | ⚠️ actualización | Cambian la fuente, el catálogo de bancos (deja de actualizarse solo) y el alcance del tope cuando `cap_type = bank`. Se actualiza en la etapa B (FR-027) |
| ADR-013 (migraciones) | ✅ | La migración de `paginas_modo` la aplica una persona después de mergear. El PR lleva la casilla |

Resultado: **pasa**. Las dos marcas ⚠️ son enmiendas previstas en la spec y no violaciones; no hace
falta llenar Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/017-ingesta-paginas-publicas/
├── spec.md
├── critica.md
├── plan.md               # este archivo
├── research.md           # R1 a R12
├── data-model.md         # paginas_modo, estados, tipos nuevos
├── quickstart.md
├── contracts/
│   ├── pagina-promo.md   # tabla de equivalencias y clasificación de lecturas
│   └── cli-y-reporte.md  # opciones de ingestar.ts y reporte de comparación
├── checklists/requirements.md
└── tasks.md              # /speckit-tasks
```

### Source Code (repository root)

```text
ingesta/src/corpus/
├── robots.ts             # NUEVO: parser RFC 9309 y permitido(ruta) (R2)
├── sitemap.ts            # NUEVO: <loc> de promos, en orden; índices (R3)
├── pagina.ts             # NUEVO: payload RSC → PaginaPromo; clasificación de la lectura (R1)
├── paginas-modo.ts       # NUEVO: cliente HTTP de páginas (pausa, reintentos, robots, agente con contacto)
├── descubrir.ts          # NUEVO: qué páginas pedir (FR-007, FR-008) y transiciones del registro
├── entidades.ts          # NUEVO: bancos desde la sección de entidades o regla doble (R5)
├── etiquetas.ts          # NUEVO: tablas revisadas de etiquetas (R6)
├── mapear-pagina.ts      # NUEVO: PaginaPromo → PromocionIngestada[] (tabla de equivalencias, R7)
├── comparar.ts           # NUEVO: reporte de comparación contra la base (FR-024, FR-025)
├── relevar-etiquetas.ts  # NUEVO: script de relevamiento de etiquetas y títulos de sección (R5, R6)
├── bancos-alias.ts       # se amplía con los nombres de la letra chica
├── tipos.ts              # motivos nuevos
├── publicar.ts           # paginas_modo, sin escribir bancos con --fuente paginas, FR-018
├── ingestar.ts           # --fuente, --comparar, --barrido; cosecharPaginas()
├── modo.ts, listado.ts, mapear.ts   # se borran en la etapa B
└── test/paginas/         # fixtures: páginas reales recortadas, robots.txt y un sitemap chico

supabase/migrations/2026112xxxxxxx_paginas_modo.sql   # NUEVO, con RLS
supabase/tests/database/paginas_modo_rls.test.sql     # NUEVO
.github/workflows/ingesta.yml                         # entradas fuente y comparar
```

**Structure Decision**: todo queda en el workspace `ingesta` existente, un módulo por
responsabilidad, en el mismo estilo de funciones puras con I/O inyectado que el resto de
`ingesta/src/corpus/` (ADR-009). El mapeo nuevo vive en un archivo aparte (`mapear-pagina.ts`), así
la etapa B borra el viejo sin tocarlo.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Los bancos de las promos organizadas por un banco no se pueden determinar y la cobertura no llega al 90 % | El modo comparación lo mide antes del cambio. Si no pasa, se queda la API (FR-025) y se documenta |
| MODO cambia el payload RSC (es interno de Next.js) | Fixtures reales en las pruebas; `formato_desconocido` frena la baja; el resguardo de la mitad frena la escritura (US4) |
| El sitemap tarda en incluir promos nuevas | Se mide con SC-006; las destacadas entran igual por `promos/sitemap-ai.xml` |
| La cláusula 1.5.1 sigue alcanzando la ingesta | Fuera de alcance técnico: es la recomendación 2 de la auditoría (pedir permiso escrito) |

## Complexity Tracking

Sin violaciones de la constitución que justificar.
