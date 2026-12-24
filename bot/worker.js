// Bot de Telegram del buzón de encuestas y resultados del PAXE
// (Cloudflare Worker).
//
// Flujo: el afiliado se presenta diciendo quién es -> a Alejandro le llega
// la petición con botones Aprobar/Rechazar -> una vez aprobado, el afiliado
// manda sus capturas al bot y pulsa «Enviar encuesta» -> el Worker dispara
// el workflow de GitHub (repository_dispatch) que valida con OCR y publica,
// y ese workflow le responde por Telegram si se publicó o qué falló.
//
// Resultados electorales: el afiliado verificado manda como documento el
// HTML guardado de la pantalla de resultados de Civoria (.htm/.html) y el
// Worker dispara al momento el evento resultado-telegram; el mismo
// workflow descarga el documento, lo valida con
// scripts/procesar_resultados.py --verificado, publica en data.json si
// cuadra y responde por Telegram con el comentario del procesador.
//
// Sin cuenta de GitHub para el afiliado y sin claves que repartir: la
// identidad la garantiza la aprobación manual de Alejandro, atada al
// chat de Telegram del afiliado.
//
// Estado en Cloudflare KV (binding BUZON):
//   verificado:<chat_id>  -> {nombre, pueblo, desde}
//   nombre:<nombre>       -> chat_id (para no verificar dos chats igual)
//   pendiente:<chat_id>   -> {nombre, pueblo, tg} esperando aprobación
//   capturas:<chat_id>    -> [file_id, ...] aún sin enviar
//
// Secretos del Worker (wrangler secret put ...):
//   BOT_TOKEN       token del bot de BotFather
//   GITHUB_TOKEN    PAT fino con Contents:write solo en este repo
//   WEBHOOK_SECRET  cadena aleatoria; Telegram la devuelve en cada llamada
//   ADMIN_CHAT_ID   chat de Alejandro (el bot se lo dice con /miid)
//   DISCORD_BOT_TOKEN  token del bot de Discord: las peticiones de
//                   verificación de Discord llegan a este chat (la
//                   aprobación se centraliza aquí) y al aprobar/rechazar
//                   se avisa al afiliado por DM de Discord. Sin él, la
//                   aprobación funciona igual pero sin ese aviso.

const REPO = "amsalejandro27/paxe-civoria";
const DATOS_URL = "https://amsalejandro27.github.io/paxe-civoria/data.json";
const MAX_CAPTURAS = 6;
// Tope del HTML de resultados: el ejemplo del repo pesa ~19 KB; 10 MiB
// sobra para una página guardada y corta abusos. El workflow vuelve a
// comprobarlo al descargar (la Bot API tampoco deja bajar más de 20 MB).
const MAX_HTML_BYTES = 10 * 1024 * 1024;

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("PAXE buzón", { status: 200 });
    if (env.WEBHOOK_SECRET &&
        request.headers.get("x-telegram-bot-api-secret-token") !== env.WEBHOOK_SECRET) {
      return new Response("no", { status: 403 });
    }
    let update;
    try { update = await request.json(); } catch { return new Response("ok"); }
    try {
      if (update.callback_query) await onCallback(env, update.callback_query);
      else if (update.message) await onMessage(env, update.message);
    } catch (e) {
      // Nunca devolver error a Telegram: reintentaría el mismo update.
      console.log("error", e && e.stack || e);
    }
    return new Response("ok");
  },
};

// ---------- Telegram ----------
async function tg(env, metodo, params) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${metodo}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(params),
  });
  return r.json().catch(() => ({}));
}
const decir = (env, chat, texto, extra = {}) =>
  tg(env, "sendMessage", { chat_id: chat, text: texto, ...extra });
const botones = (filas) => ({ reply_markup: { inline_keyboard: filas } });

