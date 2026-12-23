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
def preparar_imagen(ruta, umbral=160, autocontrast=None):
    """Invierte si es captura oscura y amplía: así tesseract lee las siglas."""
    from PIL import Image, ImageOps
    im = Image.open(ruta).convert("L")
    media = sum(im.resize((50, 50)).getdata()) / 2500
    if media < 128:
        im = ImageOps.invert(im)
    if autocontrast:
        im = ImageOps.autocontrast(im, cutoff=autocontrast)
    escala = max(1, round(1600 / im.width))
    if escala > 1:
        im = im.resize((im.width * escala, im.height * escala), Image.LANCZOS)
    # Umbral: sin él, tesseract confunde el 7 con el 1 en la tabla oscura.
    im = im.point(lambda p: 255 if p > umbral else 0)
    salida = ruta + ".prep.png"
    im.save(salida)
    return salida


# Variantes de preprocesado para reintentar cuando la lectura principal no
# valida. Ninguna sirve para todo: con umbral 160 la captura de Santa María
# del Tiétar (636 px, tabla oscura) leía el 7 del Total como 1 y el 25 de
# Comercio como 29, y la fila Total sumaba 94; con umbral 180 o autocontraste
# se lee exacta, pero esas variantes rompen la cabecera de Arévalo o las
# siglas de Fontiveros (VF -> VE). Por eso la principal manda si valida, y
# si no se vota entre variantes por captura y se prueba cada una por separado.
VARIANTES_OCR = [
    ("principal", {}),
    ("umbral 180", {"umbral": 180}),
    ("autocontraste 2", {"autocontrast": 2}),
    ("autocontraste 1", {"autocontrast": 1}),
]


def ocr(ruta, **opciones):
    prep = preparar_imagen(ruta, **opciones)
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


def _normalizar_sigla(t):
    """Sigla tal como la lee el OCR -> sigla limpia, o None si no lo es.

    Acepta confusiones típicas: «lA» por IA (ele minúscula), «1A», «0» por O.
    Exige alguna mayúscula para no tomar palabras normales («municipal»,
    «Pase» solo no basta: hace falta que la línea entera case con la tabla).
    """
    if not re.fullmatch(r"[A-Za-zÁÉÍÓÚÑáéíóúñ0-9]{1,7}", t):
        return None
    if not any(c.isalpha() for c in t) or not any(c.isupper() for c in t):
        return None
    return t.upper().replace("L", "I") if t.startswith("l") else \
        t.upper().replace("1", "I").replace("0", "O")


def _siglas_de_linea(linea):
    """Siglas de una cabecera: «Tú VF IF», «PAXE · Tú ACD + CUDS NOX»…"""
    tokens = [t.strip(".,|()[]:;\"'¿?¡!«»") for t in linea.split()]
    siglas, i = [], 0
    while i < len(tokens):
        t = tokens[i]
        plana = sin_acentos(t)
        if plana in ("tu", "paxe"):
            # «PAXE · Tú» es una sola columna, la nuestra.
            if "PAXE" not in siglas:
                siglas.append("PAXE")
            i += 1
            continue
        if t in ("·", "-", "—", "–"):
            i += 1
            continue
        if t == "+" and siglas and i + 1 < len(tokens):
            otra = _normalizar_sigla(tokens[i + 1])
            if not otra:
                return None
            siglas[-1] = siglas[-1] + " + " + otra
            i += 2
            continue
        sigla = _normalizar_sigla(t)
        if sigla:
            siglas.append(sigla)
            i += 1
            continue
        return None  # token raro: no es una cabecera limpia
    return siglas or None


def _concejales_de_linea(linea):
    """«2-4 11-14 3-5» o «5 1 1 0 0» -> [(min, max), ...]."""
    resto = re.sub(r"(?i)^concej\w*", "", linea.strip())
    resto = resto.replace("–", "-").replace("—", "-")
    valores, pos = [], 0
    for m in re.finditer(r"(\d{1,2})\s*-\s*(\d{1,2})|(?<![\d%])(\d{1,2})(?![\d%])", resto):
        if m.group(3) is not None:
            valores.append((int(m.group(3)), int(m.group(3))))
        else:
            valores.append((int(m.group(1)), int(m.group(2))))
    return valores


