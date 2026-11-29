# Relevamiento de las páginas públicas de MODO (spec 017, T014)

Corrida del 2026-11-28 contra la base `alojada (producción)`, con `ingesta/src/corpus/relevar-etiquetas.ts`.
Solo lectura: no se escribió nada. Una página por slug activo, con el cliente de páginas (robots.txt, agente
`VueltoBot`, nunca `/api/`, 1,2 s entre pedidos).

- Páginas pedidas: 1115
- Resultados: vigente 1072, terminada 31, no_se_pudo_leer 12

### Páginas sin datos

| Slug | Resultado | Error |
|---|---|---|
| vaypol-dic26 | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-tokyo-30off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| cuspide-dic26 | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-especialfiestasheroina-20off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-suenosdemujer-30off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-especialfiestasheroina-30off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| sevensport-nov26 | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 20off-arizona-macro-presencial-dic26 | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-mariacher-25off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-tokyo-20off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-libreriaaquiestoy-10off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |
| 2612-macro-tokyo-25off-12csi | no_se_pudo_leer | calculated_status desconocido: "next_for_product" |

## (a) Etiquetas y categoría de la base

Páginas en que aparece cada etiqueta (normalizada) y, de esas, cuántas tienen cada categoría en la base (una página partida cuenta en cada una).

