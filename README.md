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
