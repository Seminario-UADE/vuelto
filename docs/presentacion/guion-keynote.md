# Guion del pitch — versión keynote (UADE Startup 2026)

Texto para decir, slide por slide, con [`vuelto-keynote.html`](vuelto-keynote.html). Sigue la
guía de la cátedra: comercial (fuera de los 8 min) → 8:00 de pitch (las 7 intervenciones de la guía, con UX/UI contada dentro de la demo) → 3:00 de
preguntas. El mismo texto está en las notas de cada slide: se ve con `N` (abajo, para ensayar) o
en la vista de presentador (`P`, en la notebook).

**Es la versión que vamos a usar.** Su PDF es `entrega/Startup_Pitch.pdf` (ver
[`entrega/LEEME.md`](entrega/LEEME.md)); la versión de 9 slides queda como respaldo.

> **Regla del guion:** no hay que decirlo de memoria palabra por palabra; sí hay que respetar
> los números y los tiempos. Ningún número se agrega de memoria: todos salen de los docs del
> repo. Lo que falta se dice en voz alta.

**Cómo leerlo:** `→` es apretar la flecha (o el clicker). *(Pausa)* es un silencio de un
segundo. Lo que está entre corchetes es una indicación, no se dice.

## Tiempos

| Parte | Quién | Slides | Dura | Al terminar, el cronómetro marca |
|---|---|---|---|---|
| Comercial | — (da play Joaquín) | 1 | 0:40 | (no cuenta) |
| 1 · Storytelling | Joaquín | 2–5 | 0:50 | 0:50 |
| 2 · Producto y valor | Joaquín | 6–8 | 1:00 | 1:50 |
| 3 · Experiencia y demo del MVP | Jesús | 9–14 | 2:40 | 4:30 |
| 4 · Arquitectura | Agustín | 15–16 | 1:20 | 5:50 |
| 5 · Inteligencia artificial | Santiago | 17–18 | 1:10 | 7:00 |
| 6 · Cierre bilingüe | Santiago | 19–20 | 1:00 | 8:00 |

Con `T` el cronómetro arranca: la cuenta de cada parte se pone ámbar en los últimos 10 s y roja
si nos pasamos. Medido a un ritmo normal (unas 145 palabras por minuto), todas las partes
entran con margen para las pausas, salvo la 5 (IA), que queda justa en 1:10. Si vamos atrasados, se
recorta de las partes 2, 4 y 5 (las frases marcadas *[recortable]*). **La demo y el cierre en inglés no se recortan**: los pide la guía.

---

## Antes del pitch · Comercial (slide 1)

[Joaquín aprieta `Espacio` y espera a que termine. No se habla encima del video.]

> Pasa el comercial de 37 s (`entrega/Startup_Comercial.mp4`).

---

## 1 · Storytelling — Joaquín (0:50)

**Slide 2 · Portada** (0:05) → [al terminar el video]

Buenas noches. Somos Vuelto.

**Slide 3 · La compra** (0:15) →

Un martes cualquiera, en una dietética. Pagás $40.000 con la tarjeta de siempre.
Reintegro: cero. *(Pausa)*

**Slide 4 · Lo que perdiste** (0:15) →

Ese mismo martes, con otra tarjeta, te devolvían $8.000. Había un 20% de reintegro. Y nadie te
avisó.

**Slide 5 · 98%** (0:15) →

Y no es mala suerte. Encuestamos a 51 personas: a 50 les pasó. El 98% se enteró de una promo
mejor **después** de pagar.

## 2 · Producto y valor — Joaquín (1:00)

**Slide 6 · El problema real** (0:20) →

El problema no es que falten promos: hay de sobra, y cambian todos los días según el banco, la
billetera y la tarjeta. Lo que falta es la decisión, en el momento de pagar. Y hay algo que
nadie te muestra: el tope de reintegro, que se comparte entre promos y se agota.

**Slide 7 · Qué hace Vuelto** (0:20) →

