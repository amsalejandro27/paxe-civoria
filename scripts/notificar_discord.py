#!/usr/bin/env python3
"""Responde al afiliado por DM de Discord con el resultado de su envío.

Lee el comentario que le diga el workflow en COMENTARIO
(comentario-encuesta.md de procesar_encuesta.py, o
comentario-resultados.md de procesar_resultados.py), adapta la tabla a
texto legible en Discord y lo manda por DM al usuario del envío. Si el
procesamiento ni siquiera llegó a escribir comentario, manda un aviso
genérico. Nunca falla el workflow por no poder notificar: solo avisa en
el log.
"""
import json
import os
import urllib.request

API = "https://discord.com/api/v10"


def texto_discord(md):
    lineas = []
    for linea in md.splitlines():
        if linea.startswith("|"):
            celdas = [c.strip() for c in linea.strip("|").split("|")]
            if all(set(c) <= set("-: ") for c in celdas):
                continue
            linea = " · ".join(celdas)
        lineas.append(linea)
    texto = "\n".join(lineas).strip()
    texto = texto.replace("vuelve a enviarla desde el buzón de la web",
                          "vuelve a mandármela con el comando /encuesta")
    # El comentario de resultados dice solo «desde el buzón» (sin «de la web»).
    texto = texto.replace("vuelve a enviarla desde el buzón",
                          "vuelve a mandármela con el comando /resultado")
    texto = texto.replace(" Tu código sigue valiendo: no se ha consumido.", "")
    return texto[:1900]


def pedir(token, ruta, datos):
    req = urllib.request.Request(
        API + ruta, data=json.dumps(datos).encode(),
        headers={"authorization": "Bot " + token,
                 "content-type": "application/json",
                 "user-agent": "paxe-buzon-discord"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def main():
    token = os.environ.get("BOT_TOKEN", "")
    user_id = os.environ.get("USER_ID", "")
    if not token or not user_id:
        print("Sin BOT_TOKEN o USER_ID: no se notifica.")
        return
    comentario = os.environ.get("COMENTARIO", "comentario-encuesta.md")
    try:
        texto = texto_discord(open(comentario, encoding="utf-8").read())
    except OSError:
        if "resultados" in comentario:
            texto = ("❌ Algo falló al procesar tu resultado electoral y no "
                     "se ha publicado nada. Vuelve a mandármelo en un rato "
                     "con /resultado.")
        else:
            texto = ("❌ Algo falló al procesar tu encuesta y no se ha "
                     "publicado nada. Vuelve a mandármela en un rato con "
                     "/encuesta.")
    try:
        canal = pedir(token, "/users/@me/channels",
                      {"recipient_id": str(user_id)})
        pedir(token, f"/channels/{canal['id']}/messages",
              {"content": texto, "allowed_mentions": {"parse": []}})
        print("Notificado por DM de Discord.")
    except Exception as e:
        print("No se pudo notificar (¿DM cerrados?):", e)


if __name__ == "__main__":
    main()
