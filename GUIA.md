# Guía: copia esta web para tu partido de Civoria

Guía exhaustiva para reutilizar la web del **PAXE · Partido Abulense por
España** como web de otro partido de [Civoria](https://civoria.es).
Está pensada para que puedas hacerlo todo tú, sin saber programar mucho:
fork, cambiar identidad y datos, encender la actualización automática y,
si quieres, el buzón de encuestas, los bots y las votaciones internas.

> **Antes de nada, la licencia.** El código es **MIT** y el contenido
> editorial propio es **CC BY 4.0**, en ambos casos con **atribución
> obligatoria a Alejandro Muñoz Serrano (amsalejandro27)** y enlace al
> repositorio original. El nombre «Partido Abulense por España», las
> siglas PAXE, el logotipo, la identidad visual y los datos del partido
> **no quedan libres**: no puedes suplantar al PAXE ni hacerte pasar por
> su web oficial. Cambia nombre, siglas, logo y datos por los tuyos.
> Detalle completo en [`LICENSE`](LICENSE) y en el apartado 13 de esta
> guía.

---

## Índice

1. [Qué te llevas y qué necesitas](#1-qué-te-llevas-y-qué-necesitas)
2. [Fork y GitHub Pages](#2-fork-y-github-pages)
3. [Cambiar la identidad: nombre, siglas, logo y colores](#3-cambiar-la-identidad-nombre-siglas-logo-y-colores)
4. [Tu ficha de Civoria y el actualizador automático](#4-tu-ficha-de-civoria-y-el-actualizador-automático)
5. [`data.json`: los datos que pintan la web](#5-datajson-los-datos-que-pintan-la-web)
6. [Pueblos, fotos y créditos](#6-pueblos-fotos-y-créditos)
7. [Buzón de encuestas y códigos de afiliado](#7-buzón-de-encuestas-y-códigos-de-afiliado)
8. [Bots de Telegram y Discord](#8-bots-de-telegram-y-discord)
9. [Votaciones internas (Worker + KV)](#9-votaciones-internas-worker--kv)
10. [Idiomas (i18n)](#10-idiomas-i18n)
11. [Mapa y mapa ideológico](#11-mapa-y-mapa-ideológico)
12. [Redes, periódico y API](#12-redes-periódico-y-api)
13. [Licencia y atribución obligatoria](#13-licencia-y-atribución-obligatoria)
14. [Checklist de publicación](#14-checklist-de-publicación)
15. [Errores típicos](#15-errores-típicos)

---

## 1. Qué te llevas y qué necesitas

### Qué incluye la web

- **Portada** (`index.html`): manifiesto, ideario, equipo, presencia
  municipal, mapa de pueblos, ranking de tu comunidad autónoma y
  actualidad.
- **Pueblos** (`pueblos.html`): los pueblos del partido, con foto real.
- **Herramientas** (`herramientas.html`): sondeo y pactómetro, simulador,
  calculadora de escaños, calendario electoral, comparador, mapa
  ideológico, «tu pueblo» y buzón de encuestas/resultados.
- **Elecciones** (`elecciones.html`): cuenta atrás ordenada por
  proximidad, escrutinios municipales/autonómicos/generales y hemiciclo.
- **Votaciones** (`votaciones.html`): votaciones internas de afiliados,
  anónimas pero validadas con código.
- **Candidatura** (`candidatura.html`), **Redes** (`redes.html`),
  **La Almena** (`tablon.html`, el periódico), **API** (`api.html` +
  `api/*.json`) y **Legal** (`legal.html`).
- **Actualización automática** cada media hora desde tu ficha pública de
  Civoria (GitHub Actions).
- **Buzón** para que cada afiliado mande la encuesta de su pueblo o un
  fichero de resultados, validado con código personal, con OCR.
- **Bots** de Telegram y Discord para el buzón (opcionales).
- **Traducción** completa a gallego, catalán, valenciano y euskera.

Todo es HTML/CSS/JS estático: no hay servidor que mantener para la web
en sí. Solo los bots y la urna de votaciones usan Cloudflare Workers
(gratis en el plan básico).

### Qué necesitas

- Una cuenta de **GitHub** (gratis).
- Tu partido creado en **Civoria** y la URL de su ficha pública
  (algo como `https://civoria.es/partido/p_XXXXXXXXXXXX`).
- Opcional: cuenta de **Cloudflare** (gratis) para bots y votaciones.
- Opcional: **Python 3** en tu ordenador para generar códigos y probar
  el actualizador en local. Si no lo tienes, puedes editar los JSON a
  mano desde la web de GitHub.

### La regla de oro de los datos

La web **nunca inventa datos**: si Civoria no responde o algo no cuadra,
se queda con los últimos datos buenos. No inventes encuestas, concejales
ni resultados oficiales; lo que sea estimación propia, etiquétalo como
tal (el mapa ideológico ya lo hace). Y antes de publicar cifras,
revisa los últimos datos de tu ficha.

---

## 2. Fork y GitHub Pages

1. Entra en el repositorio original:
   <https://github.com/amsalejandro27/paxe-civoria>
2. Pulsa **Fork** (arriba a la derecha) y crea la copia en tu cuenta.
   Puedes renombrarlo, por ejemplo `mi-partido-civoria`.
3. En tu fork, ve a **Settings → Pages**:
   - *Source*: **Deploy from a branch**.
   - *Branch*: `main`, carpeta `/ (root)`. Guarda.
4. En unos minutos tu web estará en
   `https://TU-USUARIO.github.io/TU-REPO/`.
5. En **Settings → Actions → General**, comprueba que los workflows
   pueden ejecutarse y que *Workflow permissions* está en
   **Read and write permissions** (el actualizador necesita commitear
   `data.json`).
6. Los workflows programados (cron) **no se ejecutan en forks hasta que
   los activas**: ve a la pestaña **Actions** y pulsa
   *I understand my workflows, go ahead and enable them* si aparece.

> **Caché de GitHub Pages:** a veces Pages tarda en servir la versión
> nueva o el navegador cachea. Antes de dar algo por roto, recarga con
> un parámetro de versión: `https://TU-USUARIO.github.io/TU-REPO/?v=2`.

### Trabajar en local (opcional pero recomendable)

```bash
git clone https://github.com/TU-USUARIO/TU-REPO.git
cd TU-REPO
python3 -m http.server 8000
# abre http://localhost:8000
```

Sirve la carpeta con un servidor local: abrir los HTML con `file://`
rompe las lecturas de `data.json` y demás JSON.

---

## 3. Cambiar la identidad: nombre, siglas, logo y colores

Haz una búsqueda global en el repo y sustituye, con calma:

| Busca | Sustituye por |
|---|---|
| `Partido Abulense por España` | el nombre de tu partido |
| `PAXE` | tus siglas |
| `Ávila, en el mapa` | tu lema |
| `amsalejandro27` | tu usuario (ojo: deja el crédito de licencia, ver §13) |
| `p_UYa1BA7Cit88` | el identificador de tu ficha de Civoria |
| `amsalejandro27.github.io/paxe-civoria` | tu URL de Pages |
| `@paxe_es` y enlaces a Instagram/Civly | tus cuentas |

Ficheros donde suele aparecer la identidad: todos los `*.html`,
`assets/comun.js`, `assets/i18n.js`, `assets/i18n-datos.js`,
`scripts/actualizar_datos.py`, `data.json`, `redes.json`,
`votaciones.json` y los `README.md` de `bot/`, `bot-discord/` y
`votaciones/`.

### Logotipo e imágenes de marca

Sustituye por los tuyos (mismo nombre de fichero para no tocar código):

- `assets/logo.webp`, `assets/logo.svg`
- `assets/logo-simbolo.png`, `assets/logo-simbolo-oscuro.png`,
  `assets/logo-letras.png`
- `assets/favicon.png`, `assets/avatar.png`
- `assets/cartel-paxe.jpg` y las fotos de portada
  (`assets/avila-muralla.webp`, `assets/muralla-real.jpg`, etc.)

**No reutilices el logotipo del PAXE**: queda fuera de la licencia.

### Colores y tipografías

La identidad visual vive en `assets/comun.css` (variables CSS al
principio: verde oscuro, lima, crema, dorado) y en los estilos de cada
página. Cambia las variables y revisa página a página: hay colores
también en gráficos (mapa, hemiciclo, barras de ranking). Las
tipografías son Fraunces (titulares) y Archivo (texto), autoalojadas en
`assets/fuentes/` (woff2 variables, `@font-face` en `assets/fuentes.css`,
sin peticiones a Google), con licencia SIL Open Font License
(`assets/fuentes/OFL-*.txt`): puedes quedártelas o cambiarlas.

### Textos que debes reescribir sí o sí

- Manifiesto e ideario de la portada.
- Página de candidatura (es específica de Castilla y León).
- La Almena (`tablon.html`): nombre del periódico, entradilla y
  artículos. **Borra los artículos del PAXE** y empieza los tuyos.
- `legal.html`: aviso legal, privacidad, cookies y créditos según tu
  código real (si cambias las fuentes autoalojadas, bots o votaciones, dilo).
- `redes.json`: vacíalo o pon tus publicaciones (ver §12).

---

## 4. Tu ficha de Civoria y el actualizador automático

La web se actualiza sola cada media hora desde la ficha pública de tu
partido. No necesitas API de Civoria (no hay API pública de datos; se
lee el HTML público de la ficha).

### Qué cambiar

En `scripts/actualizar_datos.py`, al principio:

```python
PARTIDO_URL = "https://civoria.es/partido/p_UYa1BA7Cit88"   # ← tu ficha
RANKING_CYL_URL = "https://civoria.es/partidos?por=comunidad&c=castilla-y-leon"
CARGOS_MANUALES = {"Jorgeitor": "Tesorero"}                  # ← tus cargos manuales
```

- `PARTIDO_URL`: la ficha de **tu** partido.
- `RANKING_CYL_URL`: el ranking de **tu** comunidad autónoma. Cambia el
  parámetro `c=` por el slug de tu comunidad (mira la URL al navegar el
  ranking público de Civoria). Si tu partido no compite por una sola
  comunidad, adapta o desactiva el bloque de vecinos de ranking.
- `CARGOS_MANUALES`: cargos que Civoria no publica en la ficha pero
  quieres mostrar (por ejemplo, tesorero). Nombre exacto → cargo.
- También hay referencias al nombre, siglas y URL de la web al final
  del script (bloque que genera `api/partido.json`): cámbialas.
- El `User-Agent` del script identifica la web: pon el tuyo.

### Cómo funciona

- El workflow `.github/workflows/actualizar-datos.yml` corre cada
  media hora (`cron: "*/30 * * * *"`), ejecuta el script y commitea
  `data.json` y `api/*.json` solo si algo ha cambiado. Pages republica
  solo.
- **Red de seguridad:** si los afiliados leídos no coinciden exactamente
  con la ficha, no toca nada y la web sigue con los últimos datos
  buenos. Nunca inventa un vecino de ranking: si tu partido no aparece
  en el parseo, conserva la foto anterior.
- Conserva lo que no viene de la ficha: fuerzas, sondeos, historial de
  encuestas y bloques de resultados (`autonomicas_*`, `generales_*`,
  `municipales_*`).
- El ranking de Civoria es **semanal** aunque el refresco sea cada
  media hora: los puntos pueden no moverse entre refrescos. Es normal.
- El workflow puede avisar por correo cuando entra un afiliado nuevo
  (secretos SMTP en *Settings → Secrets and variables → Actions*). Si
  no quieres avisos, borra ese paso o no pongas los secretos.

### Probarlo en local

```bash
python3 scripts/actualizar_datos.py
git diff data.json
```

Si el diff trae tus afiliados y cifras, va bien. Si no toca nada,
revisa que `PARTIDO_URL` sea tu ficha y que la ficha sea pública.

### Calendario electoral

En `assets/comun.js` están las citas y su periodicidad, corregidas el
26-12-2026:

- **Municipales:** domingos a las 21:00, semanales.
- **Autonómicas:** cada 2 miércoles a las 21:00.
- **Generales:** cada 4 jueves a las 21:00.

Si Civoria cambia el calendario, ajusta ahí las fechas base. La cuenta
atrás ordena por proximidad: la cita más próxima va alargada en una
fila sola y las otras dos debajo.

---

## 5. `data.json`: los datos que pintan la web

Todo se pinta desde `data.json`. Claves principales:

| Clave | Qué es | Quién la escribe |
|---|---|---|
| `actualizado`, `fuente` | fecha y URL de la ficha | actualizador |
| `ranking`, `alcaldias`, `oposicion`, `parlamentos`, `congreso` | cifras del partido | actualizador |
| `miembros` | afiliados: nombre, cargo, pueblo, estado, provincia, lat/lon y cifras de alcaldía | actualizador |
| `noticias` | últimas noticias de la ficha | actualizador |
| `ranking_vecinos` | vecinos ±3 en el ranking de tu comunidad, con color de emblema | actualizador |
| `fuerzas`, `partidos_rivales` | fuerzas para sondeo/pactómetro y mapa ideológico | tú, a mano |
| `sondeos`, `historial_encuestas` | encuestas por pueblo e historial | buzón (o tú) |
| `autonomicas_*`, `generales_*`, `municipales_*` | resultados electorales | buzón de resultados (o tú) |
| `historial` | evolución del partido | tú / actualizador |

Consejos:

- **Vacía lo del PAXE antes de publicar**: `fuerzas`, `sondeos`,
  resultados e historial son datos del PAXE y no quedan libres.
  Deja las claves con listas vacías o con tus datos reales.
- `miembros[].estado` vale `alcaldia` u `oposicion`; el mapa colorea
  por ese estado. `lat`/`lon` sitúan el pueblo en el mapa: si falta un
  pueblo nuevo, añádelo a mano o el actualizador lo dejará sin punto.
- La API pública (`api/*.json`) se regenera desde `data.json`; no la
  edites a mano.
- Valida el JSON antes de commitear (`python3 -m json.tool data.json`):
  una coma de más deja la web en blanco.

---

## 6. Pueblos, fotos y créditos

- Cada pueblo tiene foto real en `assets/` (por ejemplo
  `assets/fontiveros-real.jpg`) y se referencia desde `pueblos.html` y
  la portada. Sustituye las fotos por las de **tus** pueblos.
- **Fotos reales, no generadas**, si hay foto real disponible. La
  fuente habitual es Wikimedia Commons: descarga la foto, guarda autor
  y licencia, y **cita el crédito junto a la foto** (mira cómo lo hace
  `pueblos.html` y la sección de créditos de `legal.html`). Respeta la
  licencia de cada foto (CC BY, CC BY-SA, dominio público…).
- No reutilices las fotos de los pueblos del PAXE como si fueran de tu
  partido.
- Optimiza el peso: JPG/WebP de unos cientos de KB. Una web que tarda
  en cargar es una web que nadie visita.
- `assets/comarcas.json` y `assets/municipios-avila.json` son datos
  geográficos de Ávila/Castilla y León: si tu partido es de otra zona,
  tendrás que regenerarlos o simplificar el mapa (ver §11).

---

## 7. Buzón de encuestas y códigos de afiliado

En Herramientas → Buzón, cada afiliado manda con su **código personal**
(atado a nombre y pueblo) la captura de la encuesta de su pueblo o el
fichero HTML de resultados. Los workflows `encuestas.yml` y
`resultados.yml` validan el código, leen la tabla con OCR (varias
capturas se unen por siglas) o revalidan el reparto de escaños, y
publican en `data.json` solo si todo cuadra; si no, comentan el fallo
en la incidencia y no tocan datos.

### Cómo funcionan los códigos (sin secretos en el repo)

- Cada código es una **cadena de un solo uso** (Lamport, 50 usos): el
  navegador deriva del código el eslabón que toca y el código en claro
  **nunca viaja ni se guarda**.
- En `codigos.json` solo hay **hashes** (SHA-256 encadenado), nombre,
  pueblo y usos restantes. Aunque el repo sea público, de un hash no se
  puede sacar el código.
- **Nunca** subas un código en claro al repo, a una incidencia ni a un
  chat público. Se reparte en privado, uno a cada afiliado.

### Generar tus códigos

1. Asegúrate de que `data.json` ya trae **tus** afiliados (actualizador
   funcionando o editado a mano).
2. Borra el `codigos.json` del PAXE: esos hashes son de sus afiliados
   y no debes reutilizarlos.
3. Ejecuta:

   ```bash
   python3 scripts/generar_codigos.py
   ```

   Imprime los códigos en claro **solo por pantalla** y escribe
   `codigos.json` con los hashes. Copia la lista, repártela en privado
   y no la guardes en el repo.
4. Cuando entre un afiliado nuevo:

   ```bash
   python3 scripts/generar_codigos.py --solo-nuevos
   ```

   Conserva los códigos existentes y genera solo para quien no tenga.
5. El prefijo del código (`PAXE-XXXX-XXXX-XXXX`) se cambia en
   `scripts/generar_codigos.py` (`nuevo_codigo`) y hay que cambiarlo
   también donde la web valida el formato (busca `PAXE-` en
   `herramientas.html` y `votaciones.html`).
6. Si un código se filtra, regenera el de ese afiliado (o todos):
   el antiguo deja de valer en cuanto se publica el nuevo hash.

### Qué más hay que tocar

- Los workflows `encuestas.yml` / `resultados.yml` crean incidencias
  en **tu** repo: revisa que las etiquetas y textos no mencionen al
  PAXE ni a su secretario general.
- `scripts/procesar_encuesta.py` y `scripts/procesar_resultados.py`
  validan contra `codigos.json` y escriben en `data.json`: cambia los
  textos y comprueba los rangos de concejales de tus pueblos.
- En `pruebas/` hay capturas de ejemplo del PAXE: bórralas o
  sustitúyelas por las tuyas para probar el OCR.
- Ojo con el pleno de cada pueblo (número de concejales): si el rango
  guardado no es el real, el buzón rechazará encuestas buenas o
  aceptará malas. Confírmalo pueblo a pueblo.

---

## 8. Bots de Telegram y Discord

Vías alternativas al buzón web, con la misma verificación de afiliado.
Los bots solo aceptan encuestas; los resultados entran por la web.

### Telegram (`bot/`)

- Bot de referencia: @paxeencuestasbot, montado y probado.
- Verificación una vez con aprobación del secretario general.
- Guía paso a paso en [`bot/README.md`](bot/README.md): crear el bot
  con BotFather, desplegar el Worker de Cloudflare (`bot/worker.js` +
  `bot/wrangler.toml`), poner el webhook y los secretos.
- El workflow `encuestas-telegram.yml` necesita el secreto
  `TELEGRAM_BOT_TOKEN` en tu repo. **El token nunca va en el código.**

### Discord (`bot-discord/`)

- Preparado, con aprobación centralizada en Telegram (quien no tenga
  Telegram usa la web). En el PAXE está dormido hasta crear la
  aplicación y desplegar.
- Guía en [`bot-discord/README.md`](bot-discord/README.md): crear la
  aplicación en el portal de desarrolladores de Discord, desplegar el
  Worker, registrar comandos (`registrar-comandos.mjs`).
- El workflow `encuestas-discord.yml` necesita el secreto
  `DISCORD_BOT_TOKEN` en tu repo.

### Avisos

`scripts/notificar_telegram.py` y `scripts/notificar_discord.py`
avisan de encuestas nuevas. Cambia los identificadores de chat/canal
por los tuyos y guarda tokens solo como secretos.

> Si no quieres bots, borra `bot/`, `bot-discord/` y los workflows
> `encuestas-telegram.yml` / `encuestas-discord.yml`. La web y el
> buzón web funcionan sin ellos.

---

## 9. Votaciones internas (Worker + KV)

`votaciones.html`: votaciones de afiliados anónimas pero validadas.
Cada afiliado vota con su código del buzón; el sistema comprueba que es
afiliado y que no ha votado ya en esa votación, y guarda el voto
**separado de la identidad**: marca de participación con hash, sin
nombre, y papeleta con identificador aleatorio, sin unirlas. Un voto
por afiliado y votación.

### Convocar una votación

Edita `votaciones.json` y añade un bloque, sin tocar código:

```json
{
  "id": "ejemplo-2027-01",
  "titulo": "¿Aprobamos el programa municipal?",
  "descripcion": "Votación interna de afiliados.",
  "opciones": ["Sí", "No", "Abstención"],
  "max_opciones": 1,
  "apertura": "2027-01-10T00:00:00+01:00",
  "cierre": "2027-01-17T21:00:00+01:00",
  "resultados": "al-cerrar",
  "prueba": false
}
```

- `max_opciones`: 1 o varias (voto múltiple).
- `resultados`: `"directo"` o `"al-cerrar"`. La participación se ve
  siempre; los resultados, solo en directo o tras el cierre.
- `prueba: true` marca la votación como ejemplo que no decide nada.

### Desplegar la urna (~10 minutos, sin secretos)

La urna es un Cloudflare Worker (`votaciones/worker.js`) con KV,
separado del bot de Telegram, porque GitHub Pages es estático y el
flujo del buzón publicaría identidad y voto juntos en una incidencia
pública. Guía completa en [`votaciones/README.md`](votaciones/README.md).
Resumen:

1. Cloudflare → Workers & Pages → Create → Worker (por ejemplo
   `mi-partido-votaciones`), pega `votaciones/worker.js`, despliega.
2. Storage & Databases → KV → crea un namespace.
3. En el Worker → Settings → Bindings → KV namespace, variable
   `VOTACIONES`, elige el espacio creado.
4. En `votaciones/worker.js`, cambia el CORS y las URL de
   `votaciones.json` / `codigos.json` por las de **tu** web publicada.
5. Pega la URL del Worker (`https://mi-partido-votaciones.<cuenta>.workers.dev`)
   en el campo `api` de `votaciones.json`. Al publicarse desaparece el
   aviso de modo prueba y la urna queda en directo.

Mientras `api` esté vacío, la página funciona en **modo de prueba
etiquetado**: valida el código en el navegador y guarda el voto solo en
ese navegador, sin contar en ningún recuento.

### Límites honestos del anonimato

- El operador del Worker podría correlacionar horas de pase y voto (la
  espera aleatoria y enseñar solo totales lo dificultan; no es
  anonimato criptográfico frente al operador).
- KV es eventualmente consistente: un doble pase simultáneo es teórico
  pero posible; con pocos afiliados el riesgo es remoto.
- Un código filtrado permite votar por ese afiliado hasta regenerarlo.
- El censo es quien tenga código en `codigos.json`: afiliado sin código,
  afiliado que no puede votar.

---

## 10. Idiomas (i18n)

La web está traducida a **gallego, catalán, valenciano y euskera**
(selector mini abajo a la derecha, persistente). Los textos viven en:

- `assets/i18n.js` — diccionario general.
- `assets/i18n-datos.js` — textos ligados a datos.
- Diccionarios por página dentro de cada HTML.

Reglas prácticas:

- **Todo texto nuevo que añadas debe entrar en el diccionario** o
  saldrá en castellano en los demás idiomas.
- Si cambias el nombre del partido o los textos de identidad, cámbialos
  también en las cuatro traducciones.
- Si no quieres mantener idiomas, quita el selector y los diccionarios
  de forma completa: un idioma a medias se nota más que ninguno.
- Revisa la web entera en cada idioma tras tocar textos, no solo la
  portada: los fallos suelen estar en el interior de las herramientas.

---

## 11. Mapa y mapa ideológico

### Mapa de pueblos

- D3/topojson con cartografía del **IGN (CC BY 4.0)**: mantén el
  crédito. Municipios coloreados por cargo (alcaldía/oposición),
  comunidades clicables y comarcas (oficiales donde la administración
  las define; agrarias en el resto).
- **Sin precarga de cartografía**, por decisión expresa del PAXE: la
  mejora que ralentiza la web no vale. Si la precargas, mide antes.
- Si tu partido es de otra provincia/comunidad, regenera
  `assets/comarcas.json` y los datos municipales, o simplifica el mapa
  a los puntos de tus pueblos (`lat`/`lon` de `data.json`).
- «Tu pueblo» (Herramientas) usa Nominatim para localizar: respeta su
  política de uso y cítalo en `legal.html`.

### Mapa ideológico

En Herramientas → Mapa: ejes economía izquierda-derecha y sociedad
conservador-progresista, tamaño según voto autonómico. Las posiciones
son **estimación propia**, etiquetada como tal: nunca las presentes
como encuesta ni dato oficial. Sustituye los partidos y posiciones por
los de tu ámbito (`fuerzas` en `data.json`) y mantén la etiqueta.

---

## 12. Redes, periódico y API

- **Redes** (`redes.html` + `redes.json`): sección manual. Cada
  publicación se añade a `redes.json` con su imagen en
  `assets/red-*.jpg`, textos i18n y verificación visual. Vacía el
  fichero del PAXE y empieza con las tuyas.
- **La Almena** (`tablon.html`): periódico de noticias de los pueblos.
  Cambia nombre, entradilla y artículos; no reutilices los del PAXE.
  Consejo del PAXE: el periódico, solo noticias de los pueblos; lo del
  partido, en las cuentas del partido.
- **API** (`api.html` + `api/*.json`): datos públicos regenerados desde
  `data.json`. Si cambias claves de `data.json`, actualiza `api.html`.
- **Legal** (`legal.html`): aviso legal, privacidad, cookies, créditos
  y licencia según **tu** código real. Si tu web no usa analítica ni
  cookies de seguimiento, dilo; si añades algo, decláralo.

---

## 13. Licencia y atribución obligatoria

© 2026 **Alejandro Muñoz Serrano (amsalejandro27)**, autor de la web
original. Repositorio original:
<https://github.com/amsalejandro27/paxe-civoria>

Licencia dual, siempre con atribución obligatoria (ver
[`LICENSE`](LICENSE)):

- **Código** (HTML, CSS, JavaScript, Python, bots y workflows):
  licencia **MIT**.
- **Contenido editorial propio** (textos de la web): **Creative Commons
  Atribución 4.0 Internacional (CC BY 4.0)**.

### Qué debes hacer

1. Mantén el fichero `LICENSE` y el aviso de copyright en las copias.
2. Da crédito visible en tu web (por ejemplo, en el pie y en Legal),
   tal cual o equivalente:

   > Basado en la web del PAXE de Alejandro Muñoz Serrano
   > (amsalejandro27): https://github.com/amsalejandro27/paxe-civoria
   > — código MIT, contenido CC BY 4.0.

3. Indica si has hecho cambios respecto al original.
4. Si publicas tu código, que sea con la misma atribución.

### Qué no queda libre

- El nombre **Partido Abulense por España**, las siglas **PAXE**, el
  logotipo y la identidad visual: no puedes suplantar al PAXE ni
  hacerte pasar por su web oficial ni dar a entender un respaldo que
  no existe.
- Los **datos del partido** (afiliados, cargos, pueblos, cifras,
  encuestas, resultados, códigos aunque sean hashes): se publican para
  que la web funcione, no para republicarlos como propios.
- El material de terceros conserva su licencia: fotos de Wikimedia
  Commons (autor y licencia junto a cada foto), cartografía del IGN
  (CC BY 4.0) y tipografías Fraunces y Archivo (SIL Open Font License).

---

## 14. Checklist de publicación

Antes de anunciar tu web, comprueba:

- [ ] Fork creado y GitHub Pages sirviendo desde `main` / raíz.
- [ ] Actions activadas y *Workflow permissions* en lectura/escritura.
- [ ] Nombre, siglas, lema, logo, favicon y colores cambiados en todas
      las páginas (búsqueda global sin restos de «PAXE» salvo el crédito
      de licencia).
- [ ] `PARTIDO_URL` apunta a tu ficha; el actualizador trae tus
      afiliados y cifras; el ranking es el de tu comunidad.
- [ ] `data.json` sin datos del PAXE (fuerzas, sondeos, resultados,
      historial) y JSON válido.
- [ ] Fotos de tus pueblos con autor y licencia citados; sin fotos del
      PAXE como si fueran tuyas.
- [ ] Manifiesto, candidatura, periódico y legal reescritos.
- [ ] `codigos.json` regenerado con tus afiliados; códigos repartidos
      en privado; ningún código en claro en el repo ni en incidencias.
- [ ] Secretos (SMTP, Telegram, Discord) solo en *Settings → Secrets*,
      nunca en el código.
- [ ] Bots desplegados o borrados (nada a medias apuntando al PAXE).
- [ ] Votaciones: urna desplegada y `api` relleno, o modo prueba
      etiquetado y entendido por tus afiliados.
- [ ] Textos nuevos en el diccionario i18n; revisión en los 4 idiomas.
- [ ] Crédito de licencia visible en pie y Legal, con enlace al repo
      original e indicación de cambios.
- [ ] Revisión visual completa: escritorio y móvil, página entera y
      elementos vecinos, no solo la portada.
- [ ] Prueba real: una encuesta de prueba por el buzón y una votación
      de prueba antes de convocar nada en serio.

---

## 15. Errores típicos

- **«He cambiado algo y no se ve.»** Caché de Pages o del navegador.
  Recarga con `?v=2` (o el número que toque) antes de tocar código.
- **«El actualizador no corre.»** En forks, los workflows programados
  vienen desactivados: actívalos en la pestaña Actions. Y revisa
  *Workflow permissions* (lectura/escritura) o no podrá commitear.
- **«El actualizador corre pero no cambia nada.»** Es la red de
  seguridad: si los afiliados leídos no coinciden exactamente con la
  ficha, no toca datos. Revisa `PARTIDO_URL` y pruébalo en local.
- **«La web sale en blanco / sin datos.»** JSON inválido (una coma) o
  abrir con `file://`. Valida con `python3 -m json.tool data.json` y
  sirve con servidor local.
- **«Un afiliado no puede votar / usar el buzón.»** No tiene código en
  `codigos.json` (genera con `--solo-nuevos`), lo ha agotado (50 usos)
  o el prefijo del código no coincide con el que valida la web.
- **«El buzón rechaza una encuesta buena.»** Pleno (concejales) del
  pueblo mal guardado, captura borrosa o siglas que no coinciden.
  Revisa el comentario del workflow en la incidencia: dice qué falló.
- **«Las votaciones no cuentan.»** `api` vacío en `votaciones.json`
  (modo prueba) o Worker sin binding KV `VOTACIONES` o con CORS de
  otra web. Revisa `votaciones/README.md`.
- **«En euskera/gallego sale texto en castellano.»** Texto nuevo fuera
  del diccionario i18n. Añádelo a `assets/i18n.js` y traduce.
- **«El ranking no se mueve.»** El ranking de Civoria es semanal; el
  refresco de media hora no inventa puntos nuevos.
- **«La ficha dice un pueblo y dentro del juego es otro.»** La ficha
  pública puede ir por detrás del juego. La web sigue la ficha; no
  corrijas cifras a mano sin fuente.
- **«He subido un token/código sin querer.»** Revócalo/regeneralo ya:
  borrarlo del commit no lo borra del historial. Token nuevo en
  secretos y código de afiliado nuevo.
- **«Quiero modo oscuro / precargar el mapa.»** En el PAXE se decidió
  que no (accesibilidad y velocidad). En tu fork decides tú, pero mide
  el coste: la mejora que degrada lo demás no vale.

---

*Guía escrita para la web del PAXE de Alejandro Muñoz Serrano
(amsalejandro27). Si te sirve, el crédito de la licencia es la forma de
dar las gracias: código MIT, contenido CC BY 4.0, atribución
obligatoria. Ávila, en el mapa — y tu pueblo, también.*