def extraer_tabla(texto):
    """Una captura -> (siglas, filas{grupo:[%...]}, concejales[(min,max)]).

    Acepta filas sin etiqueta (capturas con desplazamiento lateral: el orden
    es Jóvenes/Familias/Mayores/Comercio/Total/Concejales), rangos de
    concejales y una columna parcial en el borde, que se descarta.
    """
    lineas = [l.strip() for l in texto.splitlines() if l.strip()]
    # Filas de porcentajes y de concejales, con o sin etiqueta de grupo.
    crudas = []  # (grupo|None, [valores], linea)
    concejales = None
    for linea in lineas:
        plana = sin_acentos(linea)
        grupo = next((g for g in GRUPOS
                      if re.search(r"\b" + sin_acentos(g)[:5], plana)), None)
        nums = [int(n) for n in re.findall(r"(\d{1,3})\s*%", linea)]
        if nums and (grupo or len(nums) >= 2):
            crudas.append((grupo, nums, linea))
            continue
        if plana.startswith("concej"):
            concejales = _concejales_de_linea(linea)
    if concejales is None:
        # Fila sin etiqueta tras las de %: rangos o números sueltos, sin %.
        for linea in lineas:
            if "%" in linea or sin_acentos(linea).startswith(("joven", "famil", "mayor", "comer", "total")):
                continue
            valores = _concejales_de_linea(linea)
            if len(valores) >= 2 and any(a != b for a, b in valores):
                concejales = valores
    # Cabecera: línea de siglas que casa con el ancho de las filas
    # (±1 por la columna parcial del borde). La cabecera puede traer
    # basura del OCR delante («… DE A PLEE VA lA VDA RA»), así que se
    # prueban todos los sufijos de cada línea, no solo el primero que
    # parezca siglas: ese puede ser basura más larga que la tabla.
    anchos = {len(nums) for _, nums, _ in crudas}
    mejor = None  # (puntuación, siglas)
    for linea in lineas:
        if "%" in linea:
            continue
        if sin_acentos(linea).startswith(("intencion", "politica", "elecciones")):
            continue
        tokens = linea.split()
        for inicio in range(len(tokens)):
            candidatas = _siglas_de_linea(" ".join(tokens[inicio:]))
            if not candidatas or len(candidatas) < 2:
                continue
            if anchos and not any(abs(len(candidatas) - a) <= 1 for a in anchos):
                continue
            puntos = (2 if "PAXE" in candidatas else 0) + \
                     (1 if len(candidatas) in anchos else 0)
            if mejor is None or puntos > mejor[0]:
                mejor = (puntos, candidatas)
    siglas = mejor[1] if mejor else None
    if not siglas:
        raise ValueError("no se ha reconocido la cabecera de columnas (siglas)")
    if not crudas:
        raise ValueError("no se han reconocido las filas de porcentajes")
    # Columna parcial en un borde: la cabecera trae una sigla de más y las
    # filas un número pelado (sin %) en ese borde. Se recorta ese lado.
    ancho = max(len(nums) for _, nums, _ in crudas)
    if len(siglas) == ancho + 1:
        pelado_final = sum(1 for _, _, l in crudas
                           if re.search(r"%\s*\d{1,3}\b[^%]*$", l))
        pelado_inicial = sum(1 for _, _, l in crudas
                             if re.match(r"^\D*\d{1,3}\s+\d{1,3}\s*%", l))
        if pelado_inicial > pelado_final:
            siglas = siglas[1:]
            if concejales and len(concejales) == ancho + 1:
                concejales = concejales[1:]
        else:
            siglas = siglas[:-1]
            if concejales and len(concejales) == ancho + 1:
                concejales = concejales[:-1]
    if concejales and len(concejales) > len(siglas):
        # Basura del OCR en la fila («4 4 les 2-3 4-5 1-2 1-2»: el resto
        # de la etiqueta cortada y cifras de la interfaz). Se queda la
        # ventana del ancho de la tabla con más rangos; a igualdad, la
        # última, que es donde va la tabla.
        n = len(siglas)
        ventanas = [concejales[i:i + n]
                    for i in range(len(concejales) - n + 1)]
        concejales = max(
            ventanas,
            key=lambda v: (sum(1 for a, b in v if a != b),
                           ventanas.index(v)))
    filas = {}
    sin_etiqueta = [c for c in crudas if not c[0]]
    for grupo, nums, _ in crudas:
        if grupo:
            filas[grupo] = nums
    libres = [g for g in GRUPOS if g not in filas]
    for (grupo, nums, _), destino in zip(sin_etiqueta, libres):
        filas[destino] = nums
    return siglas, filas, concejales