| Etiqueta | Páginas | Categorías en la base |
|---|---|---|
| `presencial` | 370 | Supermercados 140, Gastronomía 108, Farmacias, Perfumerías y Peluquerías 49, Indumentaria 25, Mascotas 14, Jugueterías y Librerías 12, Deportes 10, Combustibles 7, Electro y Tecnología 4, Hogar 3, Automóviles 2, Entretenimiento 2 |
| `reintegro` | 337 | Gastronomía 118, Supermercados 96, Farmacias, Perfumerías y Peluquerías 45, Indumentaria 22, Jugueterías y Librerías 14, Mascotas 13, Deportes 9, Hogar 8, Combustibles 7, Entretenimiento 7, Automóviles 2, Electro y Tecnología 2 |
| `macro` | 159 | Gastronomía 131, Supermercados 13, Deportes 6, Farmacias, Perfumerías y Peluquerías 5, Combustibles 1, Hogar 1, Indumentaria 1, Jugueterías y Librerías 1 |
| `seg_p` | 151 | Gastronomía 102, Supermercados 47, Combustibles 1, Indumentaria 1 |
| `seg_e` | 144 | Gastronomía 144 |
| `martes` | 120 | Supermercados 69, Indumentaria 24, Farmacias, Perfumerías y Peluquerías 12, Gastronomía 5, Mascotas 5, Combustibles 2, Deportes 2, Hogar 1 |
| `online` | 114 | Farmacias, Perfumerías y Peluquerías 46, Indumentaria 22, Supermercados 12, Jugueterías y Librerías 9, Mascotas 9, Gastronomía 6, Hogar 5, Entretenimiento 4, Automóviles 2, Electro y Tecnología 2, Deportes 1 |
| `20` | 110 | Supermercados 44, Gastronomía 25, Farmacias, Perfumerías y Peluquerías 13, Indumentaria 10, Mascotas 6, Combustibles 4, Deportes 2, Electro y Tecnología 2, Hogar 2, Entretenimiento 1, Jugueterías y Librerías 1 |
| `seg_gps` | 94 | Gastronomía 40, Indumentaria 15, Supermercados 15, Farmacias, Perfumerías y Peluquerías 8, Entretenimiento 5, Jugueterías y Librerías 5, Hogar 3, Deportes 2, Electro y Tecnología 1 |
| `seg_s` | 82 | Supermercados 51, Entretenimiento 13, Gastronomía 12, Indumentaria 5, Farmacias, Perfumerías y Peluquerías 1 |
| `supervielle` | 82 | Supermercados 53, Gastronomía 20, Farmacias, Perfumerías y Peluquerías 4, Mascotas 2, Combustibles 1, Deportes 1, Jugueterías y Librerías 1 |
| `comafi` | 78 | Gastronomía 28, Supermercados 20, Farmacias, Perfumerías y Peluquerías 16, Combustibles 6, Indumentaria 4, Mascotas 4, Deportes 1, Electro y Tecnología 1 |
| `20%` | 76 | Supermercados 31, Jugueterías y Librerías 13, Gastronomía 10, Indumentaria 9, Mascotas 4, Combustibles 3, Farmacias, Perfumerías y Peluquerías 3, Hogar 2, Entretenimiento 1 |
| `30` | 76 | Gastronomía 61, Indumentaria 5, Supermercados 4, Farmacias, Perfumerías y Peluquerías 3, Mascotas 2, Entretenimiento 1 |
| `jueves` | 67 | Supermercados 30, Jugueterías y Librerías 14, Farmacias, Perfumerías y Peluquerías 7, Gastronomía 7, Mascotas 5, Indumentaria 3, Automóviles 1, Combustibles 1 |
| `bbva` | 62 | Indumentaria 21, Jugueterías y Librerías 13, Gastronomía 9, Farmacias, Perfumerías y Peluquerías 8, Supermercados 5, Deportes 3, Mascotas 2, Entretenimiento 1 |
| `icbc` | 60 | Gastronomía 28, Supermercados 16, Farmacias, Perfumerías y Peluquerías 6, Mascotas 4, Jugueterías y Librerías 3, Indumentaria 2, Automóviles 1, Combustibles 1, Electro y Tecnología 1 |
| `business` | 56 | Gastronomía 56 |
| `supermercado` | 53 | Supermercados 53 |
| `seg_g` | 50 | Supermercados 49, Gastronomía 1 |
| `supermercados` | 50 | Supermercados 50 |
| `todos los dias` | 48 | Gastronomía 37, Entretenimiento 5, Deportes 4, Hogar 1, Mascotas 1 |
| `gastronomia` | 47 | Gastronomía 47 |
| `miercoles` | 46 | Supermercados 27, Gastronomía 6, Mascotas 5, Farmacias, Perfumerías y Peluquerías 4, Indumentaria 3, Jugueterías y Librerías 2, Hogar 1 |
| `viernes` | 44 | Supermercados 21, Farmacias, Perfumerías y Peluquerías 7, Gastronomía 5, Automóviles 2, Combustibles 2, Indumentaria 2, Mascotas 2, Electro y Tecnología 1, Hogar 1, Jugueterías y Librerías 1 |
| `10` | 34 | Farmacias, Perfumerías y Peluquerías 12, Supermercados 12, Entretenimiento 3, Hogar 2, Combustibles 1, Deportes 1, Gastronomía 1, Indumentaria 1, Jugueterías y Librerías 1 |
| `hipotecario` | 33 | Supermercados 25, Gastronomía 3, Farmacias, Perfumerías y Peluquerías 2, Combustibles 1, Jugueterías y Librerías 1, Mascotas 1 |
| `lunes` | 32 | Farmacias, Perfumerías y Peluquerías 11, Supermercados 10, Deportes 2, Gastronomía 2, Indumentaria 2, Mascotas 2, Automóviles 1, Combustibles 1, Hogar 1, Jugueterías y Librerías 1 |
| `sabado` | 30 | Supermercados 9, Farmacias, Perfumerías y Peluquerías 7, Gastronomía 6, Indumentaria 2, Automóviles 1, Deportes 1, Electro y Tecnología 1, Entretenimiento 1, Hogar 1, Jugueterías y Librerías 1 |
| `buepp` | 28 | Indumentaria 10, Farmacias, Perfumerías y Peluquerías 6, Supermercados 4, Gastronomía 3, Combustibles 2, Entretenimiento 1, Hogar 1, Jugueterías y Librerías 1 |
| `platinum` | 28 | Gastronomía 26, Entretenimiento 2 |
| `ciudad` | 26 | Indumentaria 10, Farmacias, Perfumerías y Peluquerías 6, Supermercados 4, Combustibles 2, Entretenimiento 1, Gastronomía 1, Hogar 1, Jugueterías y Librerías 1 |
| `cuotas` | 26 | Jugueterías y Librerías 8, Indumentaria 7, Deportes 6, Farmacias, Perfumerías y Peluquerías 3, Mascotas 3, Automóviles 1, Entretenimiento 1, Hogar 1 |
| `preferencial` | 24 | Gastronomía 24 |
| `yoy` | 24 | Farmacias, Perfumerías y Peluquerías 7, Gastronomía 5, Indumentaria 4, Entretenimiento 3, Supermercados 3, Electro y Tecnología 1, Mascotas 1 |
| `25%` | 22 | Supermercados 15, Gastronomía 3, Deportes 1, Farmacias, Perfumerías y Peluquerías 1, Jugueterías y Librerías 1, Mascotas 1 |
| `25` | 21 | Gastronomía 8, Supermercados 6, Farmacias, Perfumerías y Peluquerías 4, Mascotas 2, Indumentaria 1 |
| `30%` | 21 | Gastronomía 17, Supermercados 4 |
| `domingo` | 21 | Gastronomía 5, Supermercados 5, Farmacias, Perfumerías y Peluquerías 4, Indumentaria 4, Combustibles 2, Electro y Tecnología 1 |
| `todoslosdias` | 21 | Gastronomía 18, Entretenimiento 1, Farmacias, Perfumerías y Peluquerías 1, Jugueterías y Librerías 1 |
| `unico` | 20 | Gastronomía 8, Farmacias, Perfumerías y Peluquerías 5, Supermercados 5, Indumentaria 2, Combustibles 1, Electro y Tecnología 1 |
| `15%` | 19 | Indumentaria 11, Farmacias, Perfumerías y Peluquerías 5, Hogar 2, Supermercados 1 |
| `galicia` | 19 | Farmacias, Perfumerías y Peluquerías 5, Gastronomía 4, Mascotas 4, Deportes 2, Hogar 2, Entretenimiento 1, Supermercados 1 |
| `super` | 19 | Supermercados 19 |
| `restaurantes` | 18 | Gastronomía 18 |
| `nfc` | 16 | Gastronomía 11, Supermercados 5 |
| `bna` | 15 | Entretenimiento 5, Deportes 2, Farmacias, Perfumerías y Peluquerías 2, Combustibles 1, Gastronomía 1, Indumentaria 1, Jugueterías y Librerías 1, Mascotas 1, Supermercados 1 |
| `moda` | 15 | Indumentaria 15 |
| `redcredicoop` | 15 | Supermercados 6, Indumentaria 4, Farmacias, Perfumerías y Peluquerías 3, Hogar 2 |
| `indumentaria` | 14 | Indumentaria 14 |
| `julio` | 14 | Supermercados 7, Gastronomía 5, Entretenimiento 1, Hogar 1 |
| `10%` | 13 | Farmacias, Perfumerías y Peluquerías 6, Supermercados 3, Entretenimiento 2, Indumentaria 1, Jugueterías y Librerías 1 |
| `3csi` | 13 | Jugueterías y Librerías 7, Mascotas 4, Entretenimiento 1, Farmacias, Perfumerías y Peluquerías 1 |
| `15` | 12 | Farmacias, Perfumerías y Peluquerías 5, Supermercados 3, Combustibles 2, Deportes 1, Mascotas 1 |
| `30off` | 12 | Gastronomía 9, Supermercados 2, Farmacias, Perfumerías y Peluquerías 1 |
| `6csi` | 12 | Indumentaria 5, Farmacias, Perfumerías y Peluquerías 4, Automóviles 1, Entretenimiento 1, Supermercados 1 |
| `carnicerias` | 12 | Supermercados 12 |
| `farmacias` | 12 | Farmacias, Perfumerías y Peluquerías 12 |
| `10csi` | 11 | Indumentaria 10, Farmacias, Perfumerías y Peluquerías 1 |
| `combustible` | 11 | Combustibles 11 |
| `credicoop` | 11 | Supermercados 5, Hogar 2, Farmacias, Perfumerías y Peluquerías 1, Gastronomía 1, Indumentaria 1, Jugueterías y Librerías 1 |
| `farmacia` | 11 | Farmacias, Perfumerías y Peluquerías 11 |
| `idt` | 10 | Supermercados 9, Mascotas 1 |
| `5` | 9 | Gastronomía 7, Farmacias, Perfumerías y Peluquerías 1, Supermercados 1 |
| `adicional` | 9 | Supermercados 7, Combustibles 1, Gastronomía 1 |
| `changomas` | 9 | Supermercados 9 |
| `mayorista` | 9 | Supermercados 9 |
| `presencialonline` | 9 | Indumentaria 6, Jugueterías y Librerías 2, Gastronomía 1 |
| `ps` | 9 | Supermercados 9 |
| `salta` | 9 | Gastronomía 9 |
| `3` | 8 | Farmacias, Perfumerías y Peluquerías 4, Mascotas 2, Jugueterías y Librerías 1, Supermercados 1 |
| `6` | 8 | Indumentaria 5, Farmacias, Perfumerías y Peluquerías 3 |
| `octubre` | 8 | Supermercados 4, Gastronomía 2, Mascotas 2 |
| `premium` | 8 | Gastronomía 6, Farmacias, Perfumerías y Peluquerías 1, Indumentaria 1 |
| `banco nacion` | 7 | Entretenimiento 3, Combustibles 2, Deportes 1, Jugueterías y Librerías 1 |
| `cabal` | 7 | Gastronomía 5, Indumentaria 2 |
| `csi` | 7 | Farmacias, Perfumerías y Peluquerías 3, Indumentaria 3, Supermercados 1 |
| `diciembre` | 7 | Gastronomía 3, Farmacias, Perfumerías y Peluquerías 2, Supermercados 2 |
| `extra` | 7 | Gastronomía 6, Supermercados 1 |
| `farmacity` | 7 | Farmacias, Perfumerías y Peluquerías 7 |
| `farmaplus` | 7 | Farmacias, Perfumerías y Peluquerías 7 |
| `megatlon` | 7 | Deportes 7 |
| `perfumerias` | 7 | Farmacias, Perfumerías y Peluquerías 7 |
| `puppis` | 7 | Mascotas 7 |
| `simplicity` | 7 | Farmacias, Perfumerías y Peluquerías 7 |
| `exclusive` | 6 | Gastronomía 3, Supermercados 2, Mascotas 1 |
| `febrero` | 6 | Supermercados 4, Gastronomía 2 |
| `gp` | 6 | Gastronomía 2, Supermercados 2, Farmacias, Perfumerías y Peluquerías 1, Indumentaria 1 |
| `mercado` | 6 | Supermercados 6 |
| `panaderia` | 6 | Gastronomía 6 |
| `perfumeria` | 6 | Farmacias, Perfumerías y Peluquerías 6 |
| `seg_gp` | 6 | Gastronomía 2, Indumentaria 2, Supermercados 2 |
| `the food market` | 6 | Supermercados 5, Gastronomía 1 |
| `20off` | 5 | Gastronomía 5 |
| `adquirencia` | 5 | Supermercados 3, Gastronomía 2 |
| `aiello` | 5 | Supermercados 5 |
| `alvear` | 5 | Supermercados 5 |
| `bares` | 5 | Gastronomía 5 |
| `cafeteria` | 5 | Gastronomía 5 |
| `deportes` | 5 | Deportes 3, Indumentaria 2 |
| `disco` | 5 | Supermercados 5 |
| `enero` | 5 | Gastronomía 3, Combustibles 1, Farmacias, Perfumerías y Peluquerías 1 |
| `fiter` | 5 | Deportes 5 |
| `getthelook` | 5 | Farmacias, Perfumerías y Peluquerías 5 |
| `havanna` | 5 | Gastronomía 5 |
| `heladeria` | 5 | Gastronomía 5 |
| `juleriaque` | 5 | Farmacias, Perfumerías y Peluquerías 5 |
| `jumbo` | 5 | Supermercados 5 |
| `lacabrera` | 5 | Gastronomía 5 |
| `makro` | 5 | Supermercados 5 |
| `market` | 5 | Supermercados 5 |
| `paladini` | 5 | Supermercados 5 |
| `parfumerie` | 5 | Farmacias, Perfumerías y Peluquerías 5 |
| `rockandfellers` | 5 | Gastronomía 5 |
| `santander` | 5 | Farmacias, Perfumerías y Peluquerías 2, Gastronomía 2, Indumentaria 1, Jugueterías y Librerías 1, Mascotas 1 |
| `selecta` | 5 | Gastronomía 5 |
| `shell` | 5 | Combustibles 5 |
| `vea` | 5 | Supermercados 5 |
| `black` | 4 | Entretenimiento 2, Farmacias, Perfumerías y Peluquerías 1, Gastronomía 1 |
| `carniceria` | 4 | Supermercados 3, Gastronomía 1 |
| `cg` | 4 | Combustibles 3, Gastronomía 1 |
| `cooperativa obrera` | 4 | Supermercados 4 |
| `cordoba` | 4 | Deportes 1, Farmacias, Perfumerías y Peluquerías 1, Gastronomía 1, Supermercados 1 |
| `coto` | 4 | Supermercados 4 |
| `farmaonline` | 4 | Farmacias, Perfumerías y Peluquerías 4 |
| `heladerias` | 4 | Gastronomía 4 |
| `jugueteria` | 4 | Jugueterías y Librerías 4 |
| `kansas` | 4 | Gastronomía 4 |
| `la anonima` | 4 | Supermercados 4 |
| `librerias` | 4 | Jugueterías y Librerías 4 |
| `luccianos` | 4 | Gastronomía 4 |
| `payroll` | 4 | Supermercados 3, Gastronomía 1 |
| `rapanui` | 4 | Gastronomía 4 |
| `restaurante` | 4 | Gastronomía 4 |
| `restobar` | 4 | Gastronomía 4 |
| `sabados` | 4 | Gastronomía 3, Mascotas 1 |
| `santafe` | 4 | Supermercados 3, Farmacias, Perfumerías y Peluquerías 1 |
| `selma` | 4 | Farmacias, Perfumerías y Peluquerías 4 |
| `septiembre` | 4 | Gastronomía 3, Supermercados 1 |
| `sintope` | 4 | Hogar 1, Indumentaria 1, Mascotas 1, Supermercados 1 |
| `ver` | 4 | Indumentaria 4 |
| `ypf` | 4 | Combustibles 4 |
| `3 cuotas` | 3 | Farmacias, Perfumerías y Peluquerías 2, Entretenimiento 1 |
| `altue` | 3 | Supermercados 3 |
| `amex` | 3 | Gastronomía 3 |
| `arredo` | 3 | Hogar 3 |
| `atomo` | 3 | Supermercados 3 |
| `banderita` | 3 | Gastronomía 2, Supermercados 1 |
| `bestial` | 3 | Gastronomía 3 |
| `brasserie` | 3 | Gastronomía 3 |
| `cereales` | 3 | Supermercados 3 |
| `columbia` | 3 | Supermercados 2, Farmacias, Perfumerías y Peluquerías 1 |
| `deporte` | 3 | Deportes 3 |
| `domingos` | 3 | Gastronomía 3 |
| `duty free` | 3 | Entretenimiento 2, Electro y Tecnología 1, Farmacias, Perfumerías y Peluquerías 1, Indumentaria 1 |
| `el marques` | 3 | Supermercados 3 |
| `el puente` | 3 | Supermercados 2, Farmacias, Perfumerías y Peluquerías 1 |
| `eldiamante` | 3 | Supermercados 3 |
| `eminent` | 3 | Gastronomía 1, Hogar 1, Mascotas 1 |
| `entrerios` | 3 | Supermercados 2, Farmacias, Perfumerías y Peluquerías 1 |
| `europa` | 3 | Supermercados 3 |
| `get the look` | 3 | Farmacias, Perfumerías y Peluquerías 3 |
| `gnp` | 3 | Gastronomía 2, Supermercados 1 |
| `granja` | 3 | Supermercados 3 |
| `helado` | 3 | Gastronomía 3 |
| `interior` | 3 | Farmacias, Perfumerías y Peluquerías 1, Hogar 1, Supermercados 1 |
| `juguteria` | 3 | Jugueterías y Librerías 3 |
| `junio` | 3 | Supermercados 3 |
| `kalimnosgourmet` | 3 | Gastronomía 3 |
| `layunta` | 3 | Supermercados 3 |
| `marzo` | 3 | Farmacias, Perfumerías y Peluquerías 2, Gastronomía 1 |
| `mascotas` | 3 | Mascotas 3 |
| `modo` | 3 | Supermercados 3 |
| `municipal` | 3 | Supermercados 3 |
| `nafta` | 3 | Combustibles 3 |
| `natural life` | 3 | Mascotas 3 |
| `niceforo` | 3 | Gastronomía 3 |
| `noviembre` | 3 | Gastronomía 2, Supermercados 1 |
| `paladar` | 3 | Supermercados 3 |
| `piazze` | 3 | Supermercados 3 |
| `rouge` | 3 | Farmacias, Perfumerías y Peluquerías 3 |
| `sante` | 3 | Gastronomía 3 |
| `seg_se` | 3 | Gastronomía 3 |
| `sogo` | 3 | Supermercados 3 |
| `sorpresa` | 3 | Gastronomía 2, Farmacias, Perfumerías y Peluquerías 1, Indumentaria 1, Jugueterías y Librerías 1 |
| `toledo` | 3 | Supermercados 3 |
| `trip` | 3 | Indumentaria 3 |
| `uaa` | 3 | Supermercados 3 |
| `visa` | 3 | Gastronomía 2, Farmacias, Perfumerías y Peluquerías 1, Indumentaria 1, Jugueterías y Librerías 1 |
| `zoocopet` | 3 | Mascotas 3 |
| `12` | 2 | Deportes 2 |
| `25off` | 2 | Gastronomía 2 |
| `40` | 2 | Gastronomía 1, Jugueterías y Librerías 1 |
| `5%` | 2 | Farmacias, Perfumerías y Peluquerías 2 |
| `50` | 2 | Entretenimiento 1, Farmacias, Perfumerías y Peluquerías 1 |
| `5suelos` | 2 | Gastronomía 2 |
| `6 cuotas` | 2 | Entretenimiento 1, Farmacias, Perfumerías y Peluquerías 1 |
| `agroveterinaria` | 2 | Mascotas 2 |
| `automoviles` | 2 | Automóviles 2 |
| `axion energy` | 2 | Combustibles 2 |
| `azafran` | 2 | Gastronomía 2 |
| `banco comafi` | 2 | Gastronomía 1, Supermercados 1 |
| `banderita parrilla` | 2 | Gastronomía 2 |
| `beauty 24` | 2 | Farmacias, Perfumerías y Peluquerías 2 |
| `benedetti` | 2 | Supermercados 2 |
| `bike` | 2 | Indumentaria 2 |
| `bluebar` | 2 | Gastronomía 2 |
| `bowen` | 2 | Indumentaria 2 |
| `cafeterias` | 2 | Gastronomía 2 |
| `calzado` | 2 | Indumentaria 2 |
| `carrefour` | 2 | Supermercados 2 |
| `catycan` | 2 | Mascotas 2 |
| `chester` | 2 | Farmacias, Perfumerías y Peluquerías 2 |
| `club` | 2 | Deportes 2 |
| `condenas all day` | 2 | Gastronomía 2 |
| `creciendo` | 2 | Indumentaria 2, Jugueterías y Librerías 2 |
| `dexter` | 2 | Indumentaria 2 |
| `dia` | 2 | Supermercados 2 |
| `diarco` | 2 | Supermercados 2 |
| `domaine bousquet` | 2 | Gastronomía 2 |
| `don ruiz` | 2 | Gastronomía 2 |
| `dutty free` | 2 | Entretenimiento 2 |
| `eb` | 2 | Gastronomía 2 |
| `el tunel` | 2 | Supermercados 2 |
| `elpuente` | 2 | Supermercados 2 |
| `eminet` | 2 | Deportes 1, Mascotas 1 |
| `equus` | 2 | Indumentaria 2 |
| `especial` | 2 | Gastronomía 1, Supermercados 1 |
| `essen` | 2 | Hogar 2 |
| `estaciones de servicio` | 2 | Combustibles 2 |
| `express` | 2 | Supermercados 2 |
| `fabric` | 2 | Gastronomía 2 |
| `fattoincasa` | 2 | Gastronomía 2 |
| `freddo` | 2 | Gastronomía 2 |
| `friar` | 2 | Supermercados 2 |
| `gastro` | 2 | Gastronomía 2 |
| `gastronomiajujuy` | 2 | Gastronomía 2 |
| `gimnasio` | 2 | Deportes 2 |
| `gralpay` | 2 | Gastronomía 1, Supermercados 1 |
| `grido` | 2 | Gastronomía 2 |
| `grimoldi` | 2 | Indumentaria 2 |
| `grina` | 2 | Gastronomía 2 |
| `grupopetersen` | 2 | Farmacias, Perfumerías y Peluquerías 1, Gastronomía 1 |
| `guemes 125` | 2 | Gastronomía 2 |
| `hiper` | 2 | Supermercados 2 |
| `inkillay` | 2 | Gastronomía 2 |
| `isis` | 2 | Supermercados 2 |
| `it italy` | 2 | Gastronomía 2 |
| `jubilados` | 2 | Farmacias, Perfumerías y Peluquerías 2 |
| `juguete` | 2 | Jugueterías y Librerías 2 |
| `jugueterias` | 2 | Jugueterías y Librerías 2 |
| `kilbel` | 2 | Supermercados 2 |
| `la azul` | 2 | Gastronomía 2 |
| `la caballeriza` | 2 | Gastronomía 2 |
| `la gallega` | 2 | Supermercados 2 |
| `lacteos` | 2 | Supermercados 2 |
| `lagloria` | 2 | Gastronomía 2 |
| `lehonor` | 2 | Gastronomía 2 |
| `los bocheros` | 2 | Gastronomía 2 |
| `macowens` | 2 | Indumentaria 2 |
| `mayo` | 2 | Combustibles 1, Gastronomía 1 |
| `michelrolland` | 2 | Gastronomía 2 |
| `montagne` | 2 | Indumentaria 2 |
| `moov` | 2 | Indumentaria 2 |
| `naturallife` | 2 | Mascotas 2 |
| `nordelta` | 2 | Gastronomía 2 |
| `nutrican` | 2 | Mascotas 2 |
| `olga` | 2 | Gastronomía 2 |
| `open` | 2 | Indumentaria 2 |
| `paradineiro` | 2 | Farmacias, Perfumerías y Peluquerías 2 |
| `parkhyatt` | 2 | Gastronomía 2 |
| `peluquerias` | 2 | Farmacias, Perfumerías y Peluquerías 2 |
| `petrelli` | 2 | Supermercados 2 |
| `petshop` | 2 | Mascotas 2 |
| `ponto restaurant` | 2 | Gastronomía 2 |
| `puma energy` | 2 | Combustibles 2 |
| `resto` | 2 | Gastronomía 2 |
| `rm` | 2 | Supermercados 2 |
| `rosa` | 2 | Mascotas 2 |
| `rouge maison` | 2 | Farmacias, Perfumerías y Peluquerías 2 |
| `run` | 2 | Indumentaria 2 |
| `salvador` | 2 | Gastronomía 2 |
| `san juan` | 2 | Supermercados 2 |
| `santa` | 2 | Mascotas 2 |
| `santa cruz` | 2 | Supermercados 2 |
| `seven sport` | 2 | Indumentaria 2 |
| `showsport` | 2 | Indumentaria 2 |
| `sin tope` | 2 | Indumentaria 1, Supermercados 1 |
| `tempus alba` | 2 | Gastronomía 2 |
| `tienda nova` | 2 | Supermercados 2 |
| `tiendas` | 2 | Supermercados 2 |
| `tiendas de cercania` | 2 | Supermercados 2 |
| `todoslosdia` | 2 | Gastronomía 2 |
| `vacalin` | 2 | Gastronomía 1, Supermercados 1 |
| `vans` | 2 | Indumentaria 2 |
| `verano` | 2 | Gastronomía 2 |
| `vestidos` | 2 | Indumentaria 2 |
| `zapatos` | 2 | Indumentaria 2 |
| `10 csi` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `1000rosanegra` | 1 | Gastronomía 1 |
| `10off` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `12 cuotas` | 1 | Indumentaria 1 |
| `12csi` | 1 | Hogar 1 |
| `2026` | 1 | Jugueterías y Librerías 1 |
| `25% y 3csi` | 1 | Mascotas 1 |
| `25$` | 1 | Gastronomía 1 |
| `3 cuotas sin interes` | 1 | Entretenimiento 1 |
| `35%` | 1 | Mascotas 1 |
| `3m` | 1 | Supermercados 1 |
| `3si` | 1 | Mascotas 1 |
| `40%` | 1 | Gastronomía 1 |
| `47street` | 1 | Indumentaria 1 |
| `6 csi` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `6 cuotas sin interes` | 1 | Hogar 1 |
| `9` | 1 | Indumentaria 1 |
| `9csi` | 1 | Indumentaria 1 |
| `a la mesa` | 1 | Gastronomía 1 |
| `abril` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `adicona super agosto 2026` | 1 | Supermercados 1 |
| `adquiremcia` | 1 | Gastronomía 1 |
| `afluente` | 1 | Deportes 1 |
| `after` | 1 | Gastronomía 1 |
| `aida` | 1 | Indumentaria 1 |
| `aiello supermercados` | 1 | Supermercados 1 |
| `alabama` | 1 | Indumentaria 1 |
| `aleta` | 1 | Gastronomía 1 |
| `alfajores` | 1 | Gastronomía 1 |
| `alpinestars` | 1 | Indumentaria 1 |
| `altura wines depo` | 1 | Gastronomía 1 |
| `alvear supermercados` | 1 | Supermercados 1 |
| `americars` | 1 | Automóviles 1 |
| `amuch` | 1 | Supermercados 1 |
| `angus` | 1 | Gastronomía 1 |
| `animalia` | 1 | Mascotas 1 |
| `apio verde` | 1 | Jugueterías y Librerías 1 |
| `arco` | 1 | Supermercados 1 |
| `ardente` | 1 | Gastronomía 1 |
| `armando` | 1 | Gastronomía 1 |
| `armour` | 1 | Indumentaria 1 |
| `artesanal` | 1 | Gastronomía 1 |
| `asalariados` | 1 | Combustibles 1 |
| `atalaya` | 1 | Gastronomía 1 |
| `atanres` | 1 | Gastronomía 1 |
| `atilios` | 1 | Gastronomía 1 |
| `atletico` | 1 | Deportes 1 |
| `augustus` | 1 | Gastronomía 1 |
| `autocars` | 1 | Automóviles 1 |
| `autoshop` | 1 | Automóviles 1 |
| `axion` | 1 | Combustibles 1 |
| `bad brothers` | 1 | Gastronomía 1 |
| `badbrothers` | 1 | Gastronomía 1 |
| `banco` | 1 | Jugueterías y Librerías 1 |
| `bancocomafi` | 1 | Supermercados 1 |
| `bandera` | 1 | Gastronomía 1 |
| `banking` | 1 | Gastronomía 1 |
| `bar` | 1 | Gastronomía 1 |
| `bar de la bahia` | 1 | Gastronomía 1 |
| `bar de tenis` | 1 | Gastronomía 1 |
| `bar del deck` | 1 | Gastronomía 1 |
| `bar del golf de kentucky` | 1 | Gastronomía 1 |
| `barra` | 1 | Gastronomía 1 |
| `barrachalaca` | 1 | Gastronomía 1 |
| `basualdo` | 1 | Supermercados 1 |
| `batistella calzados` | 1 | Indumentaria 1 |
| `be` | 1 | Electro y Tecnología 1 |
| `beauty24` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `beconnected` | 1 | Electro y Tecnología 1 |
| `beijing resto` | 1 | Gastronomía 1 |
| `belgrano` | 1 | Deportes 1 |
| `belleza` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `beltran` | 1 | Gastronomía 1 |
| `bembo` | 1 | Supermercados 1 |
| `bene fatto` | 1 | Gastronomía 1 |
| `berria` | 1 | Gastronomía 1 |
| `bianco` | 1 | Gastronomía 1 |
| `bistrea brunch coffe` | 1 | Gastronomía 1 |
| `bistro` | 1 | Gastronomía 1 |
| `blazers` | 1 | Indumentaria 1 |
| `blowmax` | 1 | Supermercados 1 |
| `blusas` | 1 | Indumentaria 1 |
| `bombo` | 1 | Entretenimiento 1 |
| `bonafide` | 1 | Gastronomía 1 |
| `bonafide 25% gp` | 1 | Gastronomía 1 |
| `bossio` | 1 | Gastronomía 1 |
| `botas` | 1 | Indumentaria 1 |
| `boulan` | 1 | Gastronomía 1 |
| `brasas` | 1 | Gastronomía 1 |
| `broer` | 1 | Indumentaria 1 |
| `brooksfield` | 1 | Indumentaria 1 |
| `brufau` | 1 | Hogar 1 |
| `brunch` | 1 | Gastronomía 1 |
| `buenavista` | 1 | Gastronomía 1 |
| `burguer king` | 1 | Gastronomía 1 |
| `bussines` | 1 | Gastronomía 1 |
| `caba` | 1 | Supermercados 1 |
| `cabrales` | 1 | Gastronomía 1 |
| `cafe` | 1 | Gastronomía 1 |
| `cafemartinez` | 1 | Gastronomía 1 |
| `cafepuntano` | 1 | Gastronomía 1 |
| `campero` | 1 | Supermercados 1 |
| `camping` | 1 | Indumentaria 1 |
| `campo` | 1 | Supermercados 1 |
| `capisabores` | 1 | Gastronomía 1 |
| `carnes` | 1 | Supermercados 1 |
| `carnes mignani` | 1 | Supermercados 1 |
| `carneselrey` | 1 | Supermercados 1 |
| `carrousel` | 1 | Jugueterías y Librerías 1 |
| `cartera general` | 1 | Mascotas 1 |
| `carterageneral` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `casadelaudio` | 1 | Electro y Tecnología 1 |
| `casagiulia` | 1 | Gastronomía 1 |
| `casaparadiso` | 1 | Gastronomía 1 |
| `cat` | 1 | Indumentaria 1 |
| `cava federal` | 1 | Gastronomía 1 |
| `cayba sas` | 1 | Gastronomía 1 |
| `cebra` | 1 | Jugueterías y Librerías 1 |
| `cecchini` | 1 | Indumentaria 1 |
| `central` | 1 | Deportes 1 |
| `cercania` | 1 | Supermercados 1 |
| `cereales el diamante` | 1 | Supermercados 1 |
| `cereza` | 1 | Gastronomía 1 |
| `ceviche` | 1 | Gastronomía 1 |
| `champion` | 1 | Indumentaria 1 |
| `chango mas` | 1 | Supermercados 1 |
| `charlie` | 1 | Gastronomía 1 |
| `checkpoint` | 1 | Gastronomía 1 |
| `cheeky` | 1 | Indumentaria 1 |
| `chelsea` | 1 | Indumentaria 1 |
| `chocolezza` | 1 | Gastronomía 1 |
| `chungo` | 1 | Gastronomía 1 |
| `cines` | 1 | Entretenimiento 1 |
| `citykids` | 1 | Jugueterías y Librerías 1 |
| `club de la serpiente` | 1 | Entretenimiento 1 |
| `columbias` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `comercios` | 1 | Gastronomía 1 |
| `como quieres` | 1 | Indumentaria 1 |
| `comodin` | 1 | Supermercados 1 |
| `compra` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `compras` | 1 | Supermercados 1 |
| `connected` | 1 | Electro y Tecnología 1 |
| `cooperativa` | 1 | Supermercados 1 |
| `cooperativadetrabajo` | 1 | Supermercados 1 |
| `coquito` | 1 | Supermercados 1 |
| `coquitos` | 1 | Supermercados 1 |
| `cordial` | 1 | Supermercados 1 |
| `cordiez` | 1 | Supermercados 1 |
| `cornercoffee` | 1 | Gastronomía 1 |
| `corrientes` | 1 | Jugueterías y Librerías 1 |
| `cristian` | 1 | Supermercados 1 |
| `cucinadonore` | 1 | Gastronomía 1 |
| `cyber` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `dash` | 1 | Indumentaria 1 |
| `de cercania` | 1 | Supermercados 1 |
| `decoracion` | 1 | Hogar 1 |
| `del` | 1 | Jugueterías y Librerías 1 |
| `delca` | 1 | Supermercados 1 |
| `delidrinks` | 1 | Supermercados 1 |
| `delimart` | 1 | Supermercados 1 |
| `delivery` | 1 | Gastronomía 1 |
| `deliverypetfood` | 1 | Mascotas 1 |
| `dena` | 1 | Gastronomía 1 |
| `denim` | 1 | Indumentaria 1 |
| `desayuno` | 1 | Gastronomía 1 |
| `desayunos` | 1 | Gastronomía 1 |
| `descuento` | 1 | Supermercados 1 |
| `desiderata` | 1 | Indumentaria 1 |
| `devre` | 1 | Indumentaria 1 |
| `diarco barrio` | 1 | Supermercados 1 |
| `diarco pueblo` | 1 | Supermercados 1 |
| `distribuidora` | 1 | Supermercados 1 |
| `don eduardo` | 1 | Supermercados 1 |
| `don luis` | 1 | Supermercados 1 |
| `dona catalina` | 1 | Supermercados 1 |
| `dorado` | 1 | Gastronomía 1 |
| `durand` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `eco supermercados` | 1 | Supermercados 1 |
| `educando` | 1 | Jugueterías y Librerías 1 |
| `el` | 1 | Jugueterías y Librerías 1 |
| `el cruce` | 1 | Gastronomía 1 |
| `el deportista` | 1 | Gastronomía 1 |
| `el mundo del juguete` | 1 | Jugueterías y Librerías 1 |
| `el nene` | 1 | Supermercados 1 |
| `electro` | 1 | Electro y Tecnología 1 |
| `elmilagro` | 1 | Supermercados 1 |
| `elpasooesteuru` | 1 | Gastronomía 1 |
| `elpatiodeevans` | 1 | Gastronomía 1 |
| `eltunel` | 1 | Supermercados 1 |
| `embon` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `empanadas` | 1 | Gastronomía 1 |
| `eneldo` | 1 | Supermercados 1 |
| `entre rios` | 1 | Supermercados 1 |
| `entredos` | 1 | Gastronomía 1 |
| `entrelaspraderas` | 1 | Supermercados 1 |
| `entretenimiento` | 1 | Entretenimiento 1 |
| `especialhogar` | 1 | Hogar 1 |
| `estacion de servicio` | 1 | Combustibles 1 |
| `estancia vigil` | 1 | Gastronomía 1 |
| `excel` | 1 | Supermercados 1 |
| `exit` | 1 | Indumentaria 1 |
| `expreso` | 1 | Jugueterías y Librerías 1 |
| `exty` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `famalife` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `farda` | 1 | Gastronomía 1 |
| `farmacias farmava` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `farmacias gassmann` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `farmacias zentner` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `farmaciasabc` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `farmaciasdelplata` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `farmashop` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `federal` | 1 | Supermercados 1 |
| `feriasdelaciudad` | 1 | Supermercados 1 |
| `fiambrerias` | 1 | Supermercados 1 |
| `fiambres` | 1 | Supermercados 1 |
| `fiesta` | 1 | Entretenimiento 1 |
| `financiacion` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `fortunatapastas` | 1 | Gastronomía 1 |
| `francesca` | 1 | Gastronomía 1 |
| `funes` | 1 | Combustibles 1 |
| `futbol` | 1 | Deportes 1 |
| `gassman` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `gastronomicos` | 1 | Gastronomía 1 |
| `gatos` | 1 | Mascotas 1 |
| `gaucho` | 1 | Gastronomía 1 |
| `general` | 1 | Supermercados 1 |
| `girodidactico` | 1 | Jugueterías y Librerías 1 |
| `gloss` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `glutenfree` | 1 | Gastronomía 1 |
| `gofarma` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `granero` | 1 | Gastronomía 1 |
| `graziotin` | 1 | Supermercados 1 |
| `grid` | 1 | Indumentaria 1 |
| `grillandawine` | 1 | Gastronomía 1 |
| `grisino` | 1 | Indumentaria 1 |
| `grupo farmacity` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `grupo sporting` | 1 | Indumentaria 1 |
| `grupogiro` | 1 | Supermercados 1 |
| `gusto` | 1 | Supermercados 1 |
| `habibi` | 1 | Gastronomía 1 |
| `happylamb` | 1 | Gastronomía 1 |
| `hatsudelivery` | 1 | Gastronomía 1 |
| `heladeria smart` | 1 | Gastronomía 1 |
| `helados daniel` | 1 | Gastronomía 1 |
| `hierro` | 1 | Gastronomía 1 |
| `hipertehuelche` | 1 | Hogar 1 |
| `hornito` | 1 | Gastronomía 1 |
| `hush puppies` | 1 | Indumentaria 1 |
| `hushpuppies` | 1 | Indumentaria 1 |
| `identite` | 1 | Supermercados 1 |
| `iguazu` | 1 | Entretenimiento 1 |
| `import coffee` | 1 | Gastronomía 1 |
| `indumentaria deportiva` | 1 | Indumentaria 1 |
| `indumentaria masculina` | 1 | Indumentaria 1 |
| `infantil` | 1 | Indumentaria 1 |
| `instituto` | 1 | Deportes 1 |
| `interbaires` | 1 | Entretenimiento 1 |
| `iris` | 1 | Supermercados 1 |
| `jardin` | 1 | Supermercados 1 |
| `josimar` | 1 | Supermercados 1 |
| `juanakoslay` | 1 | Gastronomía 1 |
| `juguetes` | 1 | Jugueterías y Librerías 1 |
| `jujuy` | 1 | Gastronomía 1 |
| `kfc` | 1 | Gastronomía 1 |
| `kigelman` | 1 | Supermercados 1 |
| `kinderland` | 1 | Jugueterías y Librerías 1 |
| `la amistad` | 1 | Supermercados 1 |
| `la cabrera` | 1 | Gastronomía 1 |
| `la dulce` | 1 | Gastronomía 1 |
| `la estancia` | 1 | Gastronomía 1 |
| `la fonte d'oro` | 1 | Gastronomía 1 |
| `la fonte d´oro` | 1 | Gastronomía 1 |
| `la ilusion` | 1 | Supermercados 1 |
| `la mira` | 1 | Gastronomía 1 |
| `la reina` | 1 | Supermercados 1 |
| `la salada bar` | 1 | Gastronomía 1 |
| `laboutiquedelacarne` | 1 | Supermercados 1 |
| `lacabana` | 1 | Supermercados 1 |
| `lacarniceria` | 1 | Supermercados 1 |
| `lacteoselpuente` | 1 | Supermercados 1 |
| `laestancia` | 1 | Gastronomía 1 |
| `lamar` | 1 | Gastronomía 1 |
| `lamartinagelato` | 1 | Gastronomía 1 |
| `lapolleria` | 1 | Supermercados 1 |
| `lapradera` | 1 | Supermercados 1 |
| `las margaritas` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `lasmargaritas` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `lavictoria` | 1 | Gastronomía 1 |
| `lazaro` | 1 | Indumentaria 1 |
| `le` | 1 | Gastronomía 1 |
| `lehonor enoboutique` | 1 | Gastronomía 1 |
| `lehonor wine bar` | 1 | Gastronomía 1 |
| `leiva joyas` | 1 | Indumentaria 1 |
| `leocan` | 1 | Mascotas 1 |
| `lepainquotidien` | 1 | Gastronomía 1 |
| `libreria matilda` | 1 | Jugueterías y Librerías 1 |
| `lola m` | 1 | Gastronomía 1 |
| `lola quintana` | 1 | Gastronomía 1 |
| `lospalomos` | 1 | Supermercados 1 |
| `luz de esperanza` | 1 | Supermercados 1 |
| `maderera jbj` | 1 | Hogar 1 |
| `madero` | 1 | Gastronomía 1 |
| `mag` | 1 | Supermercados 1 |
| `magic toys` | 1 | Jugueterías y Librerías 1 |
| `mailo` | 1 | Gastronomía 1 |
| `mami` | 1 | Supermercados 1 |
| `mami supermercados` | 1 | Supermercados 1 |
| `mamuschka` | 1 | Gastronomía 1 |
| `marco` | 1 | Gastronomía 1 |
| `margaritas` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `margot` | 1 | Gastronomía 1 |
| `maricre` | 1 | Supermercados 1 |
| `mas go` | 1 | Supermercados 1 |
| `mascota` | 1 | Mascotas 1 |
| `masgo` | 1 | Supermercados 1 |
| `masonline` | 1 | Supermercados 1 |
| `mastercard` | 1 | Gastronomía 1 |
| `mayoristas hergo` | 1 | Supermercados 1 |
| `mc` | 1 | Gastronomía 1 |
| `medialunas` | 1 | Gastronomía 1 |
| `mendieta` | 1 | Gastronomía 1 |
| `mendoza` | 1 | Supermercados 1 |
| `mercados` | 1 | Supermercados 1 |
| `merrell` | 1 | Indumentaria 1 |
| `mifarma` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `mimo` | 1 | Indumentaria 1 |
| `minimercados` | 1 | Supermercados 1 |
| `mistral` | 1 | Indumentaria 1 |
| `mitica` | 1 | Jugueterías y Librerías 1 |
| `mizuno` | 1 | Indumentaria 1 |
| `moda infantil` | 1 | Indumentaria 1 |
| `moira` | 1 | Gastronomía 1 |
| `monococo` | 1 | Jugueterías y Librerías 1 |
| `moretti` | 1 | Supermercados 1 |
| `mundo` | 1 | Jugueterías y Librerías 1 |
| `muppa` | 1 | Gastronomía 1 |
| `muscetta` | 1 | Supermercados 1 |
| `mustang` | 1 | Gastronomía 1 |
| `nacion` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `nba` | 1 | Indumentaria 1 |
| `nero` | 1 | Gastronomía 1 |
| `nini` | 1 | Supermercados 1 |
| `nutri` | 1 | Mascotas 1 |
| `octaviano` | 1 | Supermercados 1 |
| `off` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `olive` | 1 | Gastronomía 1 |
| `ona` | 1 | Gastronomía 1 |
| `open sports` | 1 | Indumentaria 1 |
| `opensport` | 1 | Indumentaria 1 |
| `oporto` | 1 | Gastronomía 1 |
| `opticas` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `osaka` | 1 | Gastronomía 1 |
| `osito azul` | 1 | Jugueterías y Librerías 1 |
| `other` | 1 | Indumentaria 1 |
| `outdoors` | 1 | Indumentaria 1 |
| `paco garcia` | 1 | Indumentaria 1 |
| `pain` | 1 | Gastronomía 1 |
| `papeleria` | 1 | Jugueterías y Librerías 1 |
| `parada57` | 1 | Gastronomía 1 |
| `pareto` | 1 | Gastronomía 1 |
| `parliamo` | 1 | Gastronomía 1 |
| `parrilla` | 1 | Gastronomía 1 |
| `parrilla mandinga` | 1 | Gastronomía 1 |
| `paru` | 1 | Gastronomía 1 |
| `paruolo` | 1 | Indumentaria 1 |
| `paseoalcorta` | 1 | Gastronomía 1 |
| `pasion` | 1 | Deportes 1 |
| `patiobullrich` | 1 | Gastronomía 1 |
| `patiodelosnaranjos` | 1 | Gastronomía 1 |
| `patitas` | 1 | Mascotas 1 |
| `pdv` | 1 | Supermercados 1 |
| `perfume` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `perros` | 1 | Mascotas 1 |
| `pet` | 1 | Mascotas 1 |
| `pet shop` | 1 | Mascotas 1 |
| `pet shops` | 1 | Mascotas 1 |
| `pets` | 1 | Mascotas 1 |
| `petshops` | 1 | Mascotas 1 |
| `pezcalandia` | 1 | Deportes 1 |
| `pi` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `pigmento` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `pinguino` | 1 | Supermercados 1 |
| `pizzas` | 1 | Gastronomía 1 |
| `plansueldo` | 1 | Supermercados 1 |
| `plataforma 10` | 1 | Entretenimiento 1 |
| `polar` | 1 | Jugueterías y Librerías 1 |
| `popular` | 1 | Supermercados 1 |
| `portsaid` | 1 | Indumentaria 1 |
| `posadas` | 1 | Indumentaria 1 |
| `pranzo` | 1 | Gastronomía 1 |
| `provincial` | 1 | Deportes 1 |
| `prsencial` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `punto de venta` | 1 | Supermercados 1 |
| `quattro cafe` | 1 | Gastronomía 1 |
| `quesos` | 1 | Supermercados 1 |
| `quotidien` | 1 | Gastronomía 1 |
| `raffe` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `reintegr` | 1 | Deportes 1 |
| `reintegro 10` | 1 | Automóviles 1 |
| `reintegro galicia` | 1 | Mascotas 1 |
| `reintero` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `rentegro` | 1 | Combustibles 1 |
| `res` | 1 | Gastronomía 1 |
| `restaurante casi la boya` | 1 | Gastronomía 1 |
| `restaurante el golf` | 1 | Gastronomía 1 |
| `restaurante house polo` | 1 | Gastronomía 1 |
| `restolaurumpta` | 1 | Gastronomía 1 |
| `rizzo` | 1 | Supermercados 1 |
| `roberto` | 1 | Supermercados 1 |
| `rock and feller` | 1 | Gastronomía 1 |
| `roof top` | 1 | Gastronomía 1 |
| `ropa de mujer` | 1 | Indumentaria 1 |
| `rosanegra` | 1 | Gastronomía 1 |
| `rugby 4he` | 1 | Gastronomía 1 |
| `ruizyrocca` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `ryr` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `san luis` | 1 | Gastronomía 1 |
| `sandra` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `sanhonorato` | 1 | Gastronomía 1 |
| `sanitarios` | 1 | Hogar 1 |
| `sanjuan` | 1 | Supermercados 1 |
| `santa fe` | 1 | Supermercados 1 |
| `santaana` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `santacruz` | 1 | Supermercados 1 |
| `santan cruz` | 1 | Entretenimiento 1 |
| `santiagueno` | 1 | Gastronomía 1 |
| `sao` | 1 | Gastronomía 1 |
| `sarkany` | 1 | Indumentaria 1 |
| `sbs` | 1 | Jugueterías y Librerías 1 |
| `sede social` | 1 | Gastronomía 1 |
| `seg_b` | 1 | Gastronomía 1 |
| `selectos` | 1 | Gastronomía 1 |
| `selvatica` | 1 | Gastronomía 1 |
| `semana` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `semananacion` | 1 | Supermercados 1 |
| `shop gallery` | 1 | Entretenimiento 1 |
| `shopping` | 1 | Supermercados 1 |
| `shoppings` | 1 | Indumentaria 1 |
| `signature` | 1 | Entretenimiento 1 |
| `simmons` | 1 | Hogar 1 |
| `sitio` | 1 | Gastronomía 1 |
| `somos los juguetes` | 1 | Jugueterías y Librerías 1 |
| `sport` | 1 | Indumentaria 1 |
| `sporting` | 1 | Indumentaria 1 |
| `sportline` | 1 | Indumentaria 1 |
| `sports` | 1 | Indumentaria 1 |
| `springwall` | 1 | Hogar 1 |
| `stock center` | 1 | Indumentaria 1 |
| `stockcenter` | 1 | Indumentaria 1 |
| `suaves` | 1 | Mascotas 1 |
| `sucursal esperanza` | 1 | Supermercados 1 |
| `sunderland bar` | 1 | Gastronomía 1 |
| `super bode` | 1 | Supermercados 1 |
| `super cristian` | 1 | Supermercados 1 |
| `super jugueteria san jose` | 1 | Jugueterías y Librerías 1 |
| `super rio` | 1 | Supermercados 1 |
| `super uaa` | 1 | Supermercados 1 |
| `supercoop` | 1 | Supermercados 1 |
| `supercristian` | 1 | Supermercados 1 |
| `supermax` | 1 | Supermercados 1 |
| `supermercado almacor` | 1 | Supermercados 1 |
| `supermercado bono max` | 1 | Supermercados 1 |
| `supermercados chalita` | 1 | Supermercados 1 |
| `supermercados petrelli` | 1 | Supermercados 1 |
| `supermercados tauil` | 1 | Supermercados 1 |
| `supermercadosjk` | 1 | Supermercados 1 |
| `supermerdados mayoristas` | 1 | Supermercados 1 |
| `supermiercoles` | 1 | Farmacias, Perfumerías y Peluquerías 1, Indumentaria 1, Jugueterías y Librerías 1 |
| `supers` | 1 | Supermercados 1 |
| `tanta` | 1 | Gastronomía 1 |
| `tegui` | 1 | Gastronomía 1 |
| `tfm` | 1 | Supermercados 1 |
| `the north face` | 1 | Indumentaria 1 |
| `thefoodmarket` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `tiendadepasteleria` | 1 | Gastronomía 1 |
| `tiendanova` | 1 | Supermercados 1 |
| `todaslascarteras` | 1 | Gastronomía 1 |
| `todo` | 1 | Supermercados 1 |
| `todo los dias` | 1 | Gastronomía 1 |
| `todoslodias` | 1 | Supermercados 1 |
| `tomassa` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `top sport` | 1 | Indumentaria 1 |
| `topfarma` | 1 | Farmacias, Perfumerías y Peluquerías 1 |
| `torneo` | 1 | Deportes 1 |
| `trade sky bar` | 1 | Gastronomía 1 |
| `truffa cafe` | 1 | Gastronomía 1 |
| `ultra` | 1 | Entretenimiento 1 |
| `under` | 1 | Indumentaria 1 |
| `unicenter` | 1 | Gastronomía 1 |
| `unicoop` | 1 | Supermercados 1 |
| `unl` | 1 | Jugueterías y Librerías 1 |
| `uptown` | 1 | Gastronomía 1 |
| `ushuaia` | 1 | Entretenimiento 1 |
| `vaypol` | 1 | Indumentaria 1 |
| `veloz` | 1 | Supermercados 1 |
| `verde` | 1 | Supermercados 1 |
| `veterinarias` | 1 | Mascotas 1 |
| `vina cobos` | 1 | Entretenimiento 1 |
| `vinobien` | 1 | Gastronomía 1 |
| `vinoteca campos` | 1 | Gastronomía 1 |
| `virgendelvalle` | 1 | Gastronomía 1 |
| `vivre` | 1 | Gastronomía 1 |
| `wendys` | 1 | Gastronomía 1 |
| `wico` | 1 | Combustibles 1 |
| `woker` | 1 | Indumentaria 1 |
| `yagmour` | 1 | Indumentaria 1 |
| `yfp` | 1 | Combustibles 1 |
| `ypf sept26` | 1 | Combustibles 1 |
| `zapatillas` | 1 | Indumentaria 1 |
| `zo nikkei` | 1 | Gastronomía 1 |