// ---------- Datos del partido ----------
async function miembros() {
  const r = await fetch(DATOS_URL, { cf: { cacheTtl: 300 } });
  const d = await r.json();
  return (d.miembros || []).filter((m) => m.pueblo);
}
const plano = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// ---------- Mensajes ----------
async function onMessage(env, msg) {
  const chat = msg.chat.id;
  const texto = (msg.text || "").trim();
  const esAdmin = String(chat) === String(env.ADMIN_CHAT_ID);

  if (texto === "/miid") return decir(env, chat, `Tu chat_id es ${chat}`);

  if (esAdmin && texto === "/verificados") {
    const bloques = [];
    for (const [titulo, prefijo] of [["Telegram", "verificado:"],
                                     ["Discord", "discord:verificado:"]]) {
      const lista = await env.BUZON.list({ prefix: prefijo });
      const lineas = [];
      for (const k of lista.keys) {
        const v = JSON.parse(await env.BUZON.get(k.name));
        lineas.push(`• ${v.nombre} (${v.pueblo})`);
      }
      bloques.push(titulo + ":\n" + (lineas.join("\n") || "• nadie todavía"));
    }
    return decir(env, chat, "Verificados\n\n" + bloques.join("\n\n"));
  }
  if (esAdmin && texto.startsWith("/revocar-discord ")) {
    const nombre = texto.slice(17).trim();
    const otro = await env.BUZON.get("discord:nombre:" + nombre);
    if (!otro) return decir(env, chat, `«${nombre}» no está verificado en Discord.`);
    await env.BUZON.delete("discord:verificado:" + otro);
    await env.BUZON.delete("discord:nombre:" + nombre);
    await env.BUZON.delete("discord:pendiente:" + otro);
    return decir(env, chat, `Revocado ${nombre} en Discord.`);
  }
  if (esAdmin && texto.startsWith("/revocar ")) {
    const nombre = texto.slice(9).trim();
    const otro = await env.BUZON.get("nombre:" + nombre);
    if (!otro) return decir(env, chat, `«${nombre}» no está verificado.`);
    await env.BUZON.delete("verificado:" + otro);
    await env.BUZON.delete("nombre:" + nombre);
    await env.BUZON.delete("capturas:" + otro);
    return decir(env, chat, `Revocado ${nombre}.`);
  }

  // Documento HTML de resultados electorales (.htm/.html): se entrega al
  // momento, sin pasar por la cola de capturas de encuestas.
  if (msg.document && esHtml(msg.document)) {
    return onResultado(env, chat, msg.document);
  }
  // Capturas: foto (la mayor resolución) o documento imagen.
  const fileId = msg.photo?.length ? msg.photo[msg.photo.length - 1].file_id
    : (msg.document?.mime_type?.startsWith("image/") ? msg.document.file_id : null);
  if (fileId) return onCaptura(env, chat, fileId);
  if (msg.document) {
    return decir(env, chat,
      "Eso no lo sé procesar. Para una encuesta mándame las capturas como " +
      "fotos; para un resultado electoral, el fichero HTML (.htm/.html) " +
      "guardado de la pantalla de resultados de Civoria, como documento.");
  }

  const verificado = await env.BUZON.get("verificado:" + chat, "json");
  if (texto === "/start" || texto === "/ayuda") {
    if (verificado) {
      return decir(env, chat,
        `Hola, ${verificado.nombre}. Mándame las capturas de la encuesta de ` +
        `${verificado.pueblo} (una o varias, que entre todas se vea la tabla ` +
        `entera) y pulsa «Enviar encuesta». Y para un resultado electoral, ` +
        `mándame como documento el HTML (.htm/.html) guardado de la pantalla ` +
        `de resultados de Civoria. Yo lo valido y te digo si se publica.`);
    }
    return presentarse(env, chat);
  }
  if (texto === "/quien") {
    return decir(env, chat, verificado
      ? `Estás verificado como ${verificado.nombre} (${verificado.pueblo}).`
      : "Aún no estás verificado. Escribe /start y dime quién eres.");
  }
  if (texto === "/cancelar") {
    await env.BUZON.delete("capturas:" + chat);
    return decir(env, chat, "Capturas descartadas.");
  }
  if (!verificado && texto && !texto.startsWith("/")) {
    // Ha escrito su nombre a mano en vez de pulsar un botón.
    const ms = await miembros();
    const m = ms.find((x) => plano(x.nombre) === plano(texto));
    if (m) return pedirAprobacion(env, chat, msg.from, m);
    return decir(env, chat,
      "No te encuentro con ese nombre. Elige quién eres en la lista:");
  }
  if (verificado) {
    return decir(env, chat,
      "Mándame las capturas de la encuesta como fotos y luego pulsa " +
      "«Enviar encuesta». Para un resultado electoral, mándame como " +
      "documento el HTML (.htm/.html) de la pantalla de resultados.");
  }
  return presentarse(env, chat);
}

