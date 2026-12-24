// Registra los slash commands del bot de Discord (una sola vez, y otra
// vez si cambian los comandos en worker.js: p. ej. al añadir /resultado
// hay que volver a ejecutarlo para que Discord lo ofrezca). La lista sale
// de COMANDOS en worker.js, así que aquí no hay nada que tocar.
//
// Uso, sin que el token pase por el chat ni quede en el historial si se
// puede evitar (variables de la sesión del terminal):
//   DISCORD_BOT_TOKEN=... DISCORD_APP_ID=... node registrar-comandos.mjs
// Con DISCORD_GUILD_ID=... los registra solo en ese servidor: aparecen al
// instante (recomendado para el servidor del partido). Sin él, globales:
// valen también por DM con el bot, pero Discord puede tardar en
// propagarlos.
import { COMANDOS } from "./worker.js";

const token = process.env.DISCORD_BOT_TOKEN;
const appId = process.env.DISCORD_APP_ID;
const guildId = process.env.DISCORD_GUILD_ID;
if (!token || !appId) {
  console.error("Faltan DISCORD_BOT_TOKEN y/o DISCORD_APP_ID en el entorno.");
  process.exit(1);
}

// En comandos de servidor, contexts/integration_types no aplican.
const comandos = guildId
  ? COMANDOS.map(({ integration_types, contexts, ...c }) => c)
  : COMANDOS;
const url = guildId
  ? `https://discord.com/api/v10/applications/${appId}/guilds/${guildId}/commands`
  : `https://discord.com/api/v10/applications/${appId}/commands`;

const r = await fetch(url, {
  method: "PUT",
  headers: { authorization: "Bot " + token, "content-type": "application/json" },
  body: JSON.stringify(comandos),
});
const d = await r.json().catch(() => ({}));
if (!r.ok) {
  console.error("Discord respondió", r.status, JSON.stringify(d, null, 2));
  process.exit(1);
}
console.log(`Registrados ${d.length} comandos` +
  (guildId ? ` en el servidor ${guildId}` : " globales") +
  ": " + d.map((c) => "/" + c.name).join(", "));