## (b) Títulos de sección con «Entidades» o «Bancos»

Líneas de hasta 80 caracteres de la letra chica que contienen esas palabras.

| Línea | Páginas |
|---|---|
| 7. Entidades Adheridas | 95 |
| Entidades Adheridas | 9 |

### Línea que cierra la lista de entidades

| Primera línea después de la lista | Veces |
|---|---|
| 8. Suspensión, Modificaciones, Cancelación. | 95 |
| PDSA podrá modificar la Vigencia de la Promoción. Cuando cir | 9 |

## (c) Valores de los campos estructurados

- `card.content.row (cantidad)`: `2` 1103
- `card.type`: `"cashback"` 1103
- `promotion.calculated_status`: `"running"` 1072, `"finished_for_product"` 21, `"finished"` 10
- `promotion.days_of_week`: `"LMXJVSD"` 456, `"X"` 180, `"M"` 150, `"J"` 75, `"V"` 39, `"L"` 35, `"JVSD"` 20, `"S"` 19, `"LMXJV"` 17, `"VS"` 17, `"D"` 10, `"VSD"` 10, `"SD"` 9, `"LX"` 8, `"JV"` 5, `"MXJ"` 5, `"LJ"` 4, `"LM"` 4, `"XJ"` 4, `"JVS"` 3, `"LMX"` 3, `"LV"` 3, `"MJ"` 3, `"MX"` 3, `"LJVSD"` 2, `"LMXJ"` 2, `"MXJVSD"` 2, `"JD"` 1, `"JS"` 1, `"LJV"` 1, `"LMD"` 1, `"LMJS"` 1, `"LMVD"` 1, `"LMXJS"` 1, `"LMXJVS"` 1, `"LS"` 1, `"LXS"` 1, `"MJD"` 1, `"MJS"` 1, `"MXD"` 1, `"MXJV"` 1, `"XJV"` 1
- `promotion.payment_flow`: `"instore"` 393, `"instore,instore_nfc,physical-card"` 248, `"instore,instore_nfc"` 238, `"instore,online"` 125, `"online"` 42, `"instore,online,instore_nfc"` 17, `"instore_nfc,instore"` 12, `"online,instore,instore_nfc,physical-card"` 10, `"online,instore"` 10, `"instore_nfc,instore,online"` 4, `"all"` 2, `"all,instore_nfc"` 1, `"instore_nfc"` 1
- `promotion.status`: `"active"` 1103
- `trigger_params.*_list (red)`: `"visa"` 1364, `"master"` 1069, `"american_express"` 538, `"cabal"` 249, `"maestro"` 203, `"dinners_club"` 198, `"confiable"` 99, `"tarjeta_sol"` 3, `"patagonia_365"` 2, `"naranja"` 1
- `trigger_params.apply_to_credit`: `true` 1039, `false` 64
- `trigger_params.apply_to_debit`: `false` 688, `true` 415
- `trigger_params.cap_amount_period (signo)`: `"> 0"` 979, `"0"` 124
- `trigger_params.cap_period`: `"month"` 868, `""` 124, `"week"` 111
- `trigger_params.cap_transaction (signo)`: `"0"` 1081, `"> 0"` 22
- `trigger_params.cap_type`: `"user"` 910, `""` 124, `"bank"` 57, `"card"` 11, `"card_issuer"` 1
- `trigger_params.min_amount (signo)`: `"0"` 1056, `"> 0"` 47