Vuelto hace dos cosas. Te dice con qué medio pagar esa compra, cruzando las tarjetas y
billeteras que tenés. Y te dice cuánto tope te queda, como un estimado y con su base.
*[recortable:]* Todo sin conectar el banco.

**Slide 8 · Lista vs respuesta** (0:20) →

¿Por qué nos elegirían? Las apps de promos te dan una lista y te dejan el trabajo a vos.
Vuelto te da una respuesta: pagá con esta tarjeta, te vuelven $8.000.
Jesús les muestra cómo se usa.

## 3 · Experiencia y demo del MVP — Jesús (2:40)

La parte de UX/UI de la guía («decisiones de interfaz, usabilidad y recorrido clave») va **dentro
de la demo**: cada decisión se dice sobre la pantalla que la muestra, marcada abajo como
**Decisión de UX**. Así no explicamos algo y después lo repetimos. Las cuatro decisiones: una
pregunta, una respuesta; nunca contamos lo que no pagaste; el tope siempre como estimado con su
base; en grupo, cada uno ve solo el nombre y el medio del otro.

La demo no es un video: son capturas reales de la app (web, contra la base alojada, 29/11/2026)
que se pasan con `→`. Cada `→` muestra primero **el toque** (un círculo sobre el botón, que
también late mientras esperamos) y después la pantalla que sigue. Vamos al ritmo de lo que se
dice, sin apurarnos. Son tres momentos, cada uno con una slide de portada.

**Slide 9 · Portada «01 · Simular la compra»** (0:10) →

Gracias, Joaquín. Les muestro la app real, con las promociones que nuestra ingesta baja todos los
días, y de paso las decisiones de interfaz que tomamos. Son tres momentos: simular la compra,
guardarla y pagar entre varios. Primero: estoy por pagar.

**Slide 10 · Simular la compra**, 6 pasos (0:55)

1. Estoy en el inicio. Arriba, lo que me devolvieron este mes; abajo, el tope que me queda. Este
   mes ya usé casi todo el tope de una promo de Macro. Toco «Con qué pago»: es la acción
   principal, la primera y la más grande. →
2. Busco el comercio… →
3. …estoy en Osaka. →
4. Pongo lo que voy a pagar: $40.000. →
5. Y Vuelto me da una sola respuesta: pagá con Macro, al 20%; te vuelven unos $8.000.
   **Decisión de UX:** una pregunta, una respuesta. Arriba y grande lo que conviene; las otras
   opciones quedan abajo, para quien las quiera ver. →
6. ¿Por qué no el 30%, que es más? Porque a esa promo le quedan unos $3.000 de tope: ya la usé
   este mes. Ninguna lista de promos te dice esto. Y se calcula en el celular, sin red. →

**Slide 11 · Portada «02 · Guardar la compra»** (0:05) →

Segundo momento: ya pagué, y la guardo.

**Slide 12 · Guardar la compra**, 5 pasos (0:45)

1. Toqué «voy a pagar con Macro». La compra queda pendiente: no cuenta para el tope hasta que la
   confirme. **Decisión de UX:** nunca contamos lo que no pagaste. Puedo escanear el ticket o
   cargarla. →
2. Reviso lo que se guarda: comercio, monto, fecha y medio. Si escaneo el ticket, estos datos los
   llena la lectura, y la foto no se guarda. Guardo. →
3. Guardada: me van a devolver unos $8.000, y en Macro me quedan unos $12.000 de tope. →
4. Y el inicio ya cambió: me devolvieron unos $35.000 este mes, y del tope me quedan unos $15.000.
   **Decisión de UX:** el tope siempre como estimado, con «≈» y según cuántas compras. Preferimos
   un estimado honesto a una sorpresa a fin de mes. →
5. Y cada tope muestra en qué compras se basa: este, según una compra de noviembre. →

**Slide 13 · Portada «03 · Pagar entre varios»** (0:05) →

Último momento: pagamos entre varios.

**Slide 14 · Pagar entre varios**, 4 pasos (0:35)

1. Vuelto también decide en grupo. Lucía es mi contacto. **Decisión de UX:** solo ve mi nombre y
   qué medio me conviene, nunca mis compras. →
