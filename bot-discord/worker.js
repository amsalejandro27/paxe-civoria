// Bot de Discord del buzón de encuestas y resultados del PAXE
// (Cloudflare Worker).
//
// Mismo flujo que el de Telegram, pero la aprobación se centraliza en
// Telegram, que es donde Alejandro quiere aprobar: el afiliado se presenta
// en Discord con /presentarme -> el aviso con botones Aprobar/Rechazar le
// llega a Alejandro a su chat de Telegram (el del bot @paxeencuestasbot,
// que es quien procesa esos botones) -> el afiliado recibe el resultado
// por DM de Discord y, una vez verificado, manda sus capturas con
// /encuesta adjuntándolas al comando -> este Worker dispara el workflow
// de GitHub (repository_dispatch) que valida con OCR y publica, y ese
// workflow le responde por DM de Discord si se publicó o qué falló.
//
// Resultados electorales: /resultado adjuntando el HTML guardado de la
// pantalla de resultados de Civoria (.htm/.html) -> este Worker dispara
// el evento resultado-discord con la URL del adjunto (solo hosts de
// Discord, que caduca: el workflow la descarga al momento) -> el mismo
// workflow lo valida con scripts/procesar_resultados.py --verificado,
// publica en data.json si cuadra y responde por DM con el comentario.
//
// Sin servidor ni gateway: Discord manda las interacciones por HTTP a
// este Worker (slash commands + adjuntos en el propio comando, que es
// justo lo que hace falta; no se leen mensajes del servidor, así que no
// hace falta ningún intent privilegiado).
//
// Estado en Cloudflare KV (binding BUZON, EL MISMO espacio que usa el bot
// de Telegram, porque es él quien aprueba y tiene que leer/escribir estas
// claves; van con prefijo discord: para no pisar las de Telegram):
//   discord:verificado:<user_id>  -> {nombre, pueblo, desde}
//   discord:nombre:<nombre>       -> user_id (un nombre, una cuenta)
//   discord:pendiente:<user_id>   -> {nombre, pueblo, usuario} esperando
//                                    la aprobación en Telegram
//
// Secretos del Worker (wrangler secret put ...):
//   DISCORD_PUBLIC_KEY  clave pública de la aplicación (verifica firmas)
//   DISCORD_BOT_TOKEN   token del bot de Discord (para los DM)
//   DISCORD_APP_ID      id de la aplicación (para responder interacciones)
//   TELEGRAM_BOT_TOKEN  el mismo token de @paxeencuestasbot (aprobaciones)
//   ADMIN_CHAT_ID       chat de Telegram de Alejandro (el mismo del otro bot)
//   GITHUB_TOKEN        PAT fino con Contents:write solo en este repo
//                       (puede ser el mismo que usa el bot de Telegram)

const REPO = "amsalejandro27/paxe-civoria";
const DATOS_URL = "https://amsalejandro27.github.io/paxe-civoria/data.json";
const API = "https://discord.com/api/v10";
const EFIMERO = 64; // flag: solo lo ve quien usa el comando
// Tope del HTML de resultados, el mismo que en Telegram: el ejemplo del
// repo pesa ~19 KB; 10 MiB sobra y corta abusos. El workflow lo vuelve
// a comprobar al descargar.
const MAX_HTML_BYTES = 10 * 1024 * 1024;
const HOSTS_DISCORD = ["cdn.discordapp.com", "media.discordapp.net"];

// Comandos que registra registrar-comandos.mjs (una sola fuente).
export const COMANDOS = [
  {
    name: "presentarme",
    description: "Preséntate como afiliado para poder mandar encuestas y resultados",
    options: [{
      name: "nombre", type: 3, required: true, autocomplete: true,
      description: "Quién eres en la lista de afiliados del PAXE",
    }],
  },
  {
    name: "encuesta",
    description: "Manda las capturas de la encuesta de tu pueblo",
    options: [1, 2, 3, 4, 5, 6].map((i) => ({
      name: "captura" + i, type: 11, required: i === 1,
      description: i === 1
        ? "Captura de la tabla «Intención de voto por grupos»"
        : "Captura extra, si la tabla no cabe en una",
    })),
  },
  {
    name: "resultado",
    description: "Manda el HTML de un resultado electoral de Civoria",
    options: [{
      name: "fichero", type: 11, required: true,
      description: "Página de resultados guardada como HTML (.htm/.html)",
    }],
  },
  { name: "quien", description: "Comprueba si estás verificado y como quién" },
  { name: "ayuda", description: "Cómo funciona el buzón de encuestas y resultados" },
].map((c) => ({ ...c, integration_types: [0], contexts: [0, 1, 2] }));