def fusionar_tablas(tablas):
    """Varias capturas de la misma encuesta -> una sola tabla por siglas.

    Las columnas se unen por sigla (las que se repiten por el desplazamiento
    deben coincidir; si el OCR discrepa, gana el valor más repetido).
    Devuelve (siglas, filas, concejales, conflictos).
    """
    from collections import Counter
    siglas, votos, rangos = [], {}, {}
    for sig, filas, conc in tablas:
        for i, sigla in enumerate(sig):
            if sigla not in siglas:
                siglas.append(sigla)
            for grupo, nums in filas.items():
                if i < len(nums):
                    votos.setdefault((sigla, grupo), []).append(nums[i])
            if conc and i < len(conc):
                rangos.setdefault(sigla, []).append(conc[i])
    conflictos = []
    filas = {}
    for grupo in GRUPOS:
        if any((s, grupo) in votos for s in siglas):
            fila = []
            for sigla in siglas:
                valores = votos.get((sigla, grupo))
                if not valores:
                    fila.append(None)
                    continue
                elegido, veces = Counter(valores).most_common(1)[0]
                if len(set(valores)) > 1 and veces * 2 <= len(valores):
                    conflictos.append(
                        f"las capturas discrepan en {sigla} ({grupo}): {valores}")
                fila.append(elegido)
            filas[grupo] = fila
    concejales = []
    for sigla in siglas:
        valores = rangos.get(sigla)
        if not valores:
            concejales.append(None)
            continue
        elegido, veces = Counter(valores).most_common(1)[0]
        if len(set(valores)) > 1 and veces * 2 <= len(valores):
            conflictos.append(f"las capturas discrepan en concejales de {sigla}: {valores}")
        concejales.append(elegido)
    if all(c is None for c in concejales):
        concejales = None
    return siglas, filas, concejales, conflictos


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
        faltan = [siglas[i] for i, n in enumerate(nums) if n is None]
        if faltan:
            fallos.append(f"la fila {grupo} no trae datos de {', '.join(faltan)} "
                          "(¿falta una captura con esas columnas?)")
            continue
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
    elif len(concejales) != len(siglas) or any(c is None for c in concejales):
        faltan = [siglas[i] for i, c in enumerate(concejales) if c is None]
        fallos.append("faltan los concejales de " + (", ".join(faltan) or "alguna fuerza"))
    else:
        pleno_conocido = ((datos.get("fuerzas", {}).get(pueblo) or {}).get("pleno")
                          or (datos.get("sondeos", {}).get(pueblo) or {}).get("pleno"))
        minimo = sum(c[0] for c in concejales)
        maximo = sum(c[1] for c in concejales)
        if pleno_conocido:
            # Con rangos (2-4, 11-14…) el pleno debe caer entre la suma de
            # mínimos y la de máximos; con valores exactos, debe igualar.
            if not minimo <= pleno_conocido <= maximo:
                fallos.append(
                    f"los concejales suman entre {minimo} y {maximo} y el pleno "
                    f"de {pueblo} es de {pleno_conocido}")
            pleno = pleno_conocido
        else:
            pleno = round((minimo + maximo) / 2)
        if not pleno or pleno > 25:
            fallos.append(f"pleno imposible: {pleno}")
    return fallos, pleno


def votar_tablas(candidatas):
    """Varias lecturas de la misma captura -> una tabla por mayoría.

    El voto es posicional (sigla, porcentaje y concejales de cada columna);
    en empate gana la variante más temprana, y la principal va primera.
    """
    from collections import Counter
    longitudes = Counter(len(siglas) for siglas, _, _ in candidatas)
    ancho = longitudes.most_common(1)[0][0]
    candidatas = [t for t in candidatas if len(t[0]) == ancho]

    def voto(valores):
        conteo = Counter(valores)
        maximo = max(conteo.values())
        return next(v for v in valores if conteo[v] == maximo)

    siglas = [voto([t[0][i] for t in candidatas]) for i in range(ancho)]
    filas = {}
    for grupo in GRUPOS:
        lecturas = [t[1][grupo] for t in candidatas
                    if grupo in t[1] and len(t[1][grupo]) == ancho]
        if lecturas:
            filas[grupo] = [voto([l[i] for l in lecturas]) for i in range(ancho)]
    lecturas_conc = [t[2] for t in candidatas if t[2] and len(t[2]) == ancho]
    concejales = ([voto([l[i] for l in lecturas_conc]) for i in range(ancho)]
                  if lecturas_conc else None)
    return siglas, filas, concejales