2. A alguien nuevo lo invito con un QR o un link. →
3. Armamos la compra: $40.000, entre los dos. →
4. Y Vuelto mira los topes de los dos y dice quién conviene que pague: yo, con unos $8.000 de
   reintegro, y cada uno pone su parte. Le paso a Agustín, que les cuenta cómo funciona por dentro. →

> **Sobre las capturas.** Las de las partes 1 y 2 son del 29/11 con la cuenta de prueba: una
> compra previa en Osaka ($90.000 con Macro) deja casi sin tope al 30%. Las del grupo son del
> 17/11, con dos cuentas vinculadas y la función del grupo corriendo en local. `recomendar-grupo`
> está desplegada en la base alojada desde el 29/11: en el celular funciona. En la versión web
> falla hasta que se vuelva a desplegar con el arreglo de CORS (#190). Para mostrar el grupo en
> vivo hace falta una cuenta con un contacto vinculado (o agregar a alguien «sin cuenta en Vuelto»).

## 4 · Arquitectura — Agustín (1:20)

**Slide 15 · Arquitectura**, paso 1 (0:20) →

Gracias, Jesús. Por dentro, Vuelto tiene un camino crítico sin ningún modelo de lenguaje. Todos
los días, una ingesta en GitHub Actions lee las promociones que MODO publica en su web y las sube
a Supabase, una base Postgres con seguridad por fila. Nadie las carga a mano.

→ paso 2 (0:15)

La app, hecha en Expo, sincroniza esas promos y corre el motor de reglas en el celular. Por eso
responde sin red, y siempre igual para los mismos datos.

→ paso 3 (0:10)

La foto del ticket va a una Edge Function que la lee con Groq. Lee, no decide.

→ paso 4 (0:10)

Y el gasto en grupo es otra Edge Function, con el mismo motor.

**Slide 16 · Tres decisiones** (0:25) →

Detrás hay tres decisiones. El motor está escrito en TypeScript puro, sin dependencias, y
probado con tests. La recomendación y los topes se calculan en el momento, a partir del estado de
la app: no se guardan, así que nunca quedan desactualizados. *[recortable:]* Y la seguridad está
desde la tabla: cada tabla nace con sus reglas de acceso, y las claves de los servicios nunca
viajan al celular.

## 5 · Inteligencia artificial — Santiago (1:10)

**Slide 17 · IA en el producto** (0:40) →

Gracias, Agustín. La inteligencia artificial tiene un lugar acotado en el producto: leer el
ticket. Usamos Groq, con el modelo qwen3.8-27b, y la respuesta está atada a un esquema: monto,
fecha, comercio y medio de pago. Lo que el ticket no dice vuelve vacío, nunca inventado.
Lo medimos con cinco tickets reales: acertó monto, fecha y comercio en los cinco. Es una muestra
chica, y lo decimos así. También encontramos límites: *[recortable:]* al principio leía la
razón social en vez del nombre del local, y una vez dejó ver el nombre de un mozo; ajustamos la
instrucción. El
usuario siempre confirma, y la IA nunca decide con qué pagar.

**Slide 18 · IA para desarrollar** (0:30) →

Para desarrollar usamos Claude Code con spec-kit. Pero la calidad no se la creemos a la IA: hay
1804 tests y 7 chequeos automáticos antes de cada cambio, y cada pull request lo revisa una
persona. Registramos 78 sesiones de trabajo con IA, con sus errores. El alcance y la
arquitectura los decide el equipo, por escrito.

## 6 · Cierre bilingüe — Santiago (1:00)

**Slide 19 · Cierre en español** (0:30) →

Hoy Vuelto es un MVP que funciona. Validamos el problema: el 98% lo vivió. La app baja más de
3000 promociones reales todos los días, sin que nadie las cargue. Aprendimos que el tope es lo
que nadie ve, y que un estimado con su base vale más que una cifra exacta falsa. Lo que sigue:
probarlo con más usuarios, leer la letra chica con IA y sumar bancos y billeteras.
Pero esto recién empieza…

**Slide 20 · Closing in English** (0:30) → [más despacio que en español]

Every purchase has a right way to pay. Vuelto finds it first — before you pay.
Today, we have a working MVP for shoppers in Argentina. Tomorrow, we want every bank, every
wallet and every refund cap in one simple decision.
Pay smart. Get it back. Thank you!

[Silencio, mirar al jurado y esperar la primera pregunta.]

---

## Preguntas del jurado (3:00)

La guía dice que todos tienen que poder responder sobre todo el MVP, no solo su parte. Igual,
para no pisarnos, cada área tiene quien arranca:

| Área | Arranca | Si no sabe, sigue |
|---|---|---|
| Negocio (problema, mercado, propuesta de valor) | Joaquín | Santiago |
| Producto (experiencia, validación, funcionalidades) | Jesús | Joaquín |
| Desarrollo (frontend, backend, base, integración) | Agustín | Jesús |
| Evolución (seguridad, escalabilidad, IA, próximos pasos) | Santiago | Agustín |

Respuestas cortas: una frase, el dato y listo. Si no sabemos algo, se dice.

**Negocio**
- *¿Quién paga por esto?* `[PENDIENTE: definir el modelo de negocio que vamos a decir]`.
- *¿En qué se diferencia de las apps de los bancos?* Cada banco muestra sus promos. Vuelto cruza
  todos tus medios y además lleva el tope que compartís entre promos.

**Producto**
- *¿Hay que crear una cuenta?* No para probar: se pide al guardar.
- *¿Qué tan preciso es el tope?* Es un estimado, y se muestra así: depende de las compras que
  registrás.
- *¿Cómo lo validaron?* Encuesta de 51 respuestas y 5 tickets reales medidos. Falta probarlo con
  más usuarios.

**Desarrollo**
- *¿Por qué el motor en el celular?* Responde sin red y siempre igual para los mismos datos.
- *¿De dónde salen las promos?* De la web de MODO, todos los días, sin carga manual ni
  revisión humana: si falta un dato obligatorio, la promo no se publica. Estamos pasando a leer
  solo las páginas de cada promo que MODO publica para los buscadores, respetando su `robots.txt`
  y con un bot que se identifica, en lugar del servicio interno de su web.
- *¿Pueden usar los datos de MODO?* Hicimos una auditoría legal de la ingesta. Pedimos una página
  por vez, con pausa, y no leemos datos personales. Los términos de MODO prohíben recorrer el
  sitio con herramientas automáticas, así que esto reduce el riesgo pero no lo elimina: lo que lo
  cierra es un permiso escrito de MODO, y es un próximo paso.
- *¿Por qué no le preguntan a un modelo con qué pagar?* Rompe el determinismo y los tests: la
  misma compra tiene que dar siempre la misma respuesta.

**Evolución**
- *¿Y los datos personales?* La foto del ticket no se guarda: se manda a Groq, que no la retiene,
  y se descarta. Cada tabla tiene sus reglas de acceso; las claves no están en el celular.
- *¿Escala?* La ingesta y el motor no dependen de cuántos usuarios haya; sumar cada fuente nueva es
  el trabajo grande, porque cada una publica las promos a su manera.
- *¿Qué falta?* Leer la letra chica con IA, medir la lectura con más tickets y el chequeo de
  salud de la ingesta.

## Antes de entrar

- [ ] Comercial (≤ 40 s) cargado en la slide 1.
- [ ] Ensayar la experiencia y la demo (slides 9 a 14) con el clicker: un `→` por toque, sin apurar.
- [ ] Probar el audio del comercial en el proyector.
- [ ] Notebook con dos pantallas: el deck en el proyector (`F`) y la vista de presentador (`P`)
      en la notebook. Probarlo una vez antes: las dos ventanas tienen que moverse juntas.
- [ ] La app abierta en un celular: la guía pide tener el MVP disponible para que el jurado lo
      verifique.
- [ ] Última ingesta en verde (pestaña Actions del repo).
- [ ] Ensayo completo con `T`, pases incluidos, hasta que dé 8:00.
