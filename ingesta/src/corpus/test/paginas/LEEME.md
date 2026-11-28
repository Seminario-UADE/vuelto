# Fixtures de páginas públicas de MODO (spec 017, T001)

Capturadas el **2026-11-28** desde `https://www.modo.com.ar`, con el agente
`VueltoBot/1.0 (+https://github.com/Seminario-UADE/vuelto)` y 1,2 s de pausa entre pedidos. No se
pidió nada bajo `/api/`.

| Archivo | Qué es |
|---|---|
| `coto-noviembre26.html` … `2611-comafi-restaurantes-5off.html` | Las 6 páginas de promo de la tarea T001, **recortadas** al payload que usa la ingesta |
| `robots.txt` | El `robots.txt` de MODO, sin cambios (mismo contenido que el relevado el 2026-11-27 en `research.md` R2) |
| `sitemap.xml` | Un sitemap chico armado a mano, con el formato de `sitemap.xml` (no es un recorte del real) |

## Cómo se recortó cada página

El HTML real pesa unos 60 KB. Se dejó un HTML mínimo con su `<title>` y, del payload de React
Server Components (`self.__next_f.push([1,"…"])`), solo cuatro filas, sin tocar su contenido:

1. la fila `1` (una ruta de un chunk de JavaScript), como fila JSON que no es la promo;
2. la fila `T` del JSON-LD del sitio, como texto que no es letra chica;
3. la fila `T` de la letra chica, la que referencia `sections.tyc` (`"$59"` o `"$58"`);
4. la fila de la promo (`promotion.trigger_params`).

Esas filas se reparten en tres `push`, cortados a mitad de la letra chica y a mitad de la fila de la
promo, como hace Next.js. Se verificó que el objeto de la promo del recorte es igual al de la
página entera.

## El sitemap

20 URLs: 18 de promos y 2 que no lo son (`https://www.modo.com.ar/` y `/beneficios`). Las 6 páginas
de arriba más otros slugs reales que ya están en el repo (fixtures de `test/detalles/`, docs). Tres
slugs (`2611-galicia-gastronomia-20off`, `25-nacion-carnicerias-dic26`, `15-macro-farmacias-dic26`)
son ilustrativos, con la forma de los reales: el sitemap prueba el filtrado y el orden, no qué promos
existen.