def evaluar_tablas(tablas, pueblo, datos):
    """Fusiona las capturas y valida: (siglas, filas, concejales, pleno, fallos)."""
    siglas, filas, concejales, conflictos = fusionar_tablas(tablas)
    fallos_tabla, pleno = validar(siglas, filas, concejales, pueblo, datos)
    return siglas, filas, concejales, pleno, conflictos + fallos_tabla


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
    ap.add_argument("--imagen", action="append", default=[],
                    help="ruta local de una captura (pruebas); repetible o "
                         "varias separadas por comas")
    ap.add_argument("--pueblo", default="")
    ap.add_argument("--afiliado", default="")
    ap.add_argument("--token", default="")
    ap.add_argument("--prueba", action="store_true",
                    help="solo OCR+validación de tabla, sin código ni publicar")
    ap.add_argument("--verificado", action="store_true",
                    help="identidad ya verificada fuera (bot de Telegram, "
                         "aprobado por Alejandro): sin código de un solo uso")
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
    if args.verificado:
        # El pueblo tiene que ser el del afiliado en la ficha, igual que
        # con el código: nadie publica la encuesta de otro pueblo.
        miembro = next((m for m in datos.get("miembros", [])
                        if m["nombre"] == afiliado), None)
        if miembro is None:
            fallos.append(f"afiliado no encontrado en la ficha: «{afiliado}»")
        elif miembro.get("pueblo") != pueblo:
            fallos.append(f"{afiliado} está en {miembro.get('pueblo')}, "
                          f"no en {pueblo}")
    elif not args.prueba:
        entrada, fallo_token = validar_token(codigos, afiliado, pueblo, token)
        if fallo_token:
            fallos.append(fallo_token)

    siglas = filas = concejales = pleno = None
    if not fallos:
        rutas = []
        if args.imagen:
            rutas = [r.strip() for trozo in args.imagen
                     for r in trozo.split(",") if r.strip()]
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
        if rutas and not fallos:
            # Lectura principal primero: si valida, no cambia nada de lo
            # que ya funcionaba. Si no, voto entre variantes por captura
            # y, por último, cada variante por separado.
            lecturas = {}  # (ruta, variante) -> (tabla|None, error|None)

            def leer(ruta, variante):
                clave = (ruta, variante)
                if clave not in lecturas:
                    try:
                        lecturas[clave] = (extraer_tabla(
                            ocr(ruta, **VARIANTES_OCR[variante][1])), None)
                    except Exception as e:
                        lecturas[clave] = (None, str(e))
                return lecturas[clave]

            def intento(tablas):
                if not tablas or any(t is None for t in tablas):
                    return None
                resultado = evaluar_tablas(tablas, pueblo, datos)
                return resultado if not resultado[4] else None

            resultado = intento([leer(ruta, 0)[0] for ruta in rutas])
            if resultado is None:
                votadas = []
                for ruta in rutas:
                    candidatas = [leer(ruta, v)[0]
                                  for v in range(len(VARIANTES_OCR))]
                    candidatas = [t for t in candidatas if t]
                    votadas.append(votar_tablas(candidatas)
                                   if candidatas else None)
                resultado = intento(votadas)
            for variante in range(1, len(VARIANTES_OCR)):
                if resultado is not None:
                    break
                resultado = intento([leer(ruta, variante)[0]
                                     for ruta in rutas])
            if resultado is not None:
                siglas, filas, concejales, pleno, _ = resultado
            else:
                # El error que se comenta es el de la lectura principal.
                errores = [leer(ruta, 0)[1] for ruta in rutas
                           if leer(ruta, 0)[1]]
                if errores:
                    fallos += [f"OCR en una captura: {e}" for e in errores]
                else:
                    fallos += evaluar_tablas(
                        [leer(ruta, 0)[0] for ruta in rutas],
                        pueblo, datos)[4]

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
                "concejales": round((concejales[i][0] + concejales[i][1]) / 2),
                **({"concejales_min": concejales[i][0],
                    "concejales_max": concejales[i][1]}
                   if concejales[i][0] != concejales[i][1] else {}),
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
                   "concejales": [list(c) for c in concejales]}
        if args.publicar:
            datos.setdefault("sondeos", {})[pueblo] = sondeo
            # Historial de encuestas reales: se añade sin pisar las
            # anteriores, para ver la evolución por pueblo. Si el mismo
            # envío se reprocesa (misma fecha, remitente y votos), no
            # se duplica.
            entrada_hist = {k: sondeo[k] for k in
                            ("fecha", "remitente", "pleno", "partidos", "grupos")
                            if k in sondeo}
            lista_hist = datos.setdefault("historial_encuestas", {}) \
                .setdefault(pueblo, [])
            def _huella(e):
                return (e.get("fecha"), e.get("remitente"),
                        tuple((x.get("nombre"), x.get("voto"))
                              for x in e.get("partidos", [])))
            if not lista_hist or _huella(lista_hist[-1]) != _huella(entrada_hist):
                lista_hist.append(entrada_hist)
            with open("data.json", "w", encoding="utf-8") as f:
                json.dump(datos, f, ensure_ascii=False, indent=1)
                f.write("\n")
            # Rota el token: el eslabón revelado pasa a ser el hash guardado.
            # Con --verificado no hay token que rotar.
            if entrada is not None:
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
            f"| Concejales | " + " | ".join(
                str(c[0]) if c[0] == c[1] else f"{c[0]}-{c[1]}"
                for c in concejales) + " |\n")
    else:
        comentario = ("❌ La encuesta no ha pasado la validación automática y "
                      "**no se ha publicado nada**:\n\n" +
                      "\n".join(f"- {f}" for f in fallos) +
                      "\n\nRevisa las capturas (que entre todas se vea la tabla entera) y "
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
