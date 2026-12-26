// Urna de votaciones de afiliados del PAXE (Cloudflare Worker).
//
// Cómo se vota sin unir identidad y voto, en dos pasos separados:
//   1. POST /pase  {votacion, token, pase_hash}
//      El token es el eslabón de la cadena Lamport del código de afiliado
//      (el mismo del buzón; el código en claro nunca sale del navegador).
//      El Worker comprueba que sha256(token) está en codigos.json, que ese
//      afiliado no ha pedido ya pase en esta votación (clave de
//      participación = sha256(token + votacion), sin nombre) y guarda el
//      hash del pase que ha generado el navegador. No se guarda ninguna
//      relación entre la clave de participación y el pase.
//   2. POST /votar {votacion, pase, opciones}
//      Solo viaja el pase (aleatorio, de un solo uso) y las opciones. El
//      Worker comprueba que el pase existe y no se ha usado, lo quema y
//      guarda la papeleta con un id aleatorio: voto:<votacion>:<uuid>.
//      En esta petición no hay token ni identidad de ningún tipo.
//
// Lo que queda guardado en KV, sin ninguna clave que una las dos mitades:
//   participacion:<votacion>:<hash>  -> "1"        (quién ha votado: no)
//   pase:<votacion>:<hash del pase>  -> "sin usar" / "usado"
//   voto:<votacion>:<uuid>           -> ["Opción", ...]
//
// Las definiciones (título, opciones, cierre, resultados en directo o al
// cerrar) viven en votaciones.json de la web y el censo en codigos.json;
// el Worker los lee de GitHub Pages. Crear una votación = editar ese
// fichero en el repo. No hay secretos que configurar.
//
// Estado en Cloudflare KV (binding VOTACIONES). Despliegue: ver README.md.

const SITIO = "https://amsalejandro27.github.io/paxe-civoria";
const ORIGEN = "https://amsalejandro27.github.io";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return respuesta(null, 204);
    try {
      if (request.method === "GET" && url.pathname === "/estado")
        return await estado(env, url.searchParams.get("votacion") || "");
      if (request.method === "POST" && url.pathname === "/pase")
        return await pedirPase(env, await cuerpo(request));
      if (request.method === "POST" && url.pathname === "/votar")
        return await votar(env, await cuerpo(request));
      if (request.method === "GET" && url.pathname === "/")
        return respuesta({ ok: true, servicio: "Urna PAXE" });
      return respuesta({ error: "Ruta no encontrada." }, 404);
    } catch (e) {
      console.log("error", (e && e.stack) || e);
      return respuesta({ error: "Error interno de la urna." }, 500);
    }
  },
};

function respuesta(datos, status = 200) {
  return new Response(datos === null ? null : JSON.stringify(datos), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": ORIGEN,
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "cache-control": "no-store",
    },
  });
}

async function cuerpo(request) {
  try { return await request.json(); } catch { return {}; }
}

