#!/usr/bin/env python3
"""Buzón automático de encuestas del PAXE.

Lee un issue de GitHub (título «Encuesta: <pueblo>», cuerpo con las líneas
«Afiliado:», «Pueblo:», «Token:» y la captura adjunta), valida el token de
un solo uso contra codigos.json (cadena Lamport: solo se guardan hashes),
extrae la tabla «Intención de voto por grupos» con OCR (tesseract) y, si
todo valida, actualiza data.json > sondeos y rota el token.

Sin --publicar solo comprueba y no toca ningún fichero (pruebas).
Escribe el resultado en resultado-encuesta.json y el comentario para el
issue en comentario-encuesta.md. Código de salida 0 si valida, 2 si no.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import unicodedata
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

GRUPOS = ["Jóvenes", "Familias", "Mayores", "Comercio", "Total"]
PALETA = ["#5b8dd9", "#c0392b", "#e0a800", "#9333ea", "#65a30d",
          "#0e7c86", "#14b8a6", "#2563eb", "#d97706", "#db2777"]


def sin_acentos(s):
    return "".join(c for c in unicodedata.normalize("NFD", s)
                   if unicodedata.category(c) != "Mn").lower()


def sha256_hex(texto):
    return hashlib.sha256(texto.encode()).hexdigest()


# ---------- OCR ----------
def preparar_imagen(ruta):
    """Invierte si es captura oscura y amplía: así tesseract lee las siglas."""
    from PIL import Image, ImageOps
    im = Image.open(ruta).convert("L")
    media = sum(im.resize((50, 50)).getdata()) / 2500
    if media < 128:
        im = ImageOps.invert(im)
    escala = max(1, round(1600 / im.width))
    if escala > 1:
        im = im.resize((im.width * escala, im.height * escala), Image.LANCZOS)
    salida = ruta + ".prep.png"
    im.save(salida)
    return salida


def ocr(ruta):
    prep = preparar_imagen(ruta)
    for idioma in ("spa", "eng"):
        try:
            r = subprocess.run(
                ["tesseract", prep, "stdout", "--psm", "6", "-l", idioma],
                capture_output=True, text=True, timeout=120)
            if r.returncode == 0 and "%" in r.stdout:
                return r.stdout
        except FileNotFoundError:
            raise RuntimeError("tesseract no está instalado en el runner")
    return ""


def extraer_tabla(texto):
    """Devuelve (siglas, filas{grupo:[%...]}, concejales) o lanza ValueError."""
    lineas = [l.strip() for l in texto.splitlines() if l.strip()]
    filas = {}
    concejales = None
    siglas = None
    for linea in lineas:
        plana = sin_acentos(linea)
        grupo = next((g for g in GRUPOS if plana.startswith(sin_acentos(g)[:4])), None)
        if grupo:
            nums = [int(n) for n in re.findall(r"(\d{1,3})\s*%", linea)]
            if nums:
                filas[grupo] = nums
            continue
        if plana.startswith("concej"):
            resto = re.sub(r"^\S+", "", linea)  # fuera la etiqueta «Concejales»
            concejales = [int(n) for n in
                          re.findall(r"(?<![\d%])([0-9oO])(?![\d%])",
                                     resto.replace("o", "0").replace("O", "0"))]
            continue
        # Cabecera de columnas: «Tú VF IF RF VDF» (Tú puede salir Tu/Tu con acento)
        tokens = linea.split()
        if tokens and sin_acentos(tokens[0]) in ("tu", "paxe") and len(tokens) >= 2:
            siglas = ["PAXE"] + [t.upper().strip(".,|") for t in tokens[1:]
                                 if re.fullmatch(r"[A-Za-zÁÉÍÓÚÑ0-9]{1,7}", t)]
    if not siglas:
        raise ValueError("no se ha reconocido la cabecera de columnas (Tú + siglas rivales)")
    return siglas, filas, concejales


# ---------- Validación ----------
def validar(siglas, filas, concejales, pueblo, datos):
    fallos = []
    pueblos = {m.get("pueblo") for m in datos.get("miembros", []) if m.get("pueblo")}
    pueblos |= set(datos.get("sondeos", {})) | set(datos.get("fuerzas", {}))
    if pueblo not in pueblos:
        fallos.append(f"pueblo no reconocido: «{pueblo}»")
    if "Total" not in filas:
        fallos.append("falta la fila Total")
    for grupo, nums in filas.items():
        if len(nums) != len(siglas):
            fallos.append(f"la fila {grupo} tiene {len(nums)} valores y hay "
                          f"{len(siglas)} columnas")
        elif not 95 <= sum(nums) <= 105:
            fallos.append(f"la fila {grupo} suma {sum(nums)} % (debe sumar ~100)")
        if any(n < 0 or n > 100 for n in nums):
            fallos.append(f"la fila {grupo} tiene un porcentaje imposible")
    pleno = None
    if concejales is None:
        fallos.append("falta la fila Concejales")
    elif len(concejales) != len(siglas):
        fallos.append(f"la fila Concejales tiene {len(concejales)} valores y hay "
                      f"{len(siglas)} columnas")
    else:
        pleno_conocido = ((datos.get("fuerzas", {}).get(pueblo) or {}).get("pleno")
                          or (datos.get("sondeos", {}).get(pueblo) or {}).get("pleno"))
        if pleno_conocido and sum(concejales) != pleno_conocido:
            fallos.append(f"los concejales suman {sum(concejales)} y el pleno de "
                          f"{pueblo} es de {pleno_conocido}")
        pleno = pleno_conocido or sum(concejales)
        if not pleno or pleno > 25:
            fallos.append(f"pleno imposible: {pleno}")
    return fallos, pleno


def validar_token(codigos, afiliado, pueblo, token):
    entrada = next((c for c in codigos if c["nombre"] == afiliado), None)
    if entrada is None:
        return None, f"afiliado sin código registrado: «{afiliado}»"
    if entrada["pueblo"] != pueblo:
        return None, (f"el código de {afiliado} es para {entrada['pueblo']}, "
                      f"no para {pueblo}")
    if entrada.get("restantes", 0) <= 0:
        return None, f"el código de {afiliado} se ha agotado; pide uno nuevo"
    if not token or sha256_hex(token.strip().lower()) != entrada["hash"]:
        return None, "el código no cuadra (o ya se usó este envío)"
    return entrada, None


# ---------- Issue ----------
def campo(cuerpo, nombre):
    m = re.search(rf"^{nombre}:\s*(.+)$", cuerpo, re.M | re.I)
    return m.group(1).strip() if m else ""


def imagenes_del_cuerpo(cuerpo):
    urls = re.findall(r"!\[[^\]]*\]\((https?://[^)\s]+)\)", cuerpo)
    urls += re.findall(r'<img[^>]+src="(https?://[^"]+)"', cuerpo)
    return urls


def descargar(url, destino):
    req = urllib.request.Request(url, headers={"User-Agent": "paxe-encuestas"})
    with urllib.request.urlopen(req, timeout=60) as r, open(destino, "wb") as f:
        f.write(r.read())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--publicar", action="store_true",
                    help="actualiza data.json y rota el token si valida")
    ap.add_argument("--imagen", help="ruta local de la captura (pruebas)")
    ap.add_argument("--pueblo", default="")
    ap.add_argument("--afiliado", default="")
    ap.add_argument("--token", default="")
    ap.add_argument("--prueba", action="store_true",
                    help="solo OCR+validación de tabla, sin código ni publicar")
    args = ap.parse_args()
    if args.prueba and args.publicar:
        ap.error("--prueba no se puede combinar con --publicar")

    cuerpo = os.environ.get("ISSUE_BODY", "")
    pueblo = args.pueblo or campo(cuerpo, "Pueblo")
    afiliado = args.afiliado or campo(cuerpo, "Afiliado")
    token = args.token or campo(cuerpo, "Token")

    datos = json.load(open("data.json", encoding="utf-8"))
    codigos = json.load(open("codigos.json", encoding="utf-8"))["codigos"]

    fallos = []
    entrada = None
    if not args.prueba:
        entrada, fallo_token = validar_token(codigos, afiliado, pueblo, token)
        if fallo_token:
            fallos.append(fallo_token)

    siglas = filas = concejales = pleno = None
    if not fallos:
        rutas = []
        if args.imagen:
            rutas = [args.imagen]
        else:
            for i, url in enumerate(imagenes_del_cuerpo(cuerpo)):
                destino = os.path.join(tempfile.mkdtemp(), f"captura{i}.png")
                try:
                    descargar(url, destino)
                    rutas.append(destino)
                except Exception as e:
                    fallos.append(f"no se pudo descargar la captura: {e}")
            if not rutas and not fallos:
                fallos.append("el envío no lleva captura adjunta")
        for ruta in rutas:
            try:
                siglas, filas, concejales = extraer_tabla(ocr(ruta))
                break
            except Exception as e:
                fallos.append(f"OCR: {e}")
        if siglas:
            fallos_tabla, pleno = validar(siglas, filas, concejales, pueblo, datos)
            fallos += fallos_tabla

    ok = not fallos
    resumen = None
    if ok:
        fecha = datetime.now(ZoneInfo("Europe/Madrid")).strftime("%d-%m-%Y")
        previos = {p["nombre"]: p.get("color") for p in
                   (datos.get("sondeos", {}).get(pueblo) or {}).get("partidos", [])}
        partidos = []
        for i, sigla in enumerate(siglas):
            partidos.append({
                "nombre": sigla,
                "color": "#7fb800" if sigla == "PAXE" else
                         previos.get(sigla) or PALETA[(i - 1) % len(PALETA)],
                "voto": filas["Total"][i],
                "concejales": concejales[i],
                "real": True,
                "horquilla": 0,
            })
        sondeo = {
            "fecha": fecha,
            "pleno": pleno,
            "oficial": True,
            "fuente": f"Encuesta de Civoria enviada por {afiliado}",
            "remitente": afiliado,
            "nota": (f"Encuesta oficial de Civoria (intención de voto por grupos) "
                     f"enviada por {afiliado} el {fecha} y validada automáticamente."),
            "partidos": partidos,
            "grupos": {g: dict(zip(siglas, filas[g])) for g in GRUPOS if g in filas},
        }
        resumen = {"pueblo": pueblo, "afiliado": afiliado, "fecha": fecha,
                   "pleno": pleno, "siglas": siglas, "filas": filas,
                   "concejales": concejales}
        if args.publicar:
            datos.setdefault("sondeos", {})[pueblo] = sondeo
            with open("data.json", "w", encoding="utf-8") as f:
                json.dump(datos, f, ensure_ascii=False, indent=1)
                f.write("\n")
            # Rota el token: el eslabón revelado pasa a ser el hash guardado.
            entrada["hash"] = token.strip().lower()
            entrada["restantes"] -= 1
            with open("codigos.json", "w", encoding="utf-8") as f:
                json.dump({"codigos": codigos}, f, ensure_ascii=False, indent=1)
                f.write("\n")

    if ok:
        tabla = "\n".join(
            f"| {g} | " + " | ".join(f"{n} %" for n in filas[g]) + " |"
            for g in GRUPOS if g in filas)
        comentario = (
            f"✅ Encuesta de **{pueblo}** validada"
            + (" y publicada en la web " if args.publicar
               else " (prueba, sin publicar) ") +
            f"(Sondeo semanal), enviada por {afiliado}.\n\n"
            f"| Grupo | " + " | ".join(siglas) + " |\n|---|" +
            "---|" * len(siglas) + f"\n{tabla}\n"
            f"| Concejales | " + " | ".join(str(c) for c in concejales) + " |\n")
    else:
        comentario = ("❌ La encuesta no ha pasado la validación automática y "
                      "**no se ha publicado nada**:\n\n" +
                      "\n".join(f"- {f}" for f in fallos) +
                      "\n\nRevisa la captura (que se vea la tabla entera) y "
                      "vuelve a enviarla desde el buzón de la web. Tu código "
                      "sigue valiendo: no se ha consumido.")
    with open("resultado-encuesta.json", "w", encoding="utf-8") as f:
        json.dump({"ok": ok, "fallos": fallos, "resumen": resumen},
                  f, ensure_ascii=False, indent=1)
    with open("comentario-encuesta.md", "w", encoding="utf-8") as f:
        f.write(comentario)
    print(comentario)
    return 0 if ok else 2


if __name__ == "__main__":
    sys.exit(main())
