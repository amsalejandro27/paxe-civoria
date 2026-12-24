# PAXE · Partido Abulense por España

Web oficial del **Partido Abulense por España (PAXE)** dentro del juego [Civoria](https://civoria.es/partido/p_UYa1BA7Cit88).

**Ávila, en el mapa.** Centro conservador, municipalista: vivienda, transporte y mundo rural.

## Contenido

- Manifiesto y principios
- Ideario (vivienda, transporte, mundo rural)
- Objetivos y hoja de ruta en Civoria
- Ejecutiva y afiliados con sus pueblos
- Presencia municipal (Fontiveros, Mironcillo, Ávila, Allariz)
- Actualidad del partido

Los datos de afiliados, cargos, pueblos y cifras proceden de la ficha oficial del partido en Civoria.
Para actualizarlos, edita `index.html` (las cifras del hero, las tarjetas del equipo y las de presencia
municipal) y haz push: GitHub Pages republica solo.

Partidos, personas y cifras de gestión son ficticios; los pueblos y sus calles, reales.

## Logotipo

`assets/logo.svg`: la A de Ávila (y de Abulense) formada por dos lienzos de
muralla con almenas y la puerta en arco, en verde lima sobre verde oscuro.

## Mapa y datos automáticos

La sección Mapa muestra los pueblos del partido en España y provincia a
provincia (Leaflet + OpenStreetMap/CARTO), con un color por cargo de Civoria:
alcaldía, equipo de gobierno, oposición, escaño autonómico, escaño en el
Congreso, presidencia autonómica y presidencia del Gobierno.

Las cifras, la ejecutiva, la presencia municipal y el mapa se pintan desde
`data.json`. Un workflow de GitHub Actions
(`.github/workflows/actualizar-datos.yml`) lee la ficha pública del partido
cada mañana y los domingos tras las municipales, y actualiza `data.json` si
algo ha cambiado; GitHub Pages republica la web sola. Si la ficha no se puede
leer con fiabilidad, no toca nada y la web sigue con los últimos datos buenos.

## Buzón de encuestas

En Herramientas → Buzón de encuestas, cada afiliado manda la captura de la
encuesta de su pueblo con su código personal (atado a nombre y pueblo). El
workflow `.github/workflows/encuestas.yml` valida el código contra
`codigos.json` (solo hashes, cadena de un solo uso por envío), lee la tabla
con OCR y publica en `data.json > sondeos` solo si cada fila suma ~100 y los
concejales cuadran con el pleno. Si no, comenta el fallo en el issue y no
toca datos.

Los afiliados nuevos reciben código automáticamente en el workflow de
actualización de datos: se genera, se guarda el hash y el código en claro se
manda por correo a escipion@muse.ai. Para eso hacen falta los secretos
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS` en el repo; sin ellos
no se genera ningún código (para no perderlo) y el log avisa.
`scripts/generar_codigos.py --solo-nuevos` hace lo mismo a mano.

## Buzón de resultados electorales

Civoria no publica los resultados autonómicos en su web (se pidió API
oficial, sin respuesta de momento), así que entran por el buzón: en
Herramientas → Buzón, tipo «Resultado autonómico», el afiliado elige el
fichero HTML guardado de la pantalla de resultados y la web lo lee en su
navegador, comprueba que los escaños sumen el total de la cámara y lo
incrusta en el issue. El workflow `.github/workflows/resultados.yml`
valida el código de un solo uso, revalida el reparto con
`scripts/procesar_resultados.py` y publica en `data.json` como
`autonomicas_<slug>_<AAAAMMDD>`; Elecciones pinta siempre el último.
Ejemplo de formato en `pruebas/resultados-autonomicas-ejemplo.htm`.

Pendiente: los bots de Telegram y Discord solo aceptan encuestas; para
resultados haría falta aceptar el documento HTML y disparar el mismo
procesador con `--verificado`. De momento, resultados solo por la web.
