# Urna de votaciones de afiliados

Los afiliados votan en `votaciones.html` con su código de afiliado (el
mismo del buzón de encuestas), un voto por afiliado en cada votación, y
el voto se guarda sin unirlo a quién lo emitió.

## Cómo está montado

- `votaciones.json` (raíz de la web) — las votaciones convocadas y la URL
  de la urna (`api`). Crear una votación = añadir un bloque a ese fichero
  en el repo; no hace falta tocar código.
- `votaciones.html` — la página. Sin `api` funciona en modo de prueba
  etiquetado: valida el código en el navegador y guarda el voto solo en
  ese navegador, sin contar en ningún recuento.
- `votaciones/worker.js` — Cloudflare Worker (gratis, sin servidor
  propio). Lee `votaciones.json` y `codigos.json` de la web publicada,
  valida el código, emite pases anónimos de un solo uso y guarda las
  papeletas en Cloudflare KV. No necesita ningún secreto.

### Anonimato, en dos pasos

1. **Pase** (`POST /pase`): el navegador deriva del código su clave de un
   solo uso (cadena Lamport, igual que el buzón; el código en claro nunca
   sale del navegador) y genera un pase aleatorio. El Worker comprueba
   que la clave es de un afiliado y que no ha pedido ya pase en esta
   votación, y guarda dos cosas sin relación entre sí: una marca de
   participación (un hash, sin nombre) y el hash del pase.
2. **Voto** (`POST /votar`), unos segundos después: solo viajan el pase y
   las opciones. El pase se quema y la papeleta se guarda con un
   identificador aleatorio. En esta petición no hay identidad alguna.

Lo que queda en KV: marcas de participación con hash, pases usados y
papeletas sueltas. Ninguna clave une una papeleta con un afiliado.

Límites honestos:

- Quien administre el Worker podría correlacionar la hora de pedir un
  pase con la hora de depositar un voto. La espera aleatoria de la web
  (4–9 segundos) y que el recuento solo enseñe totales lo dificultan,
  pero no es una garantía criptográfica de anonimato frente al operador.
- KV es eventualmente consistente: dos peticiones de pase simultáneas del
  mismo afiliado podrían, en teoría, colarse las dos. Con 13 afiliados
  el riesgo es remoto; si algún día importa, se pasa a Durable Objects.
- Votar no consume usos del código del buzón: la misma clave vale para
  cada votación (la marca de participación es por votación). Si a un
  afiliado se le filtra su código, quien lo tenga puede votar por él
  hasta que se le genere uno nuevo, igual que con el buzón.
- El censo es quien tenga código en `codigos.json`. Los afiliados nuevos
  sin código no pueden votar hasta que se les genere uno
  (`scripts/generar_codigos.py --solo-nuevos`).

## Crear una votación (Alejandro)

Edita `votaciones.json` en el repo y añade un bloque a `votaciones`:

```json
{
  "id": "ejemplo-2027-01",
  "titulo": "¿Qué hacemos con…?",
  "descripcion": "Contexto breve para decidir.",
  "opciones": ["Opción A", "Opción B", "Abstención"],
  "max_opciones": 1,
  "apertura": "2027-01-01T00:00:00+01:00",
  "cierre": "2027-01-07T21:00:00+01:00",
  "resultados": "directo",
  "prueba": false
}
```

- `id`: único y sin espacios; no lo reutilices nunca (las marcas de
  participación y las papeletas cuelgan de él).
- `max_opciones`: 1 para elegir una; más si se pueden marcar varias.
- `resultados`: `"directo"` para ver el recuento mientras se vota, o
  `"al-cerrar"` para no enseñar nada hasta el cierre (la participación
  se ve siempre).
- `prueba`: `true` solo para la votación de ejemplo; bórrala cuando
  convoques la primera de verdad.

## Puesta en marcha de la urna (una sola vez, ~10 min)

Sin esto, la página queda en modo de prueba. No hay secretos: nada que
pegar en ningún chat.

1. En [cloudflare.com](https://cloudflare.com), con la misma cuenta del
   bot del buzón: **Workers & Pages → Create → Worker**, nombre
   `paxe-votaciones`, y pega el contenido de `votaciones/worker.js`
   como código del Worker. Despliega.
2. **Storage & Databases → KV → Create namespace**, nombre
   `paxe-votaciones` (o el que quieras).
3. En el Worker: **Settings → Bindings → Add → KV namespace**, nombre de
   variable `VOTACIONES`, y elige el espacio creado. Vuelve a desplegar
   si te lo pide.
4. Copia la URL del Worker (algo como
   `https://paxe-votaciones.<tu-cuenta>.workers.dev`) y ponla en el
   campo `api` de `votaciones.json` en el repo. Al publicarse la web,
   la urna queda en directo y desaparece el aviso de modo de prueba.

Con `wrangler` sería: `wrangler kv namespace create VOTACIONES`, pegar
el id en `votaciones/wrangler.toml` y `wrangler deploy` desde
`votaciones/`.

Comprobación rápida: abre la URL del Worker en el navegador; debe
responder `{"ok":true,"servicio":"Urna PAXE"}`.
