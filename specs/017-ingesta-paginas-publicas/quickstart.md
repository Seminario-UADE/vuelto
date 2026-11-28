# Quickstart: validar la ingesta desde páginas públicas

Guía para comprobar la feature de punta a punta. El detalle de las opciones está en
[contracts/cli-y-reporte.md](contracts/cli-y-reporte.md), y el del mapeo en
[contracts/pagina-promo.md](contracts/pagina-promo.md).

## Requisitos

- Node ≥ 22.18 (`.nvmrc`), `npm ci` hecho y `npm run build -w @vuelto/motor`.
- Supabase local (Docker) para las pruebas de base, o `supabase/.env` apuntando a la base que se
  quiere comparar.
- Red hacia `www.modo.com.ar` solo para los pasos 4 y 5.

## 1. Pruebas sin red

```bash
npm run test -w @vuelto/ingesta
```

Esperado: pasan las suites nuevas: extracción del payload (con páginas reales guardadas como
fixtures), `robots.txt` (incluido el archivo real de MODO del 2026-11-27), sitemap, bancos por sección
de entidades, etiquetas, porcentaje, tope por banco, registro de páginas y reporte de comparación.
Ninguna prueba usa la red.

## 2. Esquema y RLS de `paginas_modo`

```bash
supabase db reset && supabase test db
```

Esperado: la migración nueva aplica y la prueba pgTAP confirma que `anon` y `authenticated` no leen ni
escriben `paginas_modo`.

## 3. Ningún pedido a la API (SC-001)

La prueba `ingestar.paginas.test.ts` corre una cosecha completa con un `fetch` falso que registra cada
URL y verifica que ninguna contiene `/api/` y que todas pasan el `robots.txt` de la fixture.

## 4. Comparación contra la base (FR-024, FR-025)

Con la base tal como la dejó la última corrida desde la API:

```bash
node --env-file=supabase/.env ingesta/src/corpus/ingestar.ts --fuente paginas --comparar
```

O en Actions: «Run workflow» con `fuente = paginas` y `comparar = true`.

Esperado: el reporte con el porcentaje de filas reproducidas, el control de cadenas y las tablas de
distintas y ausentes. Sale con 0 solo si pasa (≥ 90 % y todas las cadenas). No escribe nada:
comprobar que `paginas_modo` sigue vacía y que `promociones` no cambió.

## 5. Primera corrida real en una base local

```bash
node --env-file=supabase/.env ingesta/src/corpus/ingestar.ts --fuente paginas --aplicar --barrido 50
```

Esperado: `paginas_modo` queda con todas las URLs del sitemap (la mayoría `vista_sin_leer`) y las
leídas con su resultado. Una segunda corrida pide solo las vigentes, por empezar, nuevas y el
siguiente lote del barrido (SC-005).

## 6. Muestra manual (SC-004)

Elegir 60 filas publicadas por la corrida del paso 5 (estratificadas por partición), abrir la página de
cada una y comparar banco, categoría, porcentaje y tope. Cero errores admitidos. Anotar el resultado en
el PR de la etapa B.
