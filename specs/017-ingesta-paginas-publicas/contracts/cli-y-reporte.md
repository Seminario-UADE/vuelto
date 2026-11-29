# Contrato: opciones de `ingestar.ts` y reporte de comparación

## Opciones (etapa A)

| Opción | Valores | Por defecto | Efecto |
|---|---|---|---|
| `--fuente` | `api`, `paginas` | `api` | De dónde se leen las promos. Nunca se combinan |
| `--comparar` | bandera | apagada | Solo con `--fuente paginas`. No escribe nada (ni `promociones` ni `paginas_modo`). Emite el reporte |
| `--aplicar` | bandera | apagada | Escribe. Incompatible con `--comparar` |
| `--pausa-ms` | número ≥ 1000 | 1200 | Pausa entre pedidos |
| `--barrido` | número ≥ 0 | 200 | Solo con `--fuente paginas`. Tamaño del barrido lento (FR-009) |

En la etapa B se borra `--fuente` y queda el comportamiento de `paginas`.

Workflow `ingesta.yml`: la corrida programada sigue `--aplicar` con la fuente por defecto. El
`workflow_dispatch` suma dos entradas, `fuente` (`api` | `paginas`) y `comparar` (booleano).

## Reporte de comparación (FR-024, FR-025)

Se imprime por la salida estándar como JSON y, en Actions, en `GITHUB_STEP_SUMMARY` como Markdown:

```text
## Comparación páginas públicas contra la base: PASA | NO PASA

- Filas activas en la base: N
- Reproducidas: R (R/N %), umbral 90 %
- Distintas: D · Ausentes: A (por motivo: …) · Nuevas: K

| Cadena | Filas en la base | Reproducidas |
|---|---|---|
| Coto | 3 | 3 |
…

### Distintas
| fuente_id | Campos | Base | Páginas |
…

### Ausentes
| fuente_id | Motivo |
…
```

Campos comparados (FR-024): `banco_id`, `categoria_id`, `comercio` (normalizado), `porcentaje`,
`debito_redes`, `credito_redes` (conjuntos), `vigencia_desde`, `vigencia_hasta`, `dias` (conjunto),
`tope_monto`, `tope_periodo`, `tope_alcance`, `monto_minimo`, `canal`.

Código de salida: 0 si pasa, 1 si no pasa o si la corrida falló por cualquier motivo de los de hoy.