### Renglones de la tarjeta que no son «N% de reintegro» (sin contar el primero)

| Renglón | Veces |
|---|---|
| 30% de reintegro Business | 45 |
| 20% de reintegro y 3 cuotas | 13 |
| 15% de reintegro y 10 cuotas | 12 |
| 20% y hasta 6 cuotas sin interés | 12 |
| 20% de reintegro y 6 cuotas | 8 |
| 20% y hasta 6 cuotas sin interés  | 7 |
| 10% y 3 cuotas | 6 |
| 10% y hasta 12 cuotas sin interés | 6 |
| 10% de reintegro y 3 cuotas | 5 |
| 20% y hasta 3 cuotas sin interés | 5 |
| 10% de reintegro y 6 cuotas | 4 |
| 10% y hasta 12 cuotas sin interés  | 4 |
| 15% y hasta 12 cuotas sin interés | 4 |
| 20% de reintegro Platinum | 4 |
| 20% de reintegro y 6 cuotas sin interés | 4 |
| 20% y hasta 12 cuotas sin interés | 4 |
| 10% y 3 cuotas sin interés  | 3 |
| 15% y 12 cuotas | 3 |
| 15% y hasta 9 cuotas sin interés | 3 |
| 20% de reintegro y 3 cuotas sin interés | 3 |
| 20% y 3 cuotas | 3 |
| 20% y hasta 3 cuotas sin interés  | 3 |
| 10% y hasta 6 cuotas sin interés | 2 |
| 15% y 3 cuotas | 2 |
| 20% de reintegro y 2 a 3 CSI | 2 |
| 20% y hasta 12 cuotas sin interés  | 2 |
| 20% y hasta 9 cuotas sin interés | 2 |
| 25% y 3 cuotas  | 2 |
| 30% y 6 cuotas | 2 |
| 5% de reintegro y 6 cuotas | 2 |
| 5% y hasta 12 cuotas sin interés | 2 |
| 10%  y hasta 6 cuotas sin interés  | 1 |
| 10% de reintegro en 3 cuotas sin interés | 1 |
| 10% de reintegro y 10 cuotas | 1 |
| 10% de reintegro y 12 cuotas | 1 |
| 10% de reintegro y 6 cuotas sin interés | 1 |
| 10% de reintegro y hasta 6 CSI | 1 |
| 10% de reintegro y hasta 6 cuotas | 1 |
| 10% de reintegro y hasta 9 CSI  | 1 |
| 10% reintegro y 3 cuotas sin interés | 1 |
| 10% y 10 cuotas  | 1 |
| 10% y 12 cuotas | 1 |
| 10% y 12 cuotas sin interés | 1 |
| 10% y 18 cuotas sin interés | 1 |
| 10% y 3 cuotas  | 1 |
| 10% y 6 cuotas | 1 |
| 10% y hasta 3 cuotas | 1 |
| 10% y hasta 3 cuotas sin interés | 1 |
| 10% y hasta 6 cuotas sin interés  | 1 |
| 15% de reintegro y 12 cuotas | 1 |
| 15% de reintegro y 3 cuotas | 1 |
| 15% de reintegro y hasta 3 cuotas | 1 |
| 15% y 3 CSI | 1 |
| 15% y hasta 3 cuotas sin interés  | 1 |
| 20%  de reintegro y 3 cuotas sin interés | 1 |
| 20% de reintegro y 12 cuotas | 1 |
| 20% de reintegro y 6 cuotas sin interés  | 1 |
| 20% de reintegro y hasta 3 cuotas | 1 |
| 20% de reintegro y hasta 6 cuotas  | 1 |
| 20% y 6 cuotas | 1 |
| 20% y 6 cuotas sin interés | 1 |
| 20% y 9 cuotas | 1 |
| 20% y hasta 12 cuotas | 1 |
| 20% y hasta 3 cuotas | 1 |
| 20% y hasta 6 cuotas | 1 |
| 25% de reintegro y 3 cuotas | 1 |
| 25% y 3 cuotas sin interés  | 1 |
| 25% y hasta 6 cuotas sin interés  | 1 |
| 30% de reintegro y hasta 6 cuotas | 1 |
| 30% y hasta 3 cuotas sin interés  | 1 |
| 35% de reintegro y 3 cuotas | 1 |
| Bodega Septima con Macro | 1 |
| Hasta 20% de reintegro | 1 |
| Hasta 25% de reintegro y 6 cuotas | 1 |

### `refund_caps.offer_caps` no vacío

Ninguna página.

## (d) Ítems de las secciones de entidades

Cómo resuelve cada ítem contra el catálogo de la tabla `bancos` (nombre entero normalizado) y los alias de `bancos-alias.ts`. En los que no resuelven, «Candidato» es el banco del catálogo que queda al sacar «Banco», «Billetera», «S.A.» y los paréntesis: **es una sugerencia para revisar, no un alias**.

| Ítem | Veces | Resuelve | Banco / candidato |
|---|---|---|---|
| Banco Ciudad | 104 | no_resuelve | Ciudad |
| Banco Bancor | 96 | no_resuelve | BANCOR |
| Banco BBVA | 96 | no_resuelve | BBVA |
| Banco Galicia | 96 | no_resuelve | Galicia |
| Banco ICBC | 96 | no_resuelve | ICBC |
| Banco Santander | 96 | no_resuelve | Santander |
| Banco Supervielle | 96 | no_resuelve | Supervielle |
| Billetera Buepp | 96 | no_resuelve | Buepp |
| Billetera YOY | 96 | no_resuelve | YOY |
| Banco Montemar | 51 | no_resuelve | Montemar |
| Banco de Corrientes | 47 | no_resuelve | Banco Corrientes |
| Banco de Santiago del Estero | 47 | no_resuelve | — |
| Banco Patagonia | 47 | no_resuelve | Patagonia |
| Banco Provincia del Neuquén S.A. (BPN) | 47 | no_resuelve | — |
| Banco Columbia (Sólo en app bancaria) | 46 | no_resuelve | Banco Columbia |
| Suspensión, Modificaciones, Cancelación. | 9 | no_resuelve | — |
| Banco HipotecarioBanco Montemar | 7 | no_resuelve | — |
| Banco Bancor (Visa y Mastercard) | 6 | no_resuelve | BANCOR |
| Banco BBVA (Visa y Mastercard) | 6 | no_resuelve | BBVA |
| Banco Ciudad (Visa y Mastercard) | 6 | no_resuelve | Ciudad |
| Banco Comafi (Sólo Visa) | 6 | no_resuelve | Comafi |
| Banco Credicoop (Sólo Visa) | 6 | no_resuelve | Credicoop |
| Banco Entre Ríos (Sólo Visa) | 6 | no_resuelve | Banco Entre Rios |
| Banco Galicia (Visa y Mastercard) | 6 | no_resuelve | Galicia |
| Banco Hipotecario (Sólo Visa) | 6 | no_resuelve | Hipotecario |
| Banco ICBC (Visa y Mastercard) | 6 | no_resuelve | ICBC |
| Banco Macro (Visa y Mastercard) | 6 | no_resuelve | Macro |
| Banco Nación (Visa y Mastercard) | 6 | no_resuelve | Banco Nación |
| Banco San Juan (Sólo Visa) | 6 | no_resuelve | Banco San Juan |
| Banco Santa Cruz (Sólo Visa) | 6 | no_resuelve | Banco Santa Cruz |
| Banco Santa Fe (Sólo Visa) | 6 | no_resuelve | Banco Santa Fe |
| Banco Santander (Visa y Mastercard) | 6 | no_resuelve | Santander |
| Banco Supervielle (Visa y Mastercard) | 6 | no_resuelve | Supervielle |
| Billetera YOY (Visa y Mastercard) | 6 | no_resuelve | YOY |
| Para pagos con MODO Contactless (EXCLUSIVAMENTE): | 6 | no_resuelve | — |
| Para pagos con QR: | 6 | no_resuelve | — |
| Banco Credicoop | 104 | alias | Credicoop |
| Banco Comafi | 96 | alias | Comafi |
| Banco Macro | 96 | alias | Macro |
| Banco Hipotecario | 84 | alias | Hipotecario |
| Banco Entre Ríos | 96 | catalogo | Banco Entre Rios |
| Banco Nación | 96 | catalogo | Banco Nación |
| Banco San Juan | 96 | catalogo | Banco San Juan |
| Banco Santa Cruz | 96 | catalogo | Banco Santa Cruz |
| Banco Santa Fe | 96 | catalogo | Banco Santa Fe |
| Banco Bica | 47 | catalogo | Banco Bica |
| Banco del Chubut | 47 | catalogo | Banco del Chubut |

