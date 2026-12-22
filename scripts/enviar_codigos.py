#!/usr/bin/env python3
"""Manda los códigos nuevos del buzón a escipion@muse.ai por SMTP.

Secretos necesarios en el repo (Settings > Secrets > Actions):
  SMTP_HOST  servidor, p. ej. smtp.gmail.com
  SMTP_PORT  puerto, p. ej. 587
  SMTP_USER  cuenta que envía
  SMTP_PASS  contraseña o clave de aplicación de esa cuenta
  SMTP_FROM  remitente verificado (Brevo rechaza el login como remitente)
Sin ellos el paso de generación ni siquiera crea los códigos (ver
codigos_nuevos.py), así que ningún código se pierde.
"""
import os
import smtplib
import ssl
from email.message import EmailMessage

destino = os.environ.get("CODIGOS_NUEVOS_TXT", "/tmp/codigos-nuevos.txt")
codigos = open(destino, encoding="utf-8").read().strip()
if not codigos:
    raise SystemExit("No hay códigos nuevos que enviar")

msg = EmailMessage()
msg["Subject"] = "PAXE: códigos nuevos del buzón de encuestas"
msg["From"] = os.environ.get("SMTP_FROM") or os.environ["SMTP_USER"]
msg["To"] = "escipion@muse.ai"
msg.set_content(
    "Afiliados nuevos con código del buzón de encuestas generado "
    "automáticamente. Pásaselos a Alejandro en privado para que los "
    "reparta; no los publiques en ningún sitio.\n\n" + codigos + "\n")

host = os.environ["SMTP_HOST"]
puerto = int(os.environ.get("SMTP_PORT", "587"))
with smtplib.SMTP(host, puerto, timeout=60) as smtp:
    smtp.starttls(context=ssl.create_default_context())
    smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASS"])
    smtp.send_message(msg)
print("Correo enviado a escipion@muse.ai")
