# Bot de Discord del buzón de encuestas y resultados

El mismo buzón que el de Telegram, pero en Discord: el afiliado se
presenta con `/presentarme` eligiendo quién es, y **la aprobación le
llega a Alejandro a Telegram** (al chat del bot @paxeencuestasbot, con
botones Aprobar/Rechazar, igual que las peticiones de Telegram). El
afiliado recibe el resultado por DM de Discord y, una vez aprobado,
manda sus capturas con `/encuesta` adjuntándolas al comando: se validan
con el mismo OCR de siempre y el bot le responde por DM si se publicó o
qué falló. Sin cuenta de GitHub y sin claves. Los buzones de Telegram y
de la web con código siguen funcionando igual, y un afiliado puede estar
verificado en Telegram y en Discord a la vez: son independientes.

También acepta **resultados electorales** con `/resultado`, adjuntando
el HTML guardado de la pantalla de resultados de Civoria (.htm/.html,
hasta 10 MB): se valida con el mismo procesador del buzón web de
resultados (`scripts/procesar_resultados.py`), sin código de un solo
uso porque la identidad ya está aprobada, y el veredicto llega por DM.
Ver «Actualización: resultados electorales» más abajo para desplegarlo
si el bot ya estaba en marcha (hay que redesplegar y registrar el
comando nuevo).

Comandos en Discord: `/presentarme`, `/encuesta`, `/resultado`,
`/quien`, `/ayuda`.
La administración sigue en Telegram: `/verificados` lista los de
Telegram y los de Discord, y `/revocar-discord <nombre>` quita una
verificación de Discord (`/revocar <nombre>` sigue siendo la de
Telegram).

## Cómo está montado

- `bot-discord/worker.js` — Cloudflare Worker (gratis, sin servidor).
  Discord le manda las interacciones por HTTP (slash commands con los
  adjuntos en el propio comando); no hay gateway ni se leen mensajes
  del servidor, así que **no hace falta ningún intent privilegiado**.
  Verifica la firma Ed25519 de Discord en cada llamada.
- Comparte el **mismo espacio KV** que el bot de Telegram (claves con
  prefijo `discord:`), porque es el bot de Telegram quien procesa los
  botones de aprobación y tiene que leer/escribir ese estado.
- `.github/workflows/encuestas-discord.yml` — según el evento: descarga
  las capturas de Discord (las URL de adjuntos caducan, se bajan nada más
  dispararse) y valida con `scripts/procesar_encuesta.py --verificado`,
  o descarga el HTML de `/resultado` (evento `resultado-discord`, solo
  hosts de Discord y máx. 10 MB, comprobado en el Worker y otra vez al
  descargar) y valida con
  `scripts/procesar_resultados.py --verificado --publicar --fichero …`.
  Publica en `data.json` si cuadra y responde al afiliado por DM con el
  comentario del procesador (`scripts/notificar_discord.py`).
- Solo quien tiene el token de GitHub del bot puede disparar el
  workflow, y el procesador comprueba además que el pueblo sea el del
  afiliado en la ficha actual (si se ha mudado, manda el pueblo nuevo).

## Puesta en marcha (una sola vez, ~15 min)

Ningún secreto pasa por el chat: cada uno va directo de donde se crea a
donde se guarda. Se reutilizan el token de Telegram, tu chat admin, el
token de GitHub y el espacio KV que ya tienes del bot de Telegram.

### 1. Crear la aplicación en Discord

