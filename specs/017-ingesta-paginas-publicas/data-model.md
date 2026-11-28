# Data Model: Ingesta de MODO desde sus páginas públicas

Fase 1 de [plan.md](plan.md). Lo que no se nombra acá no cambia: `promociones`, `capturas_crudas`,
`categorias` y `compras` mantienen su esquema. `bancos` mantiene su esquema, pero la ingesta deja de
escribirla (FR-013).

## Tabla nueva: `public.paginas_modo` (FR-005, FR-006)

Una fila por slug de promo descubierto en el sitemap o en la base.

| Columna | Tipo | Regla |
|---|---|---|
| `slug` | `text` PK | `SLUG_SEGURO` (`^[a-z0-9][a-z0-9._-]*$`, sin distinguir mayúsculas) |
| `primera_vez_en_sitemap` | `date` null | null si entró por la base y nunca se vio en el sitemap |
| `ultima_vez_en_sitemap` | `date` null | se actualiza en cada corrida que lo ve |
| `orden_en_sitemap` | `integer` null | posición en el último sitemap leído (0 = primera) |
| `ultima_lectura_en` | `timestamptz` null | null = nunca se pidió |
| `resultado` | `text` not null | uno de los estados de abajo |
| `inexistente_seguidas` | `smallint` not null default 0 | cuántas lecturas seguidas dieron 404, 410 o redirección ajena |
| `fin_de_vigencia` | `date` null | `stop_date` de la última lectura buena |

RLS activada en la misma migración. `revoke all … from anon, authenticated`. `grant all … to
service_role`. Sin políticas para `authenticated`: no hay lectura desde la app.

### Estados de `resultado` y transiciones

```text
                     ┌────────────── barrido lento (FR-008) ───────────────┐
                     v                                                     │
 sitemap ──> vista_sin_leer ──lectura──> vigente | por_empezar | terminada ┘
                                    ├──> no_es_promo      (nunca publicada, sin datos de promo)
                                    ├──> inexistente      (404/410/redirección ajena)
                                    └──> no_se_pudo_leer  (5xx, red o robots tras reintentos; formato desconocido)
```

- `vigente` y `por_empezar`: se piden todos los días (FR-007 b).
- `no_se_pudo_leer`: se pide todos los días. No da de baja nada.
- `inexistente` con `inexistente_seguidas = 1`: se pide al día siguiente. Con 2, la promo se da de
  baja y el slug pasa al barrido lento.
- `terminada`, `vista_sin_leer` y `inexistente` con 2 o más: solo en el barrido lento.
- `no_es_promo`: solo en el barrido lento, al final de la cola.

**Primera corrida** (registro vacío, o `--comparar`, que no escribe el registro): las URLs del
sitemap entran como `vista_sin_leer` y **no** cuentan como nuevas para FR-007 (c). Si no, la primera
corrida pediría las ~32.000. Se piden las filas activas de la base, las destacadas y el barrido lento.

Orden del barrido lento: primero `ultima_lectura_en is null` por `orden_en_sitemap`, después por
`ultima_lectura_en` ascendente.

## Tipos nuevos en `ingesta/src/corpus/` (sin cambios en el motor)

- **`PaginaPromo`**: lo extraído de una página (R1): `promocion` (objeto `promotion.promotion`),
  `disparo` (`trigger_params`), `topesPorOferta` (`refund_caps.offer_caps`), `tarjeta`
  (`card`), `etiquetas` (`meta.search_tags`), `letraChica` (texto plano con cortes de bloque).
- **`LecturaDePagina`**: `{ slug, resultado: Estado, pagina: PaginaPromo | null, error: string | null }`.
- **`ReglasRobots`**: el grupo elegido para `VueltoBot`, con `permitido(ruta): boolean`.
- **`ReporteComparacion`**: `{ filas: { fuenteId, estado: 'reproducida' | 'distinta' | 'ausente' |
  'nueva', campos: string[], motivo: string | null }[], porcentajeReproducidas, cadenas: Record<cadena,
  { enBase: number; reproducidas: number }>, pasa: boolean }`.

## Cambios en tipos existentes

- `MOTIVOS_DESCARTE` suma `categoria_no_determinada` y `no_es_promo`.
- `Cosecha` deja de llevar `bancos` (FR-013) y suma `paginas` (las filas de `paginas_modo` a escribir).
- `ClienteBase` suma `leerPaginas()`, `guardarPaginas(filas)` y
  `comprasEnElPeriodo(ids, desde): Promise<string[]>` (R8). `guardarBancos` se borra en la etapa B.

## Validaciones nuevas

- Toda fila publicada tiene `banco_id` en la tabla `bancos` leída al empezar (ya existe en
  `validarPromocion`) y `categoria_id` en `CATEGORIAS_MODO`.
- `grupo_tope_id` sigue `modo:<slug>` (tope único compartido) o `modo:<slug>:<bancoId>` (FR-016).
- Cada clave de `fragmentosFuente` tiene un valor de 200 caracteres como máximo.