async function sha256Hex(txt) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Definiciones y censo desde la web publicada (caché corta: un cierre
// recién editado tarda como mucho un minuto en verse aquí).
async function definiciones(env) {
  const base = (env && env.SITIO_URL) || SITIO;
  const [rv, rc] = await Promise.all([
    fetch(base + "/votaciones.json", { cf: { cacheTtl: 60 } }),
    fetch(base + "/codigos.json", { cf: { cacheTtl: 60 } }),
  ]);
  if (!rv.ok || !rc.ok) throw new Error("No se leen votaciones.json/codigos.json");
  const v = await rv.json();
  const c = await rc.json();
  return { votaciones: v.votaciones || [], codigos: c.codigos || [] };
}

function buscarVotacion(votaciones, id) {
  return votaciones.find((v) => v.id === id) || null;
}

// abierta | no-abierta (aún) | cerrada, según apertura/cierre ISO.
function fase(v, ahora = Date.now()) {
  if (v.pendiente) return "pendiente";
  if (v.apertura && ahora < Date.parse(v.apertura)) return "no-abierta";
  if (v.cierre && ahora >= Date.parse(v.cierre)) return "cerrada";
  return "abierta";
}

async function contar(env, prefijo) {
  let total = 0, cursor;
  do {
    const lista = await env.VOTACIONES.list({ prefix: prefijo, cursor });
    total += lista.keys.length;
    cursor = lista.list_complete ? null : lista.cursor;
  } while (cursor);
  return total;
}

async function recuento(env, v) {
  const conteo = Object.fromEntries((v.opciones || []).map((o) => [o, 0]));
  let papeletas = 0, cursor;
  do {
    const lista = await env.VOTACIONES.list({ prefix: "voto:" + v.id + ":", cursor });
    for (const k of lista.keys) {
      const opciones = await env.VOTACIONES.get(k.name, "json");
      if (!Array.isArray(opciones)) continue;
      papeletas++;
      for (const o of opciones) if (o in conteo) conteo[o]++;
    }
    cursor = lista.list_complete ? null : lista.cursor;
  } while (cursor);
  return { papeletas, conteo };
}

// GET /estado?votacion=<id>: participación siempre; resultados solo si la
// votación los muestra en directo o ya ha cerrado.
async function estado(env, id) {
  const { votaciones, codigos } = await definiciones(env);
  const v = buscarVotacion(votaciones, id);
  if (!v) return respuesta({ error: "Esa votación no existe." }, 404);
  const f = fase(v);
  const { papeletas, conteo } = await recuento(env, v);
  const verResultados = v.resultados === "directo" || f === "cerrada";
  return respuesta({
    votacion: v.id,
    fase: f,
    censo: codigos.length,
    participacion: papeletas,
    resultados: verResultados ? conteo : null,
  });
}

// POST /pase: valida afiliado y un solo pase por afiliado y votación.
async function pedirPase(env, datos) {
  const { votacion: id, token, pase_hash: paseHash } = datos || {};
  if (!id || !/^[0-9a-f]{64}$/.test(token || "") || !/^[0-9a-f]{64}$/.test(paseHash || ""))
    return respuesta({ error: "Petición incompleta." }, 400);
  const { votaciones, codigos } = await definiciones(env);
  const v = buscarVotacion(votaciones, id);
  if (!v) return respuesta({ error: "Esa votación no existe." }, 404);
  if (fase(v) !== "abierta")
    return respuesta({ error: "La votación no está abierta." }, 409);

  // El token es el eslabón Lamport vigente: su hash tiene que ser el
  // guardado en codigos.json para algún afiliado con usos restantes.
  const hashToken = await sha256Hex(token);
  const afiliado = codigos.find((c) => c.restantes > 0 && c.hash === hashToken);
  if (!afiliado)
    return respuesta({ error: "Ese código no se reconoce." }, 403);

  // Participación sin nombre: del token solo queda este hash por votación.
  const claveParticipacion =
    "participacion:" + id + ":" + (await sha256Hex(token + ":" + id));
  if (await env.VOTACIONES.get(claveParticipacion))
    return respuesta({ error: "Ya has votado en esta votación." }, 409);

  const clavePase = "pase:" + id + ":" + paseHash;
  if (await env.VOTACIONES.get(clavePase))
    return respuesta({ error: "Pase repetido; inténtalo otra vez." }, 409);

  // El pase caduca poco después del cierre; la participación se conserva.
  const ttlPase = Math.max(60,
    Math.floor((Date.parse(v.cierre || "") - Date.now()) / 1000) + 3600);
  await env.VOTACIONES.put(claveParticipacion, "1");
  await env.VOTACIONES.put(clavePase, "sin usar",
    Number.isFinite(ttlPase) ? { expirationTtl: ttlPase } : {});
  return respuesta({ ok: true });
}

// POST /votar: solo pase + opciones. Nada que identifique al afiliado.
async function votar(env, datos) {
  const { votacion: id, pase, opciones } = datos || {};
  if (!id || typeof pase !== "string" || pase.length < 32 || pase.length > 128 ||
      !Array.isArray(opciones) || !opciones.length)
    return respuesta({ error: "Petición incompleta." }, 400);
  const { votaciones } = await definiciones(env);
  const v = buscarVotacion(votaciones, id);
  if (!v) return respuesta({ error: "Esa votación no existe." }, 404);
  if (fase(v) !== "abierta")
    return respuesta({ error: "La votación no está abierta." }, 409);

  const max = Math.max(1, v.max_opciones || 1);
  const elegidas = [...new Set(opciones)];
  if (elegidas.length > max ||
      elegidas.some((o) => !(v.opciones || []).includes(o)))
    return respuesta({ error: "Opción no válida." }, 400);

  const clavePase = "pase:" + id + ":" + (await sha256Hex(pase));
  const estadoPase = await env.VOTACIONES.get(clavePase);
  if (!estadoPase)
    return respuesta({ error: "Pase no válido o caducado." }, 403);
  if (estadoPase !== "sin usar")
    return respuesta({ error: "Ese pase ya se ha usado." }, 409);

  // Quemar el pase antes de guardar la papeleta: si algo falla a mitad,
  // se pierde un voto, pero nunca se duplica.
  await env.VOTACIONES.put(clavePase, "usado");
  await env.VOTACIONES.put(
    "voto:" + id + ":" + crypto.randomUUID(), JSON.stringify(elegidas));
  return respuesta({ ok: true });
}