## Páginas sin «Play Digital S.A.» en la letra chica (organizadas por un banco)

| Slug | Bancos en la base | Etiquetas |
|---|---|---|
| diarcomayorista-pdv-nov26 | BANCOR, BBVA, Banco Bica, Banco Corrientes, Banco Entre Rios, Banco Nación, Banco Piano, Banco San Juan, Banco Santa Cruz, Banco Santa Fe, Buepp, Ciudad, Comafi, Credicoop, Galicia, Hipotecario, ICBC, Macro, Santander, Supervielle, YOY | diarco, mayorista, presencial, pdv, 15%, sintope |
| 20-girodidactico-bbva-sept26 | BBVA | girodidactico, bbva, 20%, reintegro, jueves |
| 10-supermercados-gp-agos26 | Banco Entre Rios, Banco San Juan, Banco Santa Cruz, Banco Santa Fe | Adicona Super Agosto 2026, supermercados, san juan, santafe, entrerios, santacruz, 10% |
| 25-buepp-thefoodmarket-feb26 | Buepp | the food market, buepp, febrero, 25%, reintegro |
| 10-thefoodmarket-bbva-jul26 | BBVA | the food market, bbva, todoslodias, presencial, online, reintegro |
| 2610-macro-doneduardo-25off | Macro | SEG_P |
| 2610-macro-radissonblubariloche-20off-12csi | Macro | SEG_S |
| 10-lasmargaritas-bbva-sep26 | BBVA | las margaritas, bbva, belleza, perfumeria |
| 2611-macro-briequesosyfiambres-30off | Macro | SEG_S |
| 2610-macro-elresto-20off | Macro | SEG_GPS |
| 2610-macro-desayunossubilados-30off | Macro | SEG_GPS |
| diarcopueblo-pdv-nov26 | BANCOR, BBVA, Banco Bica, Banco Corrientes, Banco Entre Rios, Banco Nación, Banco Piano, Banco San Juan, Banco Santa Cruz, Banco Santa Fe, Buepp, Ciudad, Comafi, Credicoop, Galicia, Hipotecario, ICBC, Macro, Santander, Supervielle, YOY | diarco pueblo, supermercado, reintegro, 20%, sin tope |
| 2610-macro-lario-30off | Macro | SEG_S |
| 20-beconnected-icbc-sept26 | ICBC | 20, beconnected, icbc, presencial, online |
| 15off-10csi-equus-ciudad-buepp-jul26 | Buepp, Ciudad | equus, ciudad, buepp, presencialonline, martes, 15%, 10csi |
| 20-ciudad-buepp-elpuente-jul25 | Buepp, Ciudad | lunes, elpuente, el puente, reintegro, 20, julio, ciudad, buepp |
| 20off-combustible-bna-mar26 | Banco Nación | viernes, combustible, banco nacion, reintegro, presencial |
| 20-icbc-puppis-oct25 | ICBC | puppis, icbc, octubre, 20%, 3csi, reintegro, lunes, miercoles, mascotas, pet |
| 20-comafi-havanna-sep25 | Comafi | comafi, havanna, septiembre, 20%, todos los dias, reintegro |
| 2610-macro-presencial-minimercadosuper-30off | Macro | SEG_S |
| 20-supermercados-amuch-icbc-jun26 | ICBC | supermercados, amuch, icbc, presencial, jueves |
| 20off-3csi-puppis-comafi-sep26 | Comafi | puppis, comafi, petshop, presencial, online, martes, miercoles, jueves |
| 2610-macro-presencial-elhiperdelapeluqueria-10off-12csi | Macro | SEG_GPS |
| 2610-macro-villamariasupermercados-25off | Macro | SEG_P |
| 20-puma-cg-comafi-sep26 | Comafi | Puma energy, cg, comafi, combustible, 20% |
| 20off-santander-natural-life-jul26 | Santander | pets, natural life, viernes, 20, reintegro, santander |
| 10-ciudad-buepp-ryrperfumerias-ene26 | Buepp, Ciudad | perfumerias, ryr, ciudad, buepp, 10% |
| 20-hatsudelivery-bbva-may26 | BBVA | hatsudelivery, bbva, online, reintegro, gastronomia |
| 2610-macro-elgauchito1-30off | Macro | SEG_S |
| 2608-macro-republicadealberdi-20-3-csi | Macro | SEG_GPS |
| 30-tradeskybar-comafi-ene26 | Comafi | trade sky bar, comafi, 30%, reintegro, martes, miercoles, jueves, viernes, sabado, domingo |
| 30-ver-comafi-unico-may26 | Comafi | 30, comafi, ver, unico, presencial, online |
| 2610-macro-presencial-donatilio-30off | Macro | SEG_S |
| 30-hipotecario-grido-dic25 | Hipotecario | martes, grido, hipotecario, diciembre, 30%, helado, heladeria |
| 20-arredo-ciudad-buepp-sep26 | Buepp, Ciudad | arredo, ciudad, buepp, 20%, reintegro, presencial, online |
| 2608-macro-hotelnewseaboard-10off-12csi | Macro | SEG_S |
| 15-opticas-columbia-sep26 | Banco Columbia | opticas, columbias, reintegro, viernes |
| 2611-macro-ahoragastsronomia-20off | Macro | SEG_GPS |
| 20off-luz-de-esperanza-macro-oct26 | Macro | SEG_G, Macro, Luz de Esperanza |
| 25off-la-anonima-hipotecario-nov26 | Hipotecario | La Anónima, Hipotecario |
| 2611-comafi-restaurantes-pp-30off | Comafi | 40, comafi, reintegro, restaurantes, presencial |
| 15off-10csi-devre-ciudad-buepp-jul26 | Buepp, Ciudad | devre, ciudad, buepp, presencialonline, 15%, 10csi, martes |
| 20-6csi-gruposport-bbva-sep26 | BBVA | Open Sports, Trip, Deportes, Run, Bike, Moda, bbva |
| 30-rockandfellers-icbc-jun26 | ICBC |  |
| 2611-macro-polohudson-10off | Macro | SEG_GPS |
| 2611-macro-presencial-instore-nfc-yenny-10off-3csi | Macro | SEG_GPS |
| 2611-macro-kospilar-hotel-10off-12csi | Macro | SEG_S |
| 2611-comafi-lafontedeoro-20off | Comafi | comafi, reintegro, 20, La Fonte D'Oro |
| 20off-dutyfree-bna-may26 | Banco Nación | duty free, todos los dias, bna, interbaires, 20, reintegro |
| 2607-macro-hotelalpasion-20off-12csi | Macro | SEG_S |
| 15off-10csi-macowens-ciudad-buepp-jul26 | Buepp, Ciudad | martes, ciudad, buepp, macowens, 15%, 10csi, sin tope |
| 2610-macro-danysquash-30off | Macro | SEG_GPS |
| 2610-macro-presencial-kuarreto-20off | Macro | SEG_GPS |
| 2610-macro-laoliviahotelboutique-10off-12csi | Macro | SEG_S |
| 20-getthelook-comafi-oct26 | Comafi | 20, off, presencial, online, getthelook, comafi, viernes |
| cafemartinez-santander-agos26-oct26 | Santander | cafemartinez, gastronomia, cafeterias, santander, martes, miercoles, presencial, sorpresa, visa |
| 20-leocan-comafi-may26 | Comafi | leocan, petshop, mascota, 20%, reintegro, presencial, martes, miercoles, jueves |
| 30-comafi-peluquerias-may26 | Comafi | reintegro, peluquerias, comafi, presencial, sabado, premium, unico |
| paruolo-martes-de-moda-2608-931 | BBVA | Paruolo, Moda, Calzado, Indumentaria, BBVA, Martes |
| 20-vea-comafi-nov26 | Comafi | vea, supermercado, 20%, reintegro, miercoles |
| 15off-10csi-lazaro-ciudad-buepp-jul26 | Buepp, Ciudad | martes, ciudad, buepp, lazaro, 15%, 10csi, presencialonline |
| 2610-macro-presencial-trelew-20off | Macro | SEG_G |
| 2611-macro-lolaindumentaria-10off | Macro | SEG_GPS |
| 2611-macro-supermercadoscarnicerias-20off | Macro | SEG_G |
| 20off-6csi-kosiuko-y-santa-bohemia-macro-presencial-nov26 | Macro | SEG_GPS |
| 2610-macro-arizona-20off | Macro | SEG_GPS |
| 20-3csi-carrousel-bbva-agos26 | BBVA | bbva, carrousel, juguteria, 20%, 3csi, jueves, presencial, online |
| 2611-macro-supermercadoscarnicerias-25off | Macro | SEG_P |
| equus-martes-de-moda-2608-261 | BBVA | Equus, Indumentaria Masculina, Moda, Martes, BBVA |
| diarco-mayorista-nov26 | Comafi | diarco, comafi, 20, reintegro, miercoles |
| 2610-macro-elgauchito3-autoservicio-25off | Macro | SEG_P |
| 20off-bbva-gastronomia-jul26 | BBVA | gastronomia, bbva, reintegro, presencial |
| 25-hipotecario-super-rio-feb26 | Hipotecario | martes, super rio, hipotecario, supermercado, 25%, reintegro |
| 20-rimmel-martesdemoda-bbva-sept26 | BBVA | Indumentaria, 20, 6csi, presencial, bbva, martes |
| 2610-macro-presencial-villamariagastronomia-20off | Macro | SEG_GPS |
| 15off-12csi-megatlon-bna-jun26 | Banco Nación | afluente, banco nacion, bna, megatlon, todos los dias, 12, cuotas, 15, reintegr |
| 20off-especialresto-yoy-oct26 | YOY | YOY, presencial, burguer king, kfc, wendys, reintegro, especial, resto |
| 10off-10csi-grupogrimoldi-jul26 | Buepp, Ciudad | grimoldi, hushpuppies, vans, cat, merrell, 10% |
| 5-kansas-comafi-unico-may26 | Comafi | 5, reintegro, extra, restaurantes, kansas, comafi, presencial, unico |
| diarcobarrio-pdv-nov26 | BANCOR, BBVA, Banco Bica, Banco Corrientes, Banco Entre Rios, Banco Nación, Banco Piano, Banco San Juan, Banco Santa Cruz, Banco Santa Fe, Buepp, Ciudad, Comafi, Credicoop, Galicia, Hipotecario, ICBC, Macro, Santander, Supervielle, YOY | diarco barrio, supermercado, 20%, reintegro, punto de venta |
| 2610-macro-riocuartosupermercado-30off | Macro | SEG_S |
| 20off-parudelivery-bbva-mar26 | BBVA | paru, delivery, gastronomia, online, bbva, reintegro |
| 2606-macro-supermercadoincar-10off | Macro | SEG_GPS |
| 2611-macro-keybiscayne-20off-3csi | Macro | SEG_P |
| 2610-macro-presencial-donatilio-20off | Macro | SEG_G |
| 25-comafi-freddo-sep25 | Comafi | freddo, comafi, todos los días, septiembre, reintegro, 25$ |
| 2610-macro-elabasto3autoservicio-30off | Macro | SEG_S |
| 2610-macro-parsrl-15off | Macro | SEG_GP |
| 2610-macro-justinianopossesupermer-25off | Macro | SEG_P |
| 30-ciudad-buepp-feriasdelaciudad-oct26 | Buepp, Ciudad | 30, feriasdelaciudad, presencial, ciudad, buepp |
| 50-ciudad-cines-jul24 | Buepp, Ciudad | 50, ciudad, buepp, cines, julio, sabado |
| 10off-9csi-shop-gallery-bbva-nov26 | BBVA | Shop Gallery, BBVA |
| 2608-macro-pollomio-10-off | Macro | SEG_S |
| 2607-macro-lamoradalodge-10off-12csi | Macro | SEG_S |
| 25-toledo-icbc-nov26 | ICBC | toledo, payroll, icbc, martes, presencial, 25%, reintegro |
| 30-antares-comafi-oct26 | Comafi | 30, atanres, comafi, presencial, gastronomia |
| 20off-6csi-idraet-pro-beauty-annuar-macro-presencial-nov26 | Macro | SEG_GPS |
| 20-coquitos-comafi-marzo26 | Comafi | coquitos, 20, presencial, comafi, lunes, jueves, supermercado |
| 2610-macro-presencial-trelew-25off | Macro | SEG_P |
| 30-mistral-brooksfield-comafi-sep26 | Comafi | mistral, brooksfield, comafi, presencial, indumentaria |
| 10-libreriasyjugueterias-corrientes-nov26 | Banco Corrientes | librerias, jugueterias, 10%, banco, corrientes |
| 2611-icbc-presencial-superuaa-20off | ICBC | super, uaa, icbc, 20, reintegro, jueves |
| 20-changomas-yoy-oct26 | YOY | 20, changomas, presencial, online, yoy, supermercado |
| 25-kansas-comafi-unico-may26 | Comafi | 25, reintegro, restaurantes, kansas, comafi, presencial, unico |
| 2611-macro-ahoramujerdebito-25off | Macro | SEG_GPS |
| 15off-10csi-bowen-ciudad-buepp-jul26 | Buepp, Ciudad | martes, bowen, ciudad, buepp, presencialonline, 15%, 10csi |
| 2610-macro-elabasto4-autoservicios-25off | Macro | SEG_P |
| 2610-macro-elgauchito2-20off | Macro | SEG_G |
| 25off-changomas-hipotecario-nov26 | Hipotecario | Hipotecario, ChangoMás |
| 2609-macro-presencial-sombreritoblanco-20off | Macro | SEG_GPS |
| 20-farmaonline-yoy-oct26 | YOY | 20, 6, farmaonline, online, farmacia, yoy |
| 2611-macro-polo-hudson-20off | Macro | SEG_GP |
| 20off-comafi-makro-nov26 | Comafi | Makro, Comafi |
| 20off-heladerias-luccianos-rapanui-bbva-mar26 | BBVA | rapanui, luccianos, bbva, heladeria, online, todos los dias, reintegro, 20% |
| 2611-macro-pasodelbosque-20off-6csi | Macro | SEG_GPS |
| 2610-macro-lacarlotasupermercados-20off | Macro | SEG_G |
| 2610-macro-casadeesteban-30off | Macro | SEG_SE |
| 2610-riocuartosupermercado-macro-30off | Macro | SEG_S |
| 2609-macro-paseoalcortashopping-10off-12csi | Macro | SEG_S |
| 30off-bbva-grupofarmacity-oct26 | BBVA | 30off, Lunes, BBVA, farmacity, simplicity, getthelook, presencial, online |
| 15off-10csi-moov-ciudad-buepp-jul26 | Buepp, Ciudad | martes, moov, ciudad, buepp, 15%, reintegro, 10csi |
| 20-toledo-yoy-dic25 | YOY | 20, toledo, supermercado, martes, yoy, presencial |
| 2610-macro-clubregatasrestaurante-20off | Macro | SEG_GPS |
| 2611-macro-presencial-casapetrini-10off-6csi | Macro | SEG_S |
| 20-comerciosgastronomicos-buepp-feb26 | Buepp | 20%, reintegro, comercios, gastronomicos, buepp, domingo, sabado, presencial |
| 15-bbva-tiendas-cercania-ago26 | BBVA | tiendas, cercania, bbva, presencial, adquirencia |
| 25-disco-hipotecario-sep26 | Hipotecario | disco, hipotecario, 25%, reintegro, presencial |
| 30-cucinadonore-icbc-jun26 | ICBC | cucinadonore, icbc, presencial, 30, reintegro |
| 20-farmaciasabc-ciudad-abr26 | Buepp, Ciudad | 20, reintero, 6, cuotas, farmaciasabc, presencial, lunes, ciudad, buepp |
| 30-paladini-icbc-agos26 | ICBC | paladini, icbc, presencial, online, 30%, exclusive |
| 2610-macro-ciudadtomada-seven-30off | Macro | SEG_S |
| 2611-macro-lolaindumentaria-5off | Macro | SEG_GPS |
| 20-la-anonima-icbc-abr26 | ICBC | la anonima, ICBC, reintegro, 20%, jueves, presencial |
| 2610-macro-supermercadotodo-20off | Macro | SEG_G |
| 2608-icbc-presencial-online-banderita-20off | ICBC | banderita parrilla, icbc, 20, reintegro |
| 2610-macro-doneduardo-20off | Macro | SEG_G |
| 2610-macro-elabasto-autoservicios-30off | Macro | SEG_S |
| rouge-maison-sept26-2609-304 | Comafi | Rouge Maison, comafi, 5, reintegro |
| 20-cerealeseldiamante-comafi-nov26 | Comafi | cereales el diamante, comafi, 20%, reintegro, miercoles, supermercado |
| 10off-3csi-tomassa-bbva-jun26 | BBVA | tomassa, bbva, presencial, martes, perfumerias |
| 10-combustible-ciudad-ene25 | Buepp, Ciudad | combustible, ypf, shell, axion, ciudad, buepp, enero, nafta, estaciones de servicio, estacion de servicio |
| 2610-macro-aiellosupermercados-25off | Macro | SEG_P |
| 2611-macro-ctomada-20off | Macro | SEG_GPS |
| 25-hipotecario-mamisuper-feb26 | Hipotecario | Mami Supermercados, hipotecario, febrero, 25%, mami, super, supermercados, martes, reintegro |
| 2611-icbc-online-elmundodeljuguete-10off-3csi | ICBC | el, mundo, del, juguete, 10, reintegro, 3, cuotas, icbc |
| 15-farmacias-columbia-sep26 | Banco Columbia | farmacias, columbia, miercoles, reintegro |
| 2607-macro-supermercadopatricia-10off | Macro | SEG_GPS |
| 15-ypf-hipotecario-may26 | Hipotecario | reintegro, ypf, hipotecario, combustible, estaciones de servicio, presencial, martes |
| 25-comafi-a-la-mesa-feb26 | Comafi | Comafi, gastronomia, a la mesa, presencial, 25off |
| 2610-macro-britches-25off | Macro | SEG_S |
| 20ff-2y3csi-simplicity-getthelook-farmacity-icbc-yoy-nov26 | ICBC, YOY | Simplicity, Getthelook, Farmacity, ICBC, YOY, Online, 3 cuotas |
| 20off-bbva-gastronomia-sep26 | BBVA | Gastronomía, Adquiremcia, BBVA, Septiembre, Presencial |
| 30-kalimnos-icbc-agos26 | ICBC | kalimnosgourmet, icbc, exclusive, 30%, reintegro, presencialonline |
| 2611-bbva-macowens-devre-20off-3csi | BBVA | Macowens, cuotas, reintegro, presencial, online, bbva |
| 5off-adicionalshell-bna-mar26 | Banco Nación | shell, viernes, reintegro, adicional, bna, banco nacion |
| 20-paladini-gnp-icbc-agos26 | ICBC | paladini, gnp, icbc, 20%, reintegro, viernes |
| 25off-coto-ciudad-buepp-sep26 | Buepp, Ciudad | coto, 25%, descuento, supermercado, lunes, ciudad, buepp, presencial |
| 2610-macro-presencial-octaviano-30off | Macro | SEG_S |
| 20-shell-unico-comafi-sep26 | Comafi | SHELL, domingo, nafta, combustible, comafi, unico |
| grimoldi-vans-the-north-face-hush-puppies-martes-de-moda-2608-594 | BBVA | Grimoldi, Zapatos, Vans, Zapatillas, Hush Puppies, The North Face, Calzado, BBVA, Martes, Moda |
| 20-comafi-rapanui-oct25 | Comafi | rapanui, comafi, octubre, 20, helado, noviembre, diciembre, enero |
| 10-combustible-ciudad-buepp-oct26 | Buepp, Ciudad | 10, combustible, asalariados, ciudad, buepp, presencial |
| 25-zoocopet-icbc-sep26 | ICBC | zoocopet, ZOOCOPET, icbc, presencial, online, 25% |
| banderita-parrilla-sep26 | ICBC | banderita, 20, reintegro, icbc |
| mimo-co-martes-de-moda-2608-112 | BBVA | Mimo, Moda infantil, Moda, Infantil, Indumentaria, BBVA, Martes |
| 2609-macro-elgranchopp-15off | Macro | SEG_GPS |
| 2610-macro-maleza-20off | Macro | SEG_GPS |
| 2610-macro-justinianopossesupermer-30off | Macro | SEG_S |
| 2611-macro-sacco-per-uomo-15off-3csi | Macro | SEG_GPS |
| 2610-villamariasupermercados-macro-20off | Macro | SEG_G |
| 25-rockandfellers-comafi-unico-may26 | Comafi | 25, reintegro, restaurantes, rockandfellers, comafi, presencial, unico |
| 2610-granero-icbc-presencial-30off | ICBC | granero, todos los dias, 30%, icbc |
| 2609-macro-loscrios-30off | Macro | SEG_S |
| 2609-farmacia-selma-comafi-20off-6csi | Comafi | farmacia, selma, 20, comafi, 6 cuotas |
| 20-eneldo-comafi-oct26 | Comafi | 20, 3, csi, eneldo, presencial, comafi, miercoles |
| 2610-roof-top-bestial-icbc-20off | ICBC | bestial, icbc, 20, presencial |
| 2610-macro-restauranteelterron-30off | Macro | SEG_SE |
| 10off-super-bode-macro-sep26 | Macro | SEG_GPS, Macro, Super Bode |
| 20-selma-yoy-oct26 | YOY | 20, 3, csi, selma, yoy, presencial, online |
| 2610-macro-riocuartogastronomia-20off | Macro | SEG_GPS |
| 10-farmashop-macro-jul26 | Macro | macro, presencial, online, reintegro, 10, farmashop, farmacias, viernes, SEG_GPS |
| 20-6csi-portsaid-bbva-sep26 | BBVA | Portsaid, Moda, Vestidos, bbva, martes, 20%, 6csi |
| 2610-macro-presencial-villamariasupermercados-25off | Macro | SEG_P |
| tienda-mas-go-y-mastercard-2608-142 | Buepp, Ciudad | Mas Go, Chango Mas |
| 10off-3csi-farmacia-chester-bbva-may26 | BBVA | farmacia, chester, bbva, presencial, reintegro, lunes |
| 25-hipotecario-supermax-feb26 | Hipotecario | supermax, supermercado, hipotecario, 25%, martes |
| 2610-macro-presencial-britches-15off-9csi | Macro | SEG_GP |
| 2609-macro-presencial-tinamayorista-25off | Macro | SEG_P |
| 15off-10csi-montagne-ciudad-buepp-jul26 | Buepp, Ciudad | montagne, ciudad, buepp, martes, presencial, 15%, 10csi |
| dash-grid-nba-martes-de-moda-2611-251 | BBVA | Dash, Grid, NBA, martes, presencial, online, bbva |
| 10-ciudad-buepp-rouge-beauty24-ene26 | Buepp, Ciudad | rouge, beauty24, perfumería, ciudad, buepp, 10%, 10 csi, financiación, enero |
| 2609-macro-polleriaentrerios-20off | Macro | SEG_G |
| 2610-macro-lacumbresanjuanina-30off | Macro | SEG_S |
| 2605-macro-supermarket-20off | Macro | SEG_G |
| 20-farmaplus-comafi-sept26 | Comafi | 20, 3, csi, farmaplus, online, comafi, farmacia |
| 5-lacabrera-comafi-unico-may26 | Comafi | 5, reintegro, extra, restaurantes, lacabrera, comafi, presencial, unico |
| 2611-macro-ahoraverduras-25off | Macro | SEG_GPS |
| 2610-macro-elgauchito1-20off | Macro | SEG_G |
| 5-rouge-comafi-sep26 | Comafi | Rouge, comafi, 5%, 6csi, presencial, online |
| 30-luccianos-icbc-ene26 | ICBC | 30, luccianos, presencial, online, icbc, todoslosdias, heladerias |
| 2609-macro-farmaciaph-10off | Macro | SEG_GPS, PI |
| 20-creciendo-icbc-may26 | ICBC | creciendo, online, reintegro, cuotas, icbc, lunes, jueves, presencial |
| 20off-aiello-supermercados-macro-oct26 | Macro | SEG_G, Macro, Aiello Supermercados |
| 20off-bbva-gastronomia-may26 | BBVA | gastronomia, bbva, pareto, reintegro, presencial |
| 20-yoy-thefoodmarket-oct25 | YOY | tfm, the food market, yoy, reintegro, octubre, jueves, viernes, sabado, domingo, 20% |
| axion-energy-sept26-2609-789 | Comafi | Axion Energy, comafi, 20, reintegro, lunes |
| 2609-macro-presencial-tinamayorista-20off | Macro | SEG_G |
| 2610-macro-laposadadelqenti-10off-12csi | Macro | SEG_S |
| 25off-hipotecario-makro-nov26 | Hipotecario | Makro, Hipotecario |
| 2610-macro-justinianopossealmacen-20off | Macro | SEG_G |
| 2610-macro-presencial-villamariasupermercados-20off | Macro | SEG_G |
| 2610-macro-presencial-donatilio-25off | Macro | SEG_P |
| 2611-macro-hotelalejandrol-20off-6csi | Macro | SEG_GPS |
| 20-6csi-farmaciadurand-icbc-nov26 | ICBC | icbc, 20%, reintegro, farmacia, durand, presencial, viernes |
| 20-desayunos-yoy-oct26 | YOY | 30, desayunos, presencial, yoy, gastronomia |
| 15off-10csi-ver-ciudad-buepp-jul26 | Buepp, Ciudad | martes, ver, ciudad, buepp, presencialonline, 15%, 10csi |
| 10-yoy-juleriaque-dic25 | YOY | Juleriaque, YOY, 10off, Diciembre, presencial, 6 CSI, farmacia, peluquerías, perfumería |
| 2610-macro-ciudadtomadaseven-20off | Macro | SEG_G |
| 30-alabama-bbva-jul26 | BBVA | 30, 6, csi, alabama, presencial, online, bbva |
| 15off-10csi-dexter-ciudad-buepp-jul26 | Buepp, Ciudad | dexter, ciudad, buepp, 15%, sintope, 10csi, martes |
| 2610-macro-riocuartocarnicerias-30off | Macro | SEG_S |
| 20off-3csi-bbva-monococo-agos26 | BBVA | presencial, jueves, monococo, jugueteria, bbva, 20%, 3csi |
| 30-res-buepp-jun26 | Buepp | res, carniceria, presencial, buepp, sabado, domingo, 30, reintegro |
| 2611-ciudadtomada-macro-20off | Macro | SEG_GPS |
| 10off-3csi-librerias-bna-informativa-nov25 | Banco Nación | sabado, librerias, presencial, online, reintegro, cuotas, bna, banco nacion |
| 15-comafi-juleriaque-unico-mar25 | Comafi | 15, reintegro, unico, juleriaque, marzo |
| 25-hipotecario-unicoop-feb26 | Hipotecario | unicoop, febrero, martes, 25%, super, supermercado, mercado, hipotecario |
| 20-simplicity-comafi-oct26 | Comafi | 20, 3, csi, simplicity, presencial, online, comafi |
| 25off-hipotecario-friar-nov26 | Hipotecario | Friar, Hipotecario, Supermercados |
| 10off-farmacias-jubilados-tcbna-may25 | Banco Nación | lunes, farmacias, jubilados, bna, presencial, online |
| 2610-macro-presencial-lacarlotaentreycines-30off | Macro | SEG_GPS |
| 30-creciendo-icbc-may26 | ICBC | creciendo, presencial, online, reintegro, cuotas, icbc |
| 2610-rooftop-bestial-icbc-20off | ICBC | 20, bestial, icbc, presencial |
| 15-bbva-tiendas-cercania-jul26 | BBVA | tiendas, de cercania, bbva, presencial |
| 20-disco-unico-comafi-nov26 | Comafi | disco, unico, comafi, 20%, reintegro, presencial |
| 2610-macro-facorcarterageneral-20off | Macro | SEG_G |
| 2605-macro-autoserviciotinti-25off | Macro | SEG_P |
| 2610-macro-elabasto2-autoservicio-30off | Macro | SEG_S |
| 2610-rooftopbestial-icbc-30off | ICBC | yoy, bestial, roof top, 30 |
| 2610-macro-caracterdefonda-20off | Macro | SEG_GPS |
| 2609-macro-patiobullrich-20off-12csi | Macro | SEG_S |
| 2610-macro-elabasto5-autoservicios-20off | Macro | SEG_G |
| 20-vea-unico-comafi-nov26 | Comafi | vea, comafi, unico, 20%, reintegro, miercoles, presencial |
| 25off-hipotecario-changomas-nov26 | Hipotecario | ChangoMás, Hipotecario |
| supermiercoles-santander-informativa-sep26-dic26 | Santander | supermiercoles, santander, sorpresa, visa, reintegro, cuotas, miercoles, presencial, online |
| 2611-comafi-pinguino-20off | Comafi | Supermercado, Pingüino, comafi, 20 |
| 2611-hipotecario-rapanui-30off | Hipotecario | rapanui, hipotecario, 30, reintegro, presencial, nfc |
| 2610-macro-presencial-distritdf-30off | Macro | SEG_S |
| 2610-yoy-icbc-venti-clubdelaserpiente-30off-3csi | ICBC, YOY | CLUB DE LA SERPIENTE, 30, reintegro, 3 cuotas, online |
| 2610-macro-justinianopossealmacen-25off | Macro | SEG_P |
| 10-parfumerie-comafi-may26 | Comafi | 10, parfumerie, presencial, online, comafi, perfumeria |
| 25-comafi-restaurantes-mar26 | Comafi | comafi, unico, black, restaurantes, gastronomía, 25%, reintegro, marzo |
| 20off-sante-brasserie-icbc-jul26 | ICBC | santé, brasserie, icbc, gastronomia, presencial, payroll |
| 10off-3csi-dutyfree-santacruz-bna-abr26 | Banco Nación | duty free, santan cruz, bna, banco nacion, reintegro, cuotas, presencial |
| 20-naturallife-comafi-jun-26 | Comafi | naturallife, presencial, online, reintegro, 30, 3csi, comafi |
| 25-hipotecario-laamistad-feb26 | Hipotecario | la amistad, supermercado, mercado, martes, hipotecario |
| 2611-comafi-restaurantes-5off | Comafi | Restaurantes, 5, mc, comafi |
| 2610-macro-lacarlotagastronomia-20off | Macro | SEG_GPS |
| 20-sarkany-martesdemoda-bbva-sept26 | BBVA | sarkany, zapatos, botas, moda, bbva, presencial, online, 20, 9csi |
| 2610-macro-riocuartocarnicerias-25off | Macro | SEG_P |
| 2611-macro-shoppingdelsiglo-20off-6csi | Macro | SEG_GPS |
| 20off-dutyfree-unico-comafi-oct26 | Comafi | duty free, comafi, reintegro, presencial, unico |
| 20-atalaya-comafi-nov26 | Comafi | 20, atalaya, presencial, comafi, miercoles |
| 30off-6csi-expresopolar-bbva-jul26 | BBVA | expreso, polar, bbva, jueves, reintegro, cuotas |
| 2609-macro-loscriospreferencial-25off | Macro | SEG_P |
| 25-hipotecario-farmaplus-abr25 | Hipotecario | farmacia, farmaplus, hipotecario, 25, lunes |
| 2611-bbva-farmaonline-30off | BBVA | bbva, Farmaonline, lunes, 30, reintegro, online |
| 30-niceforo-icbc-sept26 | ICBC | 30, eb, niceforo, presencial, gastronomia, icbc |
| 2611-icbc-presencial-online-changomas-30off | ICBC | icbc, changomas, payroll, jueves, 30, reintegro |
| 30off-el-marques-macro-nov26 | Macro | SEG_S, El marques, Macro |
| 2610-macro-villamariasupermercados-20off | Macro | SEG_G |
| ypf-sept26-2609-168 | Comafi | YPF sept26, ypf, 20, reintegro, cg |
| 20off-3csi-bbva-ositoazul-agos26 | BBVA | osito azul, bbva, 20%, reintegro, juguteria, jueves, cuotas, presencial |
| 20-niceforo-icbc-sept26 | ICBC | 20, gnp, presencial, niceforo, icbc, gastronomia |
| 25-comafi-chungo-feb26 | Comafi | banco comafi, chungo, 25off, reintegro, heladerias, presencial |
| 25off-el-marques-macro-nov26 | Macro | SEG_P, El Marques, Macro |
| 2610-macro-delariberaresto-20off | Macro | SEG_GPS |
| seven-sport-chelsea-exit-top-sport-martes-de-moda-2608-694 | BBVA | Seven Sport, Top Sport, Exit, Chelsea, Indumentaria Deportiva, BBVA, Martes, Moda |
| 2609-macro-polleriaentrerios-30off | Macro | SEG_S |
| 30off-leiva-bbva-ago26 | BBVA | leiva joyas, bbva, 30, reintegro, 6, cuotas |
| 25-hipotecario-supercristian-feb26 | Hipotecario | martes, super, supermercado, super cristian, febrero, 25%, reintegro, mercado |
| 2610-macro-presencial-pizzeriadieguito-20off | Macro | SEG_GPS |
| 20off-3csi-bbva-somoslosjuguetes-agos26 | BBVA | somos los juguetes, bbva, reintegro, 20%, 3csi, jugueteria, jueves, presencial |
| 2611-macro-ciudadtomada-30off | Macro | SEG_S |
| 2610-macro-valentinos-20off | Macro | SEG_GPS |
| 30off-don-eduardo-macro-oct26 | Macro | SEG_S, Don Eduardo, Macro |
| axion-energy-sept26-premium-2609-257 | Comafi | Axion Energy, comafi, funes, 20, rentegro |
| 2605-macro-autoserviciotinti-30off | Macro | SEG_S |
| 2608-macro-chozoswinehouses-20-12-csi | Macro | SEG_S |
| 30-las-margaritas-yoy-oct26 | YOY | 30, lasmargaritas, presencial, online, yoy, perfumeria |
| 2607-macro-shopterron-20off-3csi | Macro | SEG_S |
| 2610-yoy-grupo-dabra-presencialonline-20off | YOY | 20, dexter, moov, stockcenter, presencial, online, yoy |
| 20-ciudad-buepp-librerias-jugueterias-ene25 | Buepp, Ciudad | viernes, ciudad, buepp, jugueterias, librerías, 2026, 20%, 3csi |
| 2609-macro-lamariahotelboutique-15off-12csi | Macro | SEG_S |
| 20off-happylamb-icbc-jul26 | ICBC | happylamb, icbc, gastronomia, presencial |
| 2610-macro-presencial-supermercadoantonella-25off | Macro | SEG_P |
| 20off-3csi-elmundodeljuguete-bbva-agos26 | BBVA | el mundo del juguete, juguetes, bbva, 20%, 3csi, presencial, jueves |
| 2611-icbc-presencial-online-changomas-20off | ICBC | icbc, changomas, 20, reintegro, jueves |
| 2610-macro-presencial-minimercadosuper-20off | Macro | SEG_G |
| 30-icbc-thefoodmarket-oct25 | ICBC | icbc, exclusive, the food market |
| 2610-macro-elgauchito1-25off | Macro | SEG_P |
| 2609-macro-loscrioscarterageneral-20off | Macro | SEG_G |
| natural-life-agos26 | ICBC | naturallife, icbc, presencial, online, 20%, 3csi |
| 2610-macro-elabasto-autoservicios-25off | Macro | SEG_P |
| 2609-macro-presencial-luzdeesperanza-25off | Macro | SEG_P |
| grisino-other-broer-martes-de-moda-2608-770 | BBVA | Grisino, Broer, Other, BBVA, Martes, Moda, Indumentaria |
| 20-kalimnosgourmet-gnp-icbc-agos26 | ICBC | kalimnosgourmet, restaurante, icbc, gnp, 20%, reintegro |
| 25-rockandfellers-comafi-premium-may26 | Comafi | 25, reintegro, restaurantes, rockandfellers, comafi, presencial, premium, platinum |
| 10off-3y6csi-farmaonline-cyber-ciudad-nov26 | Buepp, Ciudad | Farmaonline, CYBER, Ciudad, Buepp |
| 20ff-2y3csi-simplicity-getthelook-icbc-yoy-nov26 | ICBC, YOY | Simplicity, Getthelook, ICBC, YOY |
| 2610-macro-elgauchito2-30off | Macro | SEG_S |
| 10-parfumerie-yoy-oct26 | YOY | 10, 6, parfumerie, yoy, presencial, online |
| 20-muscetta-saludable-icbc-nov25 | ICBC | 20, muscetta, presencial, icbc, miercoles |
| 20off-nutrican-bbva-jul26 | BBVA | nutrican, bbva, presencial, online, jueves, nutri |
| 2610-macro-elabastoautoservicios-30off | Macro | SEG_S |
| 2608-macro-minimercadomitre-30off | Macro | SEG_GPS |
| 2611-macro-polo-hudson-30off | Macro | SEG_SE |
| 2611-macro-sbslibrerias-10off-3csi | Macro | SEG_GPS |
| 30-lafontedoro-hipotecario-nov25 | Hipotecario | La Fonte D´Oro, hipotecario, noviembre, reintegro, 30%, gastro, gastronomía |
| 2611-macro-presencial-ahoracarne-10off | Macro | SEG_GPS |
| 20-icbc-thefoodmarket-oct25 | ICBC | domingo, jueves, viernes, sabado, the food market, icbc |
| delidrinks-nov26 | Comafi | delidrinks, comafi, miercoles, 20, reintegro |
| yagmour-martes-de-moda-2608-025 | BBVA | Yagmour, Blusas, Moda, Ropa de mujer, bbva, 20%, 6csi |
| 15off-10csi-stockcenter-ciudad-buepp-jul26 | Buepp, Ciudad | stock center, presencial, 15%, ciudad, buepp, 10csi, martes |
| 2610-macro-pescaderia-santalucia-15off | Macro | SEG_GPS |
| 5-kansas-comafi-premium-may26 | Comafi | 5, reintegro, extra, restaurantes, kansas, comafi, presencial, premium, platinum |
| 15off-10csi-alpinestars-ciudad-buepp-jul26 | Buepp, Ciudad | domingo, sabado, alpinestars, presencial, 15%, reintegro |
| 2610-macro-justinianopossesupermer-20off | Macro | SEG_G |
| 25off-hipotecario-la-anonima-nov26 | Hipotecario | La Anónima, Hipotecario |
| 20-disco-comafi-nov26 | Comafi | disco, comafi, miercoles, 20%, reintegro, presencial, supermercado |
| 10off-12csi-megatlon-bna-jun26 | Banco Nación | megatlon, bna, todos los dias, 10, reintegro, 12, cuotas |
| 20-puppis-bbva-sep26 | BBVA | Puppis, Mascotas, Pet Shop, Gatos, Perros, bbva, 20% |
| 2610-macro-villamariasuper-25off | Macro | SEG_P |
| 2610-macro-presencial-britchesweb-15off-9csi | Macro | SEG_GP |
| 2609-macro-presencial-nixx-20off | Macro | SEG_GPS |
| 15off-10csi-ruizyroca-ciudad-buepp-jul26 | Buepp, Ciudad | ciudad, buepp, perfumerias, ruizyrocca, 15%, reintegro, 10csi |
| 30-semananacion-minimercados-bna-sep26 | Banco Nación | BNA, semananacion, minimercados, 30%, reintegro, miercoles |
| 2609-macro-presencial-luzdeesperanza-30off | Macro | SEG_S |
| 30-icbc-teguibarra-mar26 | ICBC | tegui, barra, gastronomia, julio, 30, reintegro, todoslosdias, icbc |
| aiello-nov26 | Comafi | comafi, supermercados, aiello, 20, reintegro, martes |
| 2610-macro-supermercadotodo-25off | Macro | SEG_P |
| 2610-macro-supermercadogiro-25off | Macro | SEG_P |
| 5-rockandfellers-comafi-premium-may26 | Comafi | 5, reintegro, extra, restaurantes, rockandfellers, presencial, comafi, premium, platinum |
| 2611-macro-aerolineas-argentinas-10off | Macro | SEG_GPS |
| 20-changomas-comafi-nov26 | Comafi | 20, changomas, presencial, online, martes, comafi |
| 5-6csi-comafi-beauty24-sep26 | Comafi | Beauty 24, comafi, 5%, 6csi, presencial, online |
| market-express-modo | Hipotecario | supermercado, excel, hipotecario, 25%, reintegro, martes |
| 2609-macro-lacalandriageneral-20off | Macro | SEG_G |
| 25off-makro-hipotecario-nov26 | Hipotecario | Hipotecario, Makro |
| ver-martes-de-moda-2608-344 | BBVA | Ver, Moda, Indumentaria, BBVA, presencialonline, 20%, 6csi |
| 2610-macro-elabasto2-autoservicios-25off | Macro | SEG_P |
| 2611-icbc-superuaa-presencial-25off | ICBC | icbc, payroll, jueves, super uaa, 25, reintegro |
| 2611-macro-palmaresgastronomia-20off | Macro | SEG_GPS |
| 20-under-armour-yoy-oct26 | YOY | 20, under, armour, online, yoy |
| 2610-macro-presencial-distritdf-20off | Macro | SEG_G |
| 2610-riocuartosupermercado-macro-20off | Macro | SEG_G |
| 2610-macro-elabasto1-autoservicios-20off | Macro | SEG_G |
| 30-sante-brasserie-icbc-jul26 | ICBC | santé, brasserie, icbc, gastronomia, presencial, exclusive, banking |
| 20off-dutyfree-iguazu-bna-abr26 | Banco Nación | dutty free, iguazu, 10, reintegro, todos los dias, bna, banco nacion, black, platinum |
| 2610-macro-popularpatagonia-20off | Macro | SEG_GPS |
| 20-patitassuaves-comafi-oct26 | Comafi | 20, patitas, suaves, comafi, presencial |
| 5-coto-columbia-oct26 | Banco Columbia | 5, extra, coto, columbia, presencial, martes |
| 20off-6csi-graffiti-jeans-annuar-macro-presencial-nov26 | Macro | SEG_GPS |
| 25-jumbo-hipotecario-sep26 | Hipotecario | jumbo, hipotecario, 25, reintegro, martes |
| 20off-9-csi-bna-shoppings-ago26 | Banco Nación | shoppings, bna, 20, reintegro, 9, cuotas |
| 2610-macro-villamariasupermercados-30off | Macro | SEG_S |
| 15-comafi-lacardeuse-sep25 | Comafi |  |
| 2610-macro-superexpress-30off | Macro | SEG_S |
| 2609-macro-presencial-dolpra-20off | Macro | SEG_GPS |
| 2610-macro-presencial-almacendecomidas-20off | Macro | SEG_GPS |
| 20-shell-cg-comafi-sep26 | Comafi | SHELL, comafi, cg, 20%, reintegro, domingo |
| 2610-macro-supermercadogiro-20off | Macro | SEG_G |
| 2608-macro-pollomio-15-off | Macro | SEG_S |
| cheeky-martes-de-moda-2608-660 | BBVA | Cheeky, Indumentaria, BBVA, Martes, Moda |
| 15-carnicerias-columbia-oct26 | Banco Columbia | carnicerias, columbia, miercoles, reintegro |
| 2611-macro-robertoschelefthout-20off-3csi | Macro | SEG_S |
| 20-toledo-general-icbc-nov26 | ICBC | toledo, supermercado, 20%, general, icbc, presencial, martes |
| 2609-macro-elgranchopp-15off-2 | Macro | SEG_GPS |
| 2611-macro-presencial-litio-10off-3csi | Macro | SEG_GPS |
| 2611-comafi-alvear-unico-20off | Comafi | unico, supermercados, alvear, presencial, 20, reintegro, comafi |
| 2610-macro-lacumbresanjuanina-20off | Macro | SEG_G |
| 2610-macro-riocuartosupermercado-20off | Macro | SEG_G |
| 10-6csi-getthelook-bbva-jul26 | BBVA | get the look, bbva, martes, presencial, online |
| 2610-macro-elabasto3-autoservicios-20off | Macro | SEG_G |
| 2608-macro-republicadealberdi-20-6-csi | Macro | SEG_GPS |
| 2610-macro-presencial-octaviano-25off | Macro | SEG_P |
| 250ff-hipotecario-cooperativaobrera-nov26 | Hipotecario | Hipotecario, Cooperativa Obrera |
| 2610-macro-lacarlotasupermercados-25off | Macro | SEG_P |
| 2610-macro-elgauchito3autoservicio-20off | Macro | SEG_G |
| 2610-macro-presencial-villamariasupermercados-30off | Macro | SEG_S |
| 2610-macro-lario-20off | Macro | SEG_G |
| 10-bombo-yoy-agos26 | YOY | bombo, yoy, 10%, 3csi, reintegro, todoslosdias, online |
| 2610-macro-bisteccacarnes-30off | Macro | SEG_S |
| 25-hipotecario-delimart-feb26 | Hipotecario | delimart, supermercado, hipotecario, 25%, martes |
| 20-ciudad-buepp-cordiez-jul25 | Buepp, Ciudad | cordiez, supermercado, ciudad, buepp, reintegro, 20, lunes, julio |
| 20-lepainquotidien-comafi-oct25 | Comafi | 20, le, pain, quotidien, presencial, todos los dias, comafi, diciembre, enero |
| 20-deliverypetfood-comafi-jun26 | Comafi | deliverypetfood, comafi, presencial, 20, reintegro, 3csi |
| 2610-macro-elgauchitoautoservicio-30off | Macro | SEG_S |
| 30-heladerias-yoy-ene26 | YOY | 30, heladerias, domingo, presencial, yoy |
| 2610-macro-presencial-justinianopossegastro-20off | Macro | SEG_GPS |
| 2611-bbva-farmaplus-30off | BBVA | farmaplus, lunes, bbva, reintegro, 30, online |
| 20off-pasion-bbva-agosto23 | BBVA | futbol, bbva, pasion, torneo, sábado |
| 2610-macro-supermercadogiro-30off | Macro | SEG_S |
| 2609-macro-friotekarafaela-20off | Macro | SEG_G |
| 25-comafi-heladosdaniel-feb26 | Comafi | helados daniel, helado, comafi, febrero, 25% |
| 30-rapanui-icbc-ene26 | ICBC | 30, icbc, presencial, online, rapanui, heladeria |
| 20off-3csi-cebra-bbva-agos26 | BBVA | cebra, jugueteria, bbva, jueves, presencial, online, 20%, 3csi |
| 2610-macro-elgauchito2-25off | Macro | SEG_P |
| 2609-macro-mariasolelcielocatali-15off-9csi | Macro | SEG_GPS |
| 20off-3csi-kinderland-magictoys-bbva-agos26 | BBVA | Kinderland, Magic Toys, bbva, 20%, reintegro, jueves, juguete |
| 2610-comafi-pezcalandia-25off-6csi | Comafi | pezcalandia, todos los dias, comafi, 25% |
| 2611-fiestaultra-yoy-10off-6csi | YOY | yoy, 10, reintegro, 6 cuotas, ultra, fiesta, online |
| 2611-macro-restaurante-el-terron-30off | Macro | SEG_S |
| 2611-macro-briequesosyfiambres-20off | Macro | SEG_G |
| 20-comafi-mamuschka-may26 | Comafi | mamuschka, mayo, todos los dias, comafi, 20, reintegro |
| 2610-macro-superexpress-20off | Macro | SEG_G |
| 25-hipotecario-grupofarmacity-dic25 | Hipotecario | lunes, hipotecario, grupo farmacity, farmacity, simplicity, get the look, diciembre, reintegro, 25% |
| 10-rouge-comafi-sep26 | Comafi | Rouge, comafi, 10%, 6csi, prsencial, online |
| 30-comafi-uptown-ene26 | Comafi | uptown, comafi, enero, 30%, reintegro |
| 10off-grido-santander-landing-jul26 | Santander | grido, heladerias, todos los dias, 10, reintegro, sorpresa, santander |
| 2609-macro-polleriaentrerios-25off | Macro | SEG_P |
| 25-hipotecario-lagallega-feb26 | Hipotecario | la gallega, super, supermercado, hipotecario, martes, 25%, reintegro, febrero |
| 2610-macro-ciudadtomada-seven-25off | Macro | SEG_P |
| 2608-macro-pollomio-15off | Macro | SEG_GP |
| 20off-6csi-cecchini-macro-oct26 | Macro | indumentaria, presencial, cecchini, SEG_GPS |
| 2611-macro-ahoramujercredito-25off-3csi | Macro | SEG_GPS |
| 2611-comafi-alvear-20off | Comafi | supermercados, alvear, 20, reintegro, presencial, comafi |
| 2610-icbc-resto-beijing-25off | ICBC | beijing resto, 25, icbc, todos los dias |
| 10-6csi-parfumerie-bbva-jun26 | BBVA | parfumerie, bbva, perfumerias, online, presencial, martes |
| 15off-12csi-megatlon-bbva-jul26 | BBVA | megatlon, bbva, deporte, gimnasio, presencial |
| 30-parrilla-dena-ona-icbc-nov26 | ICBC | 30, icbc, parrilla, dena, ona, presencial, gastronomia |
| 20-trip-opensport-yoy-oct26 | YOY | 20, 6, csi, trip, open, sport, presencial, online |
| 2610-icbc-lasmargaritas-20off-3csi | ICBC | margaritas, 20, 3 cuotas, icbc, lunes, martes |
| 10-icbc-juleriaque-abr25 | ICBC | 10, reintegro, icbc, juleriaque, abril, perfumerias |
| 2610-macro-rogers-20off | Macro | SEG_GPS |
| 2610-macro-lacarlotacarnicerias-30off | Macro | SEG_S |
| 2610-macro-farmaciajubilados-30off | Macro | SEG_GPS |
| 2610-macro-riocuartosupermercado-25off | Macro | SEG_P |
| 25-librerias-sbs-hipotecario-jul26 | Hipotecario | librerias, sbs, hipotecario, 25%, reintegro, miercoles, presencialonline |
| 2610-macro-caferegistrado-20off | Macro | SEG_GPS |
| bowen-martes-de-moda-2608-122 | BBVA | Bowen, Indumentaria, BBVA, Martes, Moda |
| 20-parfumerie-comafi-unico-may26 | Comafi | 20, comafi, presencial, online, unico, todoslosdias, parfumerie, perfumeria |
| 20off-makro-comafi-nov26 | Comafi | Makro, Comafi |
| 25-hipotecario-bembo-ene26 | Hipotecario | bembo, super, supermercado, compras, hipotecario |
| 2610-macro-supermercadotodo-30off | Macro | SEG_S |
| 2611-macro-ciudadtomada-25off | Macro | SEG_P |
| 25-hipotecario-3msupermercados-feb26 | Hipotecario | 3M, supermercado, reintegro, hipotecario, 25% |
| 2611-ctomada-macro-20off | Macro | SEG_GPS |
| 2609-macro-friotekarafaela-30off | Macro | SEG_S |
| 2611-macro-c-tomada-20off | Macro | SEG_GPS |
| 15-beconnected-macro-may26 | Macro |  |
| 2605-macro-supermarket-30off | Macro | SEG_S |
| 2610-macro-elpotrerillodelarreta-10off-12csi | Macro | SEG_S |
| 30-farda-icbc-oct26 | ICBC | 30, farda, presencial, icbc |
| 20off-3csi-bbva-city-kids-agos26 | BBVA | citykids, juguteria, bbva, presencial, online, 20%, jueves |
| 2611-macro-polo-hudson-10off | Macro | SEG_GPS |
| 2610-macro-lacarlotacarnicerias-20off | Macro | SEG_G |
| 2609-macro-lacalandriapreferencial-25off | Macro | SEG_P |
| 20off-bbva-gastronomia-oct26 | BBVA | Gastronomía, adquirencia, BBVA, Presencial, Octubre |
| 2609-macro-presencial-tinamayorista-30off | Macro | SEG_S |
| 20off-bbva-gastronomia-ago26 | BBVA | gastronomia, bbva, reintegro, presencial, adquirencia |
| 20-granja-campo-verde-icbc-ene26 | ICBC | 20, icbc, presencial, jueves, granja, campo, verde |
| 2610-macro-presencial-supermercadoantonella-20off | Macro | SEG_G |
| 2609-macro-presencial-atusushi-20off | Macro | SEG_GPS |
| 2610-macro-elabasto2-autoservicios-20off | Macro | SEG_G |
| 2609-macro-presencial-bouquetdereves-20off | Macro | SEG_GPS |
| 10-6csi-comafi-beauty24-sep26 | Comafi | Beauty 24, comafi, unico, black, 10%, reintegro, 6csi |
| 20-sante-brasserie-icbc-jul26 | ICBC | santé, brasserie, icbc, presencial, gastronomia |
| 20off-casasaenzdelivery-bbva-mar26 | BBVA | bbva, online, gastronomía, 20off, reintegro |
| 2610-macro-elgauchitoautoservicio-25off | Macro | SEG_P |
| 2610-macro-opticas-jubilados-30off | Macro | SEG_GPS |
| 20-zoocopet-comafi-jul26 | Comafi | zoocopet, presencial, online, reintegro, 20, 3si, martes, miercoles, jueves |
| 10off-farmacias-jubilados-tdbna-abr24 | Banco Nación | lunes, bna, farmacias, semana, nación |
| 2610-macro-gijon-sa-20off | Macro | SEG_P |
| 2610-macro-bowery-20off | Macro | SEG_GPS |
| 35-zoocopet-icbc-sep26 | ICBC | zoocopet, exclusive, 35%, sintope, reintegro, icbc |
| 15-3csi-comafi-farmacity-may26 | Comafi | farmacity, comafi, 15%, reintegro, 3csi, viernes, presencial, online |
| 2609-yoy-plataforma10-10off-3csi | YOY | YOY, 10%, Todos los dias, 3 cuotas sin interés, Plataforma 10 |
| 10off-3csi-dutyfree-riogrande-bna-abr26 | Banco Nación |  |
| banderita-parrilla-nov26 | ICBC | banderita parrilla, icbc, exclusive, 30, reintegro |
| 2610-macro-palmaresindumentaria-10off-12csi | Macro | SEG_GPS |
| 2610-macro-facorcarterapreferencial-25off | Macro | SEG_P |
| 10off-adicional-havanna-bna-oct26 | Banco Nación | havanna, adicional, bna, mastercard, presencial, reintegro |
| 25-hipotecario-supermercadoisis-feb26 | Hipotecario | isis, supermercado, hipotecario, martes, 25% |
| 10-ciudad-buepp-juleriaque-ene26 | Buepp, Ciudad | juleriaque, perfume, compra, martes, buepp, ciudad, 10% |
| 2610-macro-justinianopossealmacen-30off | Macro | SEG_S |
| 20-jumbo-unico-comafi-nov26 | Comafi | jumbo, unico, comafi, 20%, reintegro, presencial, miercoles |
| 15-ypf-icbc-may26 | ICBC | 15, YPF, presencial, combustible, nafta, icbc, mayo, martes |
| 15-bbva-tiendas-cercania-sep26 | BBVA | tiendas de cercania, bbva, adquirencia, presencial, septiembre |
| 2609-macro-lacalandria-30off | Macro | SEG_S |
| 2610-macro-presencial-distritdf-25off | Macro | SEG_P |
| 25-kansas-comafi-premium-may26 | Comafi | 25, reintegro, restaurantes, kansas, presencial, comafi, premium, platinum |
| 20-puppis-yoy-oct25 | YOY | yoy, puppis, octubre, reintegro, lunes, miercoles, mascotas |
| 2609-macro-presencial-reymonlelior-20off | Macro | SEG_GPS |
| 25off-friar-hipotecario-nov26 | Hipotecario | Friar, Hipotecario, Supermercados |
| 2610-macro-presencial-supermercadoantonella-30off | Macro | SEG_S |
| 20off-el-marques-macro-nov26 | Macro | SEG_G, Macro, El Marques |
| 30-freddo-icbc-dic25 | ICBC | 30, icbc, presencial, freddo, todoslosdias, heladeria |
| 2610-macro-aiellosupermercados-30off | Macro | SEG_S |
| 2611-macro-supermercadoscarnicerias-30off | Macro | SEG_S |
| 15off-3csi-entretenimiento-informativa-bna-feb26 | Banco Nación | entretenimiento, todos los dias, bna |
| 20-paladini-gralpay-icbc-agos26 | ICBC | paladini, icbc, 20%, reintegro, gralpay, presencial, online |
| 20-puma-unico-comafi-sep26 | Comafi | Puma energy, comafi, 20%, combustible |
| 25-vea-hipotecario-sep26 | Hipotecario | vea, hipotecario, supers, martes, presencial, 25 |
| 5-rockandfellers-comafi-unico-may26 | Comafi | rockandfellers, presencial, comafi, unico, 5, reintegro, extra |
| 10-parfumerie-icbc-oct25 | ICBC | icbc, parfumerie, reintegro, presencial, online |
| 2610-macro-laoliviahotel-10off-12csi | Macro | SEG_S |
| 25-lacabrera-comafi-premium-may26 | Comafi | 25, reintegro, restaurantes, lacabrera, presencial, comafi, premium, platinum |
| 10-americars-icbc-jul26 | ICBC | icbc, autocars, presencial, online, reintegro 10, 6csi |
| 2610-macro-unrincondenapoli-25off | Macro | SEG_P |
| 30-havanna-icbc-dic25 | ICBC | 30, presencial, icbc, havanna, todoslosdias |
| 2605-macro-supermarket-25off | Macro | SEG_P |
| 2611-macro-ciudad-tomada-20off | Macro | SEG_GPS |
| 20-jumbo-comafi-nov26 | Comafi | jumbo, presencial, comafi, miercoles, 20%, reintegro, supermercado |
| 10-en-springwall-2608-643 | Macro | macro, 20, reintegro, online, especialhogar, springwall, 12csi, SEG_GPS |
| 30-gastronomia-yoy-oct26 | YOY | gastronomia, yoy, viernes, sabado, presencial |
| 2610-macro-bonjourcafebistro-20off | Macro | SEG_GPS |
| 2610-macro-lacumbresanjuanina-25off | Macro | SEG_P |
| 2610-macro-unrincondenapoli-30off | Macro | SEG_S |
| 2610-macro-elgauchitoautoservicio-20off | Macro | SEG_G |
| 20off-dorado-macro-oct26 | Macro | SEG_GPS, Macro, Dorado |
| 20off-6csi-champion-yoy-oct26 | YOY | champion, yoy, online, viernes, sabado, reintegro, cuotas |
| 25off-cooperativaobrera-hipotecario-nov26 | Hipotecario | Hipotecario, Cooperativa Obrera |
| 20-supermercadospetrelli-icbc-ene26 | ICBC | 20, supermercados, petrelli, presencial, icbc, jueves |
| 2610-macro-berlinaneuquen-20off | Macro | SEG_GPS |
| 2610-macro-riocuartocarnicerias-20off | Macro | SEG_G |
| 20-6csi-montagne-bbva-sep26 | BBVA | Montagne, Outdoors, Deportes, Camping, bbva, 20% |
| 2609-macro-shopterron-10off-3csi | Macro | SEG_S |
| 2611-restaurantes-comafi-unico-30off | Comafi | comafi, restaurantes, unico, reintegro, 30 |
| 2608-macro-insttiendagloriamania-20-6-csi | Macro | SEG_GPS |
| 2609-macro-paseoalcortashopping-20off-12csi | Macro | SEG_S |
| 30off-tiendanova-comafi-nov26 | Comafi | 30off, supermercado, banco comafi, comafi, tienda nova |
| 2610-macro-presencial-minimercadosuper-25off | Macro | SEG_P |
| 20-icbc-niceforo-sept26 | ICBC | 20, gp, niceforo, presencial, icbc, gastronomia |
| 2611-macro-renovacion-camaradeturi-20off-6csi | Macro | SEG_GPS |
| 20-beconnected-yoy-sept26 | YOY | 20, yoy, be, connected, presencial, online |
| 2611-macro-presencial-hotelcatedra-30off | Macro | SEG_S |
| 2605-macro-autoserviciotinti-20off | Macro | SEG_G |
| rouge-maison-sept26-unico-2609-314 | Comafi | Rouge Maison, 10, reintegro, comafi |
| 30-ver-comafi-premium-may26 | Comafi | 30, comafi, premium, presencial, online, ver |
| puppis-td-25-off-sabados-2608-136 | Hipotecario | puppis, hipotecario, 25, reintegro, sabados |
| 2610-macro-casadeesteban-20off | Macro | SEG_P |
| 20off-3csi-bbva-superjugueteriasanjose-agos26 | BBVA | super jugueteria san jose, bbva, 20%, 3csi, reintegro, cuotas, jueves |
| cooperativa-obrera-nov26 | Comafi | cooperativa obrera, comafi, 20, reintegro |
| 20-kalimnosgourmet-gralpay-icbc-agos26 | ICBC | Kalimnosgourmet, icbc, gralpay, 20%, reintegro, presencial |
| 20-6csi-desiderata-bbva-sep26 | BBVA | Desiderata, moda, denim, blazers, vestidos, bbva, 20%, 6csi |
| 2610-macro-unrincondenapoli-20off | Macro | SEG_G |
| 20off-3csi-educando-bbva-agos26 | BBVA | educando, bbva, reintegro, 20%, jugueteria, jueves, presencialonline |
| 2608-macro-pollomio-10off | Macro | SEG_GP |
| 20-mizuno-yoy-oct26 | YOY | 20, 6, mizuno, online, yoy |
| 2610-macro-elgauchito-30off | Macro | SEG_S |
| 30-checkpoint-charlie-icbc-abr26 | ICBC | 30, checkpoint, charlie, restaurante, presencial, icbc |
| 2610-macro-bisteccacarnes-25off | Macro | SEG_P |
| 10-comafi-juleriaque-mar25 | Comafi | 10, reintegro, comafi, juleriaque, carterageneral, marzo |
| 2610-riocuartosupermercado-macro-25off | Macro | SEG_P |
| 25-lacabrera-comafi-unico-may26 | Comafi | 25, reintegro, restaurantes, lacabrera, comafi, presencial, unico |
| 2610-villamariasupermercados-macro-30off | Macro | SEG_S |
| 2610-macro-elabasto4autoservicio-20off | Macro | SEG_G |
| 20off-bistrea-brunch-coffe-macro-oct26 | Macro | SEG_GPS, Macro, Bistrea Brunch Coffe |
| 2610-macro-elabastoautoservicios-25off | Macro | SEG_P |
| 2607-macro-lacanteraiguazu-20off-12csi | Macro | SEG_S |
| 20-gastronomia-icbc-mar26 | ICBC | 20, icbc, cg, presencial, gastronomia, todoslosdias |
| 2610-macro-bisteccacarnesgeneral-20off | Macro | SEG_G |
| 2610-macro-lario-25off | Macro | SEG_P |
| 2610-macro-presencial-trelew-30off | Macro | SEG_S |
| 5-lacabrera-comafi-premium-may26 | Comafi | 5, reintegro, extra, restaurantes, lacabrera, comafi, presencial, premium, platinum |
| 2610-macro-presencial-octaviano-20off | Macro | SEG_G |
| 10off-3csi-dutyfree-ushuaia-bna-abr26 | Banco Nación | dutty free, ushuaia, 10, reintegro, todos los dias, bna, banco nacion, platinum, signature, black |
| 30-gastronomia-icbc-mar26 | ICBC | 30, icbc, eb, todoslosdias, gastronomia, presencial |
| 2611-keybiscayne-macro-20off-3csi | Macro | SEG_S |
| 2610-macro-lacarlotasupermercados-30off | Macro | SEG_S |
| 2610-macro-gijonsa-30off | Macro | SEG_S |
| 2611-macro-ciudadtomada-20off | Macro | SEG_G |
| 2609-macro-presencial-primo-20off | Macro | SEG_GPS |
| 15-bbva-tiendas-cercania-oct26 | BBVA | tiendas de cercania, bbva, adquirencia, presencial, octubre |
| 2609-macro-friotekarafaela-25off | Macro | SEG_P |
| 2611-c-tomada-macro-20off | Macro | SEG_GPS |
| 10off-3csi-veterinarias-petshops-bna-mar25 | Banco Nación | veterinarias, pet shops, bna, martes, presencial, online |
| como-quieres-martes-de-moda-2608-600 | BBVA | Como Quieres, Indumentaria, BBVA, Martes, Moda |
| 30off-tiendanova-comafi-unico-nov26 | Comafi | 30off, supermercados, tiendanova, bancocomafi, comafi |
| 2610-macro-lacarlotacarnicerias-25off | Macro | SEG_P |
| 20off-3csi-apioverde-bbva-agos26 | BBVA | apio verde, bbva, 20%, reintegro, jueves, presencial, online |
| 2610-macro-superexpress-25off | Macro | SEG_P |
| 25-hipotecario-alvearsupermercados-feb26 | Hipotecario | alvear, super, supermercado, martes, 25%, alvear supermercados, hipotecario |
| 15off-12csi-fiter-bbva-jul26 | BBVA | fiter, bbva, deporte, gimnasio, presencial |