async function presentarse(env, chat) {
  const ms = await miembros();
  const filas = [];
  for (let i = 0; i < ms.length; i += 2) {
    filas.push(ms.slice(i, i + 2).map((m) => ({
      text: `${m.nombre} · ${m.pueblo}`,
      callback_data: "soy:" + m.nombre,
    })));
  }
  return decir(env, chat,
    "Buzón de encuestas y resultados del PAXE. ¿Quién eres? Alejandro tiene " +
    "que aprobarte una sola vez; después podrás mandar las capturas de tu " +
    "pueblo y los resultados electorales sin claves.",
    botones(filas));
}

async function pedirAprobacion(env, chat, from, m) {
  const ya = await env.BUZON.get("nombre:" + m.nombre);
  if (ya && String(ya) !== String(chat)) {
    return decir(env, chat,
      `${m.nombre} ya está verificado en otro chat. Si eres tú y has cambiado ` +
      `de cuenta, avisa a Alejandro para que lo revoque y te apruebe de nuevo.`);
  }
  await env.BUZON.put("pendiente:" + chat,
    JSON.stringify({ nombre: m.nombre, pueblo: m.pueblo }));
  const tgNombre = [from?.first_name, from?.last_name].filter(Boolean).join(" ") +
    (from?.username ? ` (@${from.username})` : "");
  await decir(env, env.ADMIN_CHAT_ID,
    `🔔 Petición de verificación del buzón\nDice ser: ${m.nombre} (${m.pueblo})\n` +
    `Telegram: ${tgNombre || "sin nombre"}`,
    botones([[
      { text: "✅ Aprobar", callback_data: `apr:${chat}` },
      { text: "❌ Rechazar", callback_data: `rec:${chat}` },
    ]]));
  return decir(env, chat,
    `Petición enviada. En cuanto Alejandro te apruebe te aviso por aquí.`);
}

async function onCaptura(env, chat, fileId) {
  const verificado = await env.BUZON.get("verificado:" + chat, "json");
  if (!verificado) {
    await decir(env, chat, "Primero dime quién eres y espera la aprobación:");
    return presentarse(env, chat);
  }
  const capturas = (await env.BUZON.get("capturas:" + chat, "json")) || [];
  if (capturas.length >= MAX_CAPTURAS) {
    return decir(env, chat,
      `Ya tienes ${MAX_CAPTURAS} capturas, el máximo. Pulsa «Enviar encuesta» o /cancelar.`);
  }
  capturas.push(fileId);
  await env.BUZON.put("capturas:" + chat, JSON.stringify(capturas),
    { expirationTtl: 3600 });
  return decir(env, chat,
    `Captura ${capturas.length} recibida (${verificado.pueblo}). ` +
    `Manda más si la tabla no cabe en una, o envíala ya:`,
    botones([[
      { text: `📤 Enviar encuesta (${capturas.length})`, callback_data: "enviar" },
      { text: "🗑 Descartar", callback_data: "descartar" },
    ]]));
}

