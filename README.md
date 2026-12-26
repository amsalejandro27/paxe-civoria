# PAXE · Partido Abulense por España

Web oficial del **Partido Abulense por España (PAXE)** dentro del juego
[Civoria](https://civoria.es/partido/p_UYa1BA7Cit88):
<https://amsalejandro27.github.io/paxe-civoria/>

**Ávila, en el mapa.** Centro conservador, municipalista: vivienda,
transporte y mundo rural. Fundado el 14-12-2026 por amsalejandro27.

> Partidos, personas y cifras son del juego; los pueblos y las
> instituciones que se nombran son reales. Nada de lo publicado aquí es
> información política o administrativa real.

## Estado a 26-12-2026

- **13 afiliados, 7 alcaldías, 6 en oposición, 0 parlamentos.**
- **9.º en el ranking de Castilla y León (75 puntos)** y 85.º nacional
  según la ficha oficial.
- Autonómicas del 23-12-2026: 0,3 % del total, sin representación
  (reparto completo de las Cortes de Castilla y León en Elecciones).
- El PAXE forma parte de **ART, Alianza de Regiones y Territorios**:
  coalición de 10 fuerzas regionalistas («Diferentes pueblos, una voz
  en común»). Coalición, no partido: el PAXE entra entero, con su nombre,
  sus siglas y voz propia.

## Páginas

- `index.html` — portada: manifiesto, ideario, equipo, presencia
  municipal, mapa de pueblos, ranking de Castilla y León y actualidad.
- `pueblos.html` — los pueblos del partido, con foto real de cada uno.
- `herramientas.html` — sondeo y pactómetro, simulador, calculadora de
  escaños, calendario electoral, comparador, mapa ideológico, «tu pueblo»
  y buzón de encuestas/resultados.
- `elecciones.html` — cuenta atrás, escrutinios municipales, autonómicos
  y generales, hemiciclo y reparto completo.
- `votaciones.html` — votaciones internas de afiliados (ver abajo).
- `art.html` — ART, Alianza de Regiones y Territorios: las diez fuerzas,
  cifras de la alianza (foto del 25-12-2026), el papel del PAXE
  (coalición, no partido; entra entero con voz propia), sus cinco
  ideales y la consulta a la militancia preparada.
- `candidatura.html` — candidatura a las Cortes de Castilla y León.
- `redes.html` — publicaciones de Civly e Instagram, desde `redes.json`.
- `tablon.html` — **La Almena**, el periódico: noticias de los pueblos.
- `api.html` + `api/*.json` — API pública de los datos de la web.
- `legal.html` — aviso legal, privacidad, cookies, créditos y licencia.

Sin modo oscuro, por decisión expresa. Traducción completa a gallego,
catalán, valenciano y euskera (selector abajo a la derecha; textos en
`assets/i18n-datos.js` y diccionarios por página).

## Datos automáticos

Todo se pinta desde `data.json`. El workflow
`.github/workflows/actualizar-datos.yml` lee cada media hora la ficha
pública del partido y actualiza cifras, ejecutiva, presencia municipal,
mapa y vecinos de ranking si algo ha cambiado; GitHub Pages republica
solo. Red de seguridad: si los afiliados leídos no coinciden exactamente
con la ficha, no toca nada y la web sigue con los últimos datos buenos.
Conserva fuerzas, sondeos, historial y los bloques de resultados
(`autonomicas_*`, `generales_*`, `municipales_*`).

### Ranking dinámico de Castilla y León

La tabla «El PAXE en el ranking de Castilla y León» de la portada se
refresca en ese mismo ciclo de media hora desde el ranking público
`https://civoria.es/partidos?por=comunidad&c=castilla-y-leon` (puesto,
siglas, nombre y puntos de los vecinos ±3) y la ficha de cada vecino
para sus totales nacionales. Si Civoria no responde o el PAXE no aparece
en el parseo, conserva la foto anterior: nunca inventa un vecino. Ojo:
el refresco es cada media hora, pero el ranking de Civoria es semanal,
así que los puntos pueden no moverse entre refrescos.

### Calendario electoral

Corregido el 26-12-2026, en `assets/comun.js`:

- **Municipales:** domingos a las 21:00, semanales.
- **Autonómicas:** cada 2 miércoles a las 21:00 (últimas el 23-12-2026;
  siguientes el 06-01-2027).
- **Generales:** cada 4 jueves a las 21:00 (próximas el 31-12-2026).

La cuenta atrás ordena las citas por proximidad: la más próxima va
alargada en una fila sola y las otras dos debajo.

### Mapa y mapa ideológico

Mapa de pueblos con D3/topojson y cartografía del IGN (CC BY 4.0),
municipios coloreados por cargo, comunidades clicables y comarcas
(oficiales donde la administración las define; agrarias en el resto).
Sin precarga de cartografía, por decisión expresa: la mejora que
ralentiza la web no vale.

En Herramientas → Mapa hay un **mapa ideológico** (ejes economía
izquierda-derecha y sociedad conservador-progresista) con 24 partidos,
tamaño según voto autonómico y el PAXE destacado en centro conservador.
Las posiciones son **estimación propia**, etiquetada como tal; nunca se
presentan como encuesta ni dato oficial.

## Buzón de encuestas y resultados

En Herramientas → Buzón, cada afiliado manda con su **código personal**
(atado a nombre y pueblo) la captura de la encuesta de su pueblo o el
fichero HTML de resultados electorales. Los códigos nunca viajan ni se
guardan en claro: en `codigos.json` solo hay resúmenes (hashes) de una
cadena de un solo uso por envío. Los workflows `encuestas.yml` y
`resultados.yml` validan el código, leen la tabla con OCR (varias
capturas se unen por siglas) o revalidan el reparto de escaños, y
publican en `data.json` solo si todo cuadra; si no, comentan el fallo
en la incidencia y no tocan datos.

Vías alternativas, con la misma verificación de afiliado:

- **Telegram** (`bot/`): bot @paxeencuestasbot, montado y probado.
  Verificación una vez con aprobación del secretario general.
- **Discord** (`bot-discord/`): preparado, con aprobación centralizada
  en Telegram. **Dormido** hasta crear la aplicación «Buzón PAXE» en
  Discord y desplegar el Worker.
- Los bots solo aceptan encuestas; los resultados entran por la web.

## Votaciones de afiliados

`votaciones.html`: votaciones internas anónimas pero validadas. Cada
afiliado vota con su código del buzón; el sistema comprueba que es
afiliado y que no ha votado ya en esa votación, y guarda el voto
**separado de la identidad**: marca de participación con resumen (hash),
sin nombre, y papeleta con identificador aleatorio, sin unirlas. Un voto
por afiliado y votación; opciones múltiples (`max_opciones`), apertura
y cierre, y resultados en directo o al cerrar, según se configure en
`votaciones.json`. Crear una votación es añadir un bloque a ese fichero,
sin tocar código.

La urna es un Cloudflare Worker (`votaciones/worker.js`, KV, sin
secretos) separado del bot de Telegram, porque GitHub Pages es estático
y el flujo del buzón publicaría identidad y voto juntos en una
incidencia pública. Guía de despliegue en `votaciones/README.md`.

**Estado: modo de prueba etiquetado.** Hay una votación de ejemplo
marcada «Prueba» y la consulta a la militancia sobre la participación
en ART preparada como `pendiente` en `votaciones.json` (seguir, seguir
con condiciones o salir): se activará al desplegar la urna, fijando
entonces apertura y cierre y quitando `pendiente`. Aún no se ha votado
y no hay resultados. Hasta desplegar la urna, la página
valida el código en el navegador y guarda el voto solo en ese navegador,
sin contar en ningún recuento.

Límites honestos: el operador del Worker podría correlacionar horas de
pase y voto (la espera aleatoria y enseñar solo totales lo dificultan;
no es anonimato criptográfico frente al operador); un código filtrado
permite votar por ese afiliado hasta regenerarlo.

## Despliegues pendientes

1. **Urna de votaciones** (~10 min, sin secretos): crear el Worker
   `paxe-votaciones` en Cloudflare pegando `votaciones/worker.js`,
   crear un namespace KV, enlazarlo con la variable `VOTACIONES` y
   pegar la URL del Worker en el campo `api` de `votaciones.json`. Al
   publicarse desaparece el aviso de prueba.
2. **Bot de Discord**: crear la aplicación «Buzón PAXE», desplegar
   `bot-discord/` y registrar comandos; y redesplegar los Workers de
   Telegram/Discord si se quieren resultados por esa vía.
3. Códigos de afiliado: se reparten en privado, uno a cada afiliado.
   En este repositorio **no hay ningún código en claro**, solo hashes.

## ¿Quieres esta web para tu partido?

Guía exhaustiva paso a paso en [`GUIA.md`](GUIA.md): fork y GitHub
Pages, cambiar nombre/siglas/logo/datos, ficha de Civoria y
actualizador, `data.json`, pueblos y fotos con créditos, buzón y
códigos de afiliado (solo hashes, nunca en claro), bots de Telegram y
Discord, votaciones con Worker y KV, i18n, mapa, licencia con
atribución obligatoria, checklist de publicación y errores típicos.

## Licencia y créditos

© 2026 **Alejandro Muñoz Serrano (amsalejandro27)** — autor de esta web.
Repositorio original: https://github.com/amsalejandro27/paxe-civoria

Licencia dual, siempre con atribución obligatoria (ver `LICENSE`):

- **Código** (HTML, CSS, JavaScript, Python, bots y workflows):
  licencia **MIT**.
- **Contenido editorial propio** (textos de la web): **Creative Commons
  Atribución 4.0 Internacional (CC BY 4.0)**.

Si reutilizas este material, mantén el aviso de copyright y da crédito
visible, por ejemplo: «Basado en la web del PAXE de Alejandro Muñoz
Serrano (amsalejandro27): https://github.com/amsalejandro27/paxe-civoria
— código MIT, contenido CC BY 4.0», indicando si has hecho cambios.

**No quedan libres** el nombre Partido Abulense por España, las siglas
PAXE, el logotipo ni la identidad visual, ni los datos del partido
(afiliados, cargos, cifras, encuestas y resultados): nadie puede usarlos
para suplantar al PAXE ni hacerse pasar por su web oficial. Si adaptas
el código para otro partido, cambia nombre, siglas, logotipo y datos por
los tuyos. Las fotos de Wikimedia Commons, la cartografía del IGN y las
tipografías Fraunces y Archivo conservan sus licencias propias, citadas
en `legal.html`.
