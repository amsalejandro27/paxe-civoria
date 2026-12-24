#!/usr/bin/env python3
"""Responde al afiliado por Telegram con el resultado de su envío.

Lee el comentario que le diga el workflow en COMENTARIO
(comentario-encuesta.md de procesar_encuesta.py, o
comentario-resultados.md de procesar_resultados.py), lo deja en texto
plano y lo manda al chat del envío. Si el procesamiento ni siquiera
llegó a escribir comentario, manda un aviso genérico. Nunca falla el
workflow por no poder notificar: solo avisa en el log.
"""
import json
import os
import re
import urllib.request


def texto_plano(md):
    md = re.sub(r"\*\*(.+?)\*\*", r"\1", md)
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
                          "vuelve a mandármela por aquí")
    # El comentario de resultados dice solo «desde el buzón» (sin «de la web»).
    texto = texto.replace("vuelve a enviarla desde el buzón",
                          "vuelve a mandármela por aquí")
    texto = texto.replace(" Tu código sigue valiendo: no se ha consumido.", "")
    return texto


def main():
    token = os.environ.get("BOT_TOKEN", "")
    chat = os.environ.get("CHAT_ID", "")
    if not token or not chat:
        print("Sin BOT_TOKEN o CHAT_ID: no se notifica.")
        return
    comentario = os.environ.get("COMENTARIO", "comentario-encuesta.md")
    try:
        texto = texto_plano(open(comentario, encoding="utf-8").read())
    except OSError:
        que, lo = ("tu resultado electoral", "lo") \
            if "resultados" in comentario else ("tu encuesta", "la")
        texto = (f"❌ Algo falló al procesar {que} y no se ha publicado "
                 f"nada. Vuelve a mandárme{lo} en un rato.")
    datos = json.dumps({"chat_id": chat, "text": texto[:4000]}).encode()
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/sendMessage", data=datos,
        headers={"content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print("Notificado:", r.status)
    except Exception as e:
        print("No se pudo notificar:", e)


if __name__ == "__main__":
    main()
