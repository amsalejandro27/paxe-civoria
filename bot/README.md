# Bot de Telegram del buzón de encuestas

El afiliado manda las capturas de su encuesta por Telegram, sin cuenta de
GitHub y sin claves. La primera vez se presenta («soy Bomboclat, de
Arévalo») y a Alejandro le llega la petición con botones **Aprobar /
Rechazar**. Una vez aprobado, su chat queda atado a su nombre y su pueblo:
manda las fotos, pulsa «Enviar encuesta» y el bot le responde si se
publicó o qué falló. El buzón web con código sigue funcionando igual.

## Cómo está montado

- `bot/worker.js` — Cloudflare Worker (gratis, sin servidor propio).
  Recibe los mensajes de Telegram por webhook, guarda verificados /
  pendientes / capturas sin enviar en Cloudflare KV, y al enviar dispara
  GitHub con `repository_dispatch` (evento `encuesta-telegram`).
- `.github/workflows/encuestas-telegram.yml` — descarga las capturas de
  Telegram, valida con el mismo OCR del buzón web
  (`scripts/procesar_encuesta.py --verificado`, sin código de un solo uso
  porque la identidad ya la aprobó Alejandro), publica en `data.json` si
  cuadra y responde al afiliado por Telegram.
- Solo quien tiene el token de GitHub del bot puede disparar el workflow,
  así que nadie puede falsificar un envío haciéndose pasar por el bot.
  Y el procesador comprueba además que el pueblo sea el del afiliado en
  la ficha.

Comandos: afiliado `/start`, `/quien`, `/cancelar`. Alejandro, además,
`/verificados` y `/revocar <nombre>` (p. ej. si alguien cambia de cuenta).

Las peticiones de verificación del bot de Discord (`bot-discord/`)
también llegan a este chat, porque la aprobación se centraliza en
Telegram: `/verificados` lista los de Telegram y los de Discord, y
`/revocar-discord <nombre>` quita una verificación de Discord. Para que
al aprobar/rechazar le llegue el DM al afiliado, este Worker necesita
el secreto `DISCORD_BOT_TOKEN` (ver `bot-discord/README.md`).

## Puesta en marcha (una sola vez, ~15 min)

Ningún secreto pasa por el chat: cada uno va directo de donde se crea a
donde se guarda.

### 1. Crear el bot en Telegram

1. En Telegram, habla con **@BotFather** → `/newbot`.
2. Nombre: `Buzón PAXE` (o el que quieras). Usuario: algo acabado en
   `bot`, p. ej. `paxe_buzon_bot`.
3. BotFather te da el **token del bot**. Guárdalo para los pasos 3 y 4.
4. Opcional, en BotFather: `/setdescription` y `/setabouttext` con algo
   como «Manda las capturas de la encuesta de tu pueblo y se publican
   solas en la web del PAXE».

### 2. Token de GitHub para el bot

1. GitHub → tu foto → **Settings → Developer settings → Personal access
   tokens → Fine-grained tokens → Generate new token**.
2. Nombre: `paxe-buzon-bot`. Caducidad: la que quieras (si caduca, el bot
   deja de entregar encuestas hasta renovarlo; 1 año está bien).
3. **Repository access**: *Only select repositories* → `paxe-civoria`.
4. **Permissions → Repository permissions → Contents: Read and write**
   (es lo que exige `repository_dispatch`; el resto, sin tocar).
5. Genera y guarda el token para el paso 3.

### 3. Desplegar el Worker en Cloudflare

1. Cuenta gratuita en [cloudflare.com](https://cloudflare.com) si no
   tienes. En tu ordenador, con Node instalado:
   `npm install -g wrangler` y `wrangler login`.
2. En la carpeta `bot/` del repo:
   `wrangler kv namespace create BUZON`
   Copia el `id` que devuelve en `bot/wrangler.toml` (donde pone
   `RELLENAR_CON_EL_ID_QUE_DA_WRANGLER`).
3. Secretos del Worker, uno a uno (te pide el valor sin mostrarlo):
   - `wrangler secret put BOT_TOKEN` → token de BotFather
   - `wrangler secret put GITHUB_TOKEN` → token de GitHub del paso 2
   - `wrangler secret put WEBHOOK_SECRET` → inventa una cadena larga
     aleatoria (la usarás otra vez en el paso 5)
   - `wrangler secret put ADMIN_CHAT_ID` → de momento pon `0`; lo
     corriges en el paso 6
4. `wrangler deploy` → te da la URL del Worker, algo como
   `https://paxe-buzon-bot.<tu-cuenta>.workers.dev`.

### 4. Secreto en GitHub

Repo `paxe-civoria` → **Settings → Secrets and variables → Actions →
New repository secret**: nombre `TELEGRAM_BOT_TOKEN`, valor el token de
BotFather. (Es el mismo token: GitHub lo necesita para descargar las
capturas y responder al afiliado.)

### 5. Conectar Telegram con el Worker

Abre en el navegador (sustituyendo los tres valores):

```
https://api.telegram.org/bot<TOKEN_BOT>/setWebhook?url=<URL_DEL_WORKER>&secret_token=<WEBHOOK_SECRET>
```

Tiene que responder `{"ok":true,...}`.

### 6. Tu chat de administrador

1. Abre tu bot en Telegram y escribe `/miid`: te responde tu chat_id.
2. `wrangler secret put ADMIN_CHAT_ID` con ese número. No hace falta
   redesplegar: los secretos se aplican al momento.

### 7. Probar

1. Escribe `/start` a tu bot: sale la lista de afiliados. Elige el tuyo
   (amsalejandro27): te llega a ti mismo la petición de aprobación.
2. Pulsa **✅ Aprobar**. Te llega la confirmación.
3. Mándale una captura de encuesta de Fontiveros y pulsa
   «📤 Enviar encuesta». En ~1 minuto te responde si se publicó.
4. Pasa el enlace del bot (`t.me/<usuario_del_bot>`) a los afiliados por
   el tablón interno. Cada uno se presenta una vez y tú apruebas con un
   toque; ya no hay claves que repartir.

## Si algo falla

- **El bot no responde**: revisa el webhook con
  `https://api.telegram.org/bot<TOKEN_BOT>/getWebhookInfo` (campo
  `last_error_message`) y los logs en Cloudflare → Workers →
  paxe-buzon-bot → Logs.
- **«No he podido entregar la encuesta»**: el token de GitHub caducó o
  le falta Contents:write. Genera otro y `wrangler secret put
  GITHUB_TOKEN`.
- **El workflow falla en GitHub** (repo → Actions → «Buzón de encuestas
  (Telegram)»): casi seguro falta el secreto `TELEGRAM_BOT_TOKEN`.
- **Alguien cambia de cuenta de Telegram**: `/revocar <nombre>` y que se
  presente de nuevo.
- Coste: 0 €. Workers y KV gratuitos sobran (100.000 peticiones/día) y
  GitHub Actions en repo público también.