1. [discord.com/developers/applications](https://discord.com/developers/applications)
   → **New Application** → nombre `Buzón PAXE` (o el que quieras).
2. En **General Information** guarda el **Application ID** y la
   **Public Key** (los usarás en el paso 3).
3. En **Bot** → **Add Bot**. Desactiva **Public Bot** (así solo tú
   puedes invitarlo a servidores). No actives ningún intent
   privilegiado: no hacen falta.
4. En **Bot** → **Reset Token** y guarda el **token del bot** (pasos
   3, 5 y 6). No lo pegues en ningún chat.

### 2. Invitar el bot al servidor

Abre esta URL sustituyendo el id de la aplicación y elige el servidor
del partido:

```
https://discord.com/oauth2/authorize?client_id=<APPLICATION_ID>&scope=bot%20applications.commands&permissions=3072
```

Permisos mínimos: ver canales y enviar mensajes (3072). El bot no
necesita leer mensajes ni ver ningún canal concreto para los comandos
(las respuestas son efímeras, solo las ve quien usa el comando); sí
necesita compartir servidor con los afiliados para poder mandarles DM.

### 3. Desplegar el Worker en Cloudflare

1. En `bot-discord/wrangler.toml`, pon en el `id` del KV **el mismo id
   que tienes en `bot/wrangler.toml`** (el espacio del bot de
   Telegram). No crees un espacio nuevo: la aprobación en Telegram
   depende de compartirlo.
2. En la carpeta `bot-discord/` del repo, secretos uno a uno
   (`wrangler secret put ...`, te pide el valor sin mostrarlo):
   - `DISCORD_PUBLIC_KEY` → la Public Key del paso 1
   - `DISCORD_BOT_TOKEN` → el token del bot de Discord
   - `DISCORD_APP_ID` → el Application ID
   - `TELEGRAM_BOT_TOKEN` → el mismo token de @paxeencuestasbot
   - `ADMIN_CHAT_ID` → tu chat de Telegram, el mismo del otro bot
   - `GITHUB_TOKEN` → el mismo token fino de GitHub del otro bot
3. `wrangler deploy` → te da la URL del Worker, algo como
   `https://paxe-buzon-discord.<tu-cuenta>.workers.dev`.

### 4. Conectar Discord con el Worker

En el portal de Discord, **General Information → Interactions Endpoint
URL**: pega la URL del Worker y guarda. Discord le manda un ping de
prueba firmado; si la Public Key del paso 3 es la buena, lo acepta. Si
da error, revisa que copiaste bien la Public Key y que el Worker está
desplegado.

### 5. Avisar al bot de Telegram del token de Discord

Para que al aprobar/rechazar en Telegram le llegue el DM al afiliado,
el bot de Telegram necesita el token de Discord. En la carpeta `bot/`:

```
wrangler secret put DISCORD_BOT_TOKEN
wrangler deploy
```

(El `deploy` es porque su código ganó los botones de Discord; los
secretos solos no necesitan redespliegue, el código sí. Sin este paso
la aprobación funciona igual, pero el afiliado no recibe el DM y
tendría que comprobarlo con `/quien`.)

### 6. Secreto en GitHub

Repo `paxe-civoria` → **Settings → Secrets and variables → Actions →
New repository secret**: nombre `DISCORD_BOT_TOKEN`, valor el token del
bot de Discord. (GitHub lo necesita para responder al afiliado por DM
con el resultado de la validación.)

### 7. Registrar los comandos

En tu ordenador, en la carpeta `bot-discord/` (Node instalado). Para
registrarlos solo en el servidor del partido —aparecen al instante—,
necesitas el id del servidor: Discord → Ajustes → Avanzado → Modo
desarrollador, y clic derecho en el servidor → Copiar ID.

En PowerShell:

```powershell
$env:DISCORD_BOT_TOKEN = "pega-el-token"
$env:DISCORD_APP_ID = "pega-el-id"
$env:DISCORD_GUILD_ID = "pega-el-id-del-servidor"
node registrar-comandos.mjs
```

En bash: `DISCORD_BOT_TOKEN=... DISCORD_APP_ID=... DISCORD_GUILD_ID=... node registrar-comandos.mjs`

Sin `DISCORD_GUILD_ID` los registra globales: valen también por DM con
el bot, pero Discord puede tardar en propagarlos. Para el servidor del
partido, con guild es lo suyo.

### 8. Probar

1. En el servidor, `/presentarme` y elige tu nombre
   (amsalejandro27): te llega la petición a Telegram.
2. Pulsa **✅ Aprobar** en Telegram: te llega el DM de Discord.
3. `/encuesta` adjuntando una captura de Fontiveros: en ~1 minuto te
   responde por DM si se publicó.
4. Di a los afiliados que usen `/presentarme` en el servidor. Cada uno
   se presenta una vez, tú apruebas en Telegram y ya no hay claves.

## Actualización: resultados electorales (si el bot ya estaba desplegado)

El código queda dormido hasta que hagas estos pasos; no hay secretos
nuevos (se reutilizan los del Worker y el `DISCORD_BOT_TOKEN` de
GitHub). Si aún no habías desplegado el bot de Discord, no necesitas
esta sección: la puesta en marcha de arriba ya registra `/resultado`.

1. **Sube el repo a `main`** como siempre: el workflow actualizado
   (`.github/workflows/encuestas-discord.yml`, ahora también escucha
   `resultado-discord`) solo corre desde la rama por defecto.
2. **Redespliega el Worker de Discord**: en `bot-discord/`,
   `wrangler deploy`.
3. **Registra los comandos otra vez** para que aparezca `/resultado`
   (paso 7 de la puesta en marcha, con el mismo `DISCORD_GUILD_ID` si
   lo usaste): `node registrar-comandos.mjs`. Sin esto, Discord ni
   siquiera ofrece el comando.
4. **Redespliega también el bot de Telegram** (`wrangler deploy` en
   `bot/`): su mensaje de aprobación ya menciona `/resultado` y de paso
   activa los resultados por Telegram (ver `bot/README.md`).
5. **Prueba**: `/resultado` adjuntando cualquier HTML que no sea de
   resultados: tiene que llegarte por DM en ~1 minuto que no ha pasado
   la validación y que no se ha publicado nada. La prueba buena hazla
   solo con un resultado real del día: si valida, se publica en
   `data.json` con la fecha de hoy, así que **no pruebes con el HTML de
   ejemplo del repo** salvo que quieras esa entrada publicada con fecha
   de hoy.
6. Avisa a los afiliados verificados: ya pueden usar `/resultado`, sin
   presentarse otra vez.

## Si algo falla

- **Discord no acepta la Interactions Endpoint URL**: Public Key mal
  copiada en el secreto o Worker sin desplegar. Revisa
  `wrangler secret list` en `bot-discord/` y vuelve a guardar la URL.
- **Los comandos no aparecen**: si registraste con guild, mira en ese
  servidor; si globales, dale un rato. Reinvita el bot con la URL del
  paso 2 si lo invitaste sin el scope `applications.commands`.
- **La petición no llega a Telegram**: revisa `TELEGRAM_BOT_TOKEN` y
  `ADMIN_CHAT_ID` del Worker de Discord (mismos valores que en el de
  Telegram) y los logs en Cloudflare → Workers → paxe-buzon-discord.
- **Apruebas en Telegram y dice que ya no está pendiente**: el KV no es
  el mismo en los dos `wrangler.toml`. Tiene que ser el mismo id.
- **Al afiliado no le llega el DM**: tiene los DM de miembros del
  servidor cerrados, o falta el paso 5. Puede comprobarlo con
  `/quien`.
- **No aparece `/resultado`**: falta registrar los comandos tras la
  actualización (paso 3 de «Actualización» arriba), o registraste en
  otro servidor/global y aún no ha propagado.
- **«No he podido entregar la encuesta/el resultado»**: el token de
  GitHub caducó o le falta Contents:write.
- **El workflow falla en GitHub** (repo → Actions → «Buzón de encuestas
  y resultados (Discord)»): casi seguro falta el secreto
  `DISCORD_BOT_TOKEN`.
- **Alguien cambia de cuenta de Discord**: `/revocar-discord <nombre>`
  en Telegram y que se presente de nuevo.
- Coste: 0 €. Workers y KV gratuitos sobran y GitHub Actions en repo
  público también.