// ---------- Resultados electorales (HTML) ----------
// Tipo: extensión .htm/.html o MIME text/html. El contenido lo valida el
// procesador en GitHub; aquí solo se corta lo que ni es HTML ni cabe.
const esHtml = (doc) =>
  /\.(htm|html)$/i.test(doc.file_name || "") ||
  (doc.mime_type || "").startsWith("text/html");

async function onResultado(env, chat, doc) {
  const verificado = await env.BUZON.get("verificado:" + chat, "json");
  if (!verificado) {
    await decir(env, chat, "Primero dime quién eres y espera la aprobación:");
    return presentarse(env, chat);
  }
  if (doc.file_size && doc.file_size > MAX_HTML_BYTES) {
    return decir(env, chat,
      `Ese fichero pesa más de ${MAX_HTML_BYTES / 1024 / 1024} MB y no lo ` +
      `puedo procesar. Guarda solo la página de resultados de Civoria ` +
      `como HTML y vuelve a mandármela.`);
  }
  const ok = await dispararWorkflow(env, "resultado-telegram", {
    afiliado: verificado.nombre,
    pueblo: verificado.pueblo,
    chat_id: String(chat),
    file_id: doc.file_id,
    nombre_fichero: String(doc.file_name || "resultado.htm").slice(0, 200),
  });
  if (!ok) {
    return decir(env, chat,
      "No he podido entregar el resultado al sistema. Vuelve a mandarme " +
      "el fichero HTML en un rato.");
  }
  return decir(env, chat,
    "📨 Resultado entregado. Lo estoy validando; te digo en un minuto si se publica.");
}

// ---------- Botones ----------
async function onCallback(env, cb) {
  const chat = cb.message.chat.id;
  const data = cb.data || "";
  const responder = (texto) =>
    tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: texto });

  if (data.startsWith("soy:")) {
    const nombre = data.slice(4);
    const ms = await miembros();
    const m = ms.find((x) => x.nombre === nombre);
    await responder(m ? `Eres ${nombre}, pido aprobación…` : "No encontrado");
    if (m) await pedirAprobacion(env, chat, cb.from, m);
    return;
  }

  // Aprobación de una petición llegada por Discord: el estado vive en
  // las claves discord:* del mismo KV y el aviso al afiliado va por DM
  // de Discord. La aprobación se centraliza en este chat de Telegram.
  if (data.startsWith("aprd:") || data.startsWith("recd:")) {
    if (String(chat) !== String(env.ADMIN_CHAT_ID)) return responder("Solo Alejandro.");
    const destino = data.slice(5);
    const pend = await env.BUZON.get("discord:pendiente:" + destino, "json");
    if (!pend) return responder("Esa petición ya no está pendiente.");
    await env.BUZON.delete("discord:pendiente:" + destino);
    if (data.startsWith("aprd:")) {
      await env.BUZON.put("discord:verificado:" + destino, JSON.stringify(
        { nombre: pend.nombre, pueblo: pend.pueblo, desde: new Date().toISOString() }));
      await env.BUZON.put("discord:nombre:" + pend.nombre, String(destino));
      await avisarDiscord(env, destino,
        `✅ Ya estás verificado como **${pend.nombre}** (${pend.pueblo}). ` +
        `Manda las capturas de la encuesta de tu pueblo con el comando ` +
        "`/encuesta`, y los resultados electorales adjuntando el HTML " +
        "con `/resultado`, cuando quieras.");
      await responder(`Aprobado ${pend.nombre} (Discord)`);
      return decir(env, chat, `✅ ${pend.nombre} (${pend.pueblo}) verificado en Discord.`);
    }
    await avisarDiscord(env, destino,
      "Tu petición de verificación no ha sido aprobada. Habla con " +
      "Alejandro si crees que es un error.");
    await responder("Rechazado");
    return decir(env, chat, `❌ Petición de ${pend.nombre} (Discord) rechazada.`);
  }

  if (data.startsWith("apr:") || data.startsWith("rec:")) {
    if (String(chat) !== String(env.ADMIN_CHAT_ID)) return responder("Solo Alejandro.");
    const destino = data.slice(4);
    const pend = await env.BUZON.get("pendiente:" + destino, "json");
    if (!pend) return responder("Esa petición ya no está pendiente.");
    await env.BUZON.delete("pendiente:" + destino);
    if (data.startsWith("apr:")) {
      await env.BUZON.put("verificado:" + destino, JSON.stringify(
        { nombre: pend.nombre, pueblo: pend.pueblo, desde: new Date().toISOString() }));
      await env.BUZON.put("nombre:" + pend.nombre, String(destino));
      await decir(env, destino,
        `✅ Ya estás verificado como ${pend.nombre} (${pend.pueblo}). ` +
        `Mándame las capturas de la encuesta de tu pueblo cuando quieras, ` +
        `y los resultados electorales como documento HTML (.htm/.html).`);
      await responder(`Aprobado ${pend.nombre}`);
      return decir(env, chat, `✅ ${pend.nombre} (${pend.pueblo}) verificado.`);
    }
    await decir(env, destino,
      "Tu petición no ha sido aprobada. Habla con Alejandro si crees que es un error.");
    await responder("Rechazado");
    return decir(env, chat, `❌ Petición de ${pend.nombre} rechazada.`);
  }

  if (data === "descartar") {
    await env.BUZON.delete("capturas:" + chat);
    await responder("Descartadas");
    return decir(env, chat, "Capturas descartadas. Mándame otras cuando quieras.");
  }

  if (data === "enviar") {
    const verificado = await env.BUZON.get("verificado:" + chat, "json");
    const capturas = (await env.BUZON.get("capturas:" + chat, "json")) || [];
    if (!verificado) return responder("No estás verificado.");
    if (!capturas.length) return responder("No hay capturas que enviar.");
    await responder("Enviando…");
    const ok = await dispararWorkflow(env, "encuesta-telegram", {
      afiliado: verificado.nombre,
      pueblo: verificado.pueblo,
      chat_id: String(chat),
      capturas: capturas.join(","),
    });
    if (!ok) {
      return decir(env, chat,
        "No he podido entregar la encuesta al sistema. Tus capturas siguen " +
        "guardadas: vuelve a pulsar «Enviar encuesta» en un rato.");
    }
    await env.BUZON.delete("capturas:" + chat);
    return decir(env, chat,
      "📨 Encuesta entregada. La estoy validando; te digo en un minuto si se publica.");
  }
}