export default {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") return new Response("PAXE buzón (Discord)");
    const cuerpo = await request.text();
    const firmaOk = await verificarFirma(env, request, cuerpo);
    if (!firmaOk) return new Response("firma no válida", { status: 401 });
    let interaccion;
    try { interaccion = JSON.parse(cuerpo); }
    catch { return new Response("mal", { status: 400 }); }

    if (interaccion.type === 1) return json({ type: 1 }); // ping de Discord
    if (interaccion.type === 4) return autocompletar(env, interaccion);
    if (interaccion.type === 2) {
      // Respuesta diferida efímera: Discord exige contestar en 3 s y el
      // trabajo (KV, datos, Telegram, GitHub) va después, editando el
      // mensaje original con el resultado.
      ctx.waitUntil(procesarComando(env, interaccion).catch((e) =>
        console.log("error", e && e.stack || e)));
      return json({ type: 5, data: { flags: EFIMERO } });
    }
    return json({ type: 4, data: { content: "No sé hacer eso.", flags: EFIMERO } });
  },
};

const json = (o) => new Response(JSON.stringify(o),
  { headers: { "content-type": "application/json" } });

// ---------- Firma de Discord (Ed25519) ----------
async function verificarFirma(env, request, cuerpo) {
  const firma = request.headers.get("x-signature-ed25519");
  const marca = request.headers.get("x-signature-timestamp");
  if (!firma || !marca || !env.DISCORD_PUBLIC_KEY) return false;
  try {
    const clave = await crypto.subtle.importKey(
      "raw", hexABytes(env.DISCORD_PUBLIC_KEY), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify(
      "Ed25519", clave, hexABytes(firma),
      new TextEncoder().encode(marca + cuerpo));
  } catch { return false; }
}
const hexABytes = (hex) => Uint8Array.from(
  hex.match(/.{1,2}/g).map((b) => parseInt(b, 16)));

// ---------- Datos del partido ----------
async function miembros() {
  const r = await fetch(DATOS_URL, { cf: { cacheTtl: 300 } });
  const d = await r.json();
  return (d.miembros || []).filter((m) => m.pueblo);
}
const plano = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().trim();

// ---------- Autocompletado del nombre ----------
async function autocompletar(env, interaccion) {
  const opcion = (interaccion.data.options || []).find((o) => o.focused);
  const texto = plano(String(opcion?.value || ""));
  let elecciones = [];
  try {
    elecciones = (await miembros())
      .filter((m) => !texto || plano(m.nombre).includes(texto) ||
                     plano(m.pueblo).includes(texto))
      .slice(0, 25)
      .map((m) => ({ name: `${m.nombre} · ${m.pueblo}`.slice(0, 100),
                     value: m.nombre }));
  } catch (e) { console.log("autocompletar", e); }
  return json({ type: 8, data: { choices: elecciones } });
}

// ---------- Comandos ----------
async function procesarComando(env, interaccion) {
  const usuario = interaccion.member?.user || interaccion.user;
  const uid = usuario.id;
  const comando = interaccion.data.name;
  const opciones = Object.fromEntries(
    (interaccion.data.options || []).map((o) => [o.name, o.value]));
  const responder = (texto) => editarOriginal(env, interaccion, texto);

  if (comando === "ayuda") {
    return responder(
      "📬 **Buzón de encuestas y resultados del PAXE**\n" +
      "1. La primera vez, `/presentarme` eligiendo quién eres. Alejandro " +
      "te aprueba con un botón en Telegram; solo esa vez.\n" +
      "2. Después, `/encuesta` adjuntando las capturas de la tabla " +
      "«Intención de voto por grupos» de tu pueblo (hasta seis si no " +
      "cabe entera), o `/resultado` adjuntando el HTML (.htm/.html) " +
      "guardado de la pantalla de resultados electorales de Civoria. " +
      "Se valida solo y te digo por DM si se publicó o qué falló.\n" +
      "Sin cuenta de GitHub y sin claves: tu cuenta de Discord queda " +
      "atada a tu nombre y tu pueblo.");
  }

  if (comando === "quien") {
    const v = await env.BUZON.get("discord:verificado:" + uid, "json");
    if (v) {
      const actual = (await miembros()).find((m) => m.nombre === v.nombre);
      const pueblo = actual?.pueblo || v.pueblo;
      return responder(`✅ Estás verificado como **${v.nombre}** (${pueblo}). ` +
        "Manda tu encuesta con `/encuesta` y los resultados electorales " +
        "con `/resultado`.");
    }
    const p = await env.BUZON.get("discord:pendiente:" + uid, "json");
    return responder(p
      ? `⏳ Tu petición como **${p.nombre}** (${p.pueblo}) está esperando ` +
        "la aprobación de Alejandro en Telegram."
      : "Aún no estás verificado. Usa `/presentarme` y dime quién eres.");
  }

  if (comando === "presentarme") {
    const ya = await env.BUZON.get("discord:verificado:" + uid, "json");
    if (ya) return responder(
      `Ya estás verificado como **${ya.nombre}** (${ya.pueblo}). ` +
      "Manda tu encuesta con `/encuesta` y los resultados electorales " +
      "con `/resultado`.");
    const ms = await miembros();
    const m = ms.find((x) => x.nombre === opciones.nombre) ||
              ms.find((x) => plano(x.nombre) === plano(String(opciones.nombre || "")));
    if (!m) return responder(
      "No te encuentro con ese nombre. Elige quién eres de la lista que " +
      "sale al escribir `/presentarme`.");
    const otro = await env.BUZON.get("discord:nombre:" + m.nombre);
    if (otro && String(otro) !== String(uid)) return responder(
      `**${m.nombre}** ya está verificado en otra cuenta de Discord. Si ` +
      "eres tú y has cambiado de cuenta, avisa a Alejandro para que lo " +
      "revoque y te apruebe de nuevo.");
    await env.BUZON.put("discord:pendiente:" + uid, JSON.stringify(
      { nombre: m.nombre, pueblo: m.pueblo, usuario: usuario.username }));
    const ok = await pedirAprobacionTelegram(env, uid, usuario, m);
    if (!ok) {
      await env.BUZON.delete("discord:pendiente:" + uid);
      return responder(
        "No he podido avisar a Alejandro por Telegram, así que tu " +
        "petición no ha salido. Inténtalo en un rato.");
    }
    return responder(
      `📨 Petición enviada: dices ser **${m.nombre}** (${m.pueblo}). ` +
      "En cuanto Alejandro te apruebe en Telegram te aviso por DM.");
  }

  if (comando === "encuesta") {
    const v = await env.BUZON.get("discord:verificado:" + uid, "json");
    if (!v) return responder(
      "Primero preséntate con `/presentarme` y espera la aprobación de " +
      "Alejandro. Después podrás mandar capturas sin claves.");
    const adjuntos = interaccion.data.resolved?.attachments || {};
    const capturas = [1, 2, 3, 4, 5, 6]
      .map((i) => adjuntos[opciones["captura" + i]])
      .filter(Boolean);
    if (!capturas.length) return responder("No me ha llegado ninguna captura.");
    const mala = capturas.find((a) =>
      !(a.content_type || "").startsWith("image/") &&
      !/\.(png|jpe?g|webp)$/i.test(a.filename || ""));
    if (mala) return responder(
      "Eso no parece una imagen. Adjunta las capturas de la tabla como " +
      "imágenes (PNG o JPG).");
    // El pueblo manda el de la ficha actual, no el de cuando se verificó:
    // si el afiliado se ha mudado, su encuesta es del pueblo nuevo.
    const actual = (await miembros()).find((m) => m.nombre === v.nombre);
    if (!actual) return responder(
      `Ya no apareces en la ficha del partido como **${v.nombre}**, así ` +
      "que no puedo publicar tu encuesta. Habla con Alejandro.");
    if (actual.pueblo !== v.pueblo) {
      await env.BUZON.put("discord:verificado:" + uid,
        JSON.stringify({ ...v, pueblo: actual.pueblo }));
    }
    const ok = await dispararWorkflow(env, "encuesta-discord", {
      afiliado: v.nombre,
      pueblo: actual.pueblo,
      user_id: String(uid),
      // Las URL de adjuntos de Discord caducan: el workflow las descarga
      // nada más dispararse.
      capturas: capturas.map((a) => a.url).join("\n"),
    });
    return responder(ok
      ? `📨 Encuesta de **${actual.pueblo}** entregada (${capturas.length} ` +
        "captura(s)). La estoy validando; te digo por DM en un minuto si " +
        "se publica o qué falló."
      : "No he podido entregar la encuesta al sistema. Vuelve a usar " +
        "`/encuesta` en un rato.");
  }

  if (comando === "resultado") {
    const v = await env.BUZON.get("discord:verificado:" + uid, "json");
    if (!v) return responder(
      "Primero preséntate con `/presentarme` y espera la aprobación de " +
      "Alejandro. Después podrás mandar resultados sin claves.");
    const adjunto = (interaccion.data.resolved?.attachments || {})[opciones.fichero];
    if (!adjunto) return responder("No me ha llegado ningún fichero.");
    // Tipo: extensión .htm/.html o MIME text/html. El contenido lo valida
    // el procesador en GitHub; aquí solo se corta lo que ni es HTML ni cabe.
    const esHtml = /\.(htm|html)$/i.test(adjunto.filename || "") ||
      (adjunto.content_type || "").startsWith("text/html");
    if (!esHtml) return responder(
      "Eso no parece un HTML. Adjunta la página de resultados de Civoria " +
      "guardada como fichero .htm/.html.");
    if (adjunto.size && adjunto.size > MAX_HTML_BYTES) return responder(
      `Ese fichero pesa más de ${MAX_HTML_BYTES / 1024 / 1024} MB y no lo ` +
      "puedo procesar. Guarda solo la página de resultados como HTML y " +
      "vuelve a mandármela con `/resultado`.");
    // Solo adjuntos de Discord: nada de disparar descargas de URL ajenas.
    // El workflow lo vuelve a comprobar antes de descargar.
    let host = "";
    try { host = new URL(adjunto.url).hostname; } catch { /* sin URL válida */ }
    if (!HOSTS_DISCORD.includes(host)) return responder(
      "No he podido leer ese adjunto. Vuelve a usar `/resultado` en un rato.");
    // Igual que en /encuesta: manda la ficha actual, no la de cuando se
    // verificó (el procesador comprueba que el afiliado sigue en ella).
    const actual = (await miembros()).find((m) => m.nombre === v.nombre);
    if (!actual) return responder(
      `Ya no apareces en la ficha del partido como **${v.nombre}**, así ` +
      "que no puedo publicar tu resultado. Habla con Alejandro.");
    if (actual.pueblo !== v.pueblo) {
      await env.BUZON.put("discord:verificado:" + uid,
        JSON.stringify({ ...v, pueblo: actual.pueblo }));
    }
    const ok = await dispararWorkflow(env, "resultado-discord", {
      afiliado: v.nombre,
      pueblo: actual.pueblo,
      user_id: String(uid),
      // La URL del adjunto caduca: el workflow la descarga al momento.
      fichero: adjunto.url,
      nombre_fichero: String(adjunto.filename || "resultado.htm").slice(0, 200),
    });
    return responder(ok
      ? "📨 Resultado entregado. Lo estoy validando; te digo por DM en un " +
        "minuto si se publica o qué falló."
      : "No he podido entregar el resultado al sistema. Vuelve a usar " +
        "`/resultado` en un rato.");
  }

  return responder("No sé hacer eso.");
}

// ---------- Aprobación centralizada en Telegram ----------
// El aviso va al chat admin de Alejandro con botones; quien los procesa es
// el bot de Telegram (bot/worker.js), que comparte este mismo KV.
async function pedirAprobacionTelegram(env, uid, usuario, m) {
  const nombreDiscord = usuario.global_name
    ? `${usuario.global_name} (@${usuario.username})`
    : `@${usuario.username}`;
  const r = await fetch(
    `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.ADMIN_CHAT_ID,
        text: `🔔 Petición de verificación del buzón (Discord)\n` +
              `Dice ser: ${m.nombre} (${m.pueblo})\n` +
              `Discord: ${nombreDiscord}`,
        reply_markup: { inline_keyboard: [[
          { text: "✅ Aprobar", callback_data: `aprd:${uid}` },
          { text: "❌ Rechazar", callback_data: `recd:${uid}` },
        ]] },
      }),
    });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) console.log("telegram aprobación", r.status, JSON.stringify(d));
  return !!d.ok;
}

// Solo quien tiene el PAT puede disparar esto: la identidad del afiliado
// ya la garantizó la aprobación en Telegram, no hace falta código.
async function dispararWorkflow(env, evento, payload) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/dispatches`, {
    method: "POST",
    headers: {
      authorization: "Bearer " + env.GITHUB_TOKEN,
      accept: "application/vnd.github+json",
      "user-agent": "paxe-buzon-discord",
      "content-type": "application/json",
    },
    body: JSON.stringify({ event_type: evento, client_payload: payload }),
  });
  if (!r.ok) console.log("dispatch", r.status, await r.text());
  return r.status === 204;
}

// Edita la respuesta diferida efímera con el resultado final.
async function editarOriginal(env, interaccion, texto) {
  const r = await fetch(
    `${API}/webhooks/${env.DISCORD_APP_ID}/${interaccion.token}/messages/@original`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: texto.slice(0, 2000) }),
    });
  if (!r.ok) console.log("editarOriginal", r.status, await r.text());
}