// Solo quien tiene el PAT puede disparar esto: la identidad del afiliado
// ya la garantizó la aprobación, no hace falta código de un solo uso.
async function dispararWorkflow(env, evento, payload) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/dispatches`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "user-agent": "paxe-buzon-bot",
      "content-type": "application/json",
    },
    body: JSON.stringify({ event_type: evento, client_payload: payload }),
  });
  if (!r.ok) console.log("dispatch", r.status, await r.text());
  return r.status === 204;
}

// Aviso por DM de Discord al afiliado aprobado/rechazado. Mejor esfuerzo:
// si falta el token o tiene los DM cerrados, la aprobación vale igual y
// puede comprobarlo con /quien en Discord.
async function avisarDiscord(env, userId, texto) {
  if (!env.DISCORD_BOT_TOKEN) return;
  const cab = { authorization: "Bot " + env.DISCORD_BOT_TOKEN,
                "content-type": "application/json" };
  try {
    const r = await fetch("https://discord.com/api/v10/users/@me/channels", {
      method: "POST", headers: cab,
      body: JSON.stringify({ recipient_id: String(userId) }),
    });
    const canal = await r.json().catch(() => ({}));
    if (!canal.id) return console.log("discord DM canal", r.status);
    await fetch(`https://discord.com/api/v10/channels/${canal.id}/messages`, {
      method: "POST", headers: cab,
      body: JSON.stringify({ content: texto.slice(0, 2000),
                             allowed_mentions: { parse: [] } }),
    });
  } catch (e) { console.log("discord DM", e); }
}
