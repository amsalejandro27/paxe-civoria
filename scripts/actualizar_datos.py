#!/usr/bin/env python3
"""Actualiza data.json desde la ficha pública del PAXE en Civoria.

Se ejecuta en GitHub Actions (ver .github/workflows/actualizar-datos.yml).
Si la ficha no se puede leer o el parseo no es fiable, sale con error SIN
tocar data.json: la web sigue mostrando los últimos datos buenos.
"""
import json
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from datetime import datetime
from html import unescape
from pathlib import Path
from zoneinfo import ZoneInfo

PARTIDO_URL = "https://civoria.es/partido/p_UYa1BA7Cit88"
RANKING_CYL_URL = "https://civoria.es/partidos?por=comunidad&c=castilla-y-leon"
DATA = Path(__file__).resolve().parent.parent / "data.json"
UA = {"User-Agent": "paxe-civoria-web/1.0 (web del partido en Civoria; contacto: repo GitHub)"}
CARGOS = ["Secretaría general", "Secretaría de organización", "Portavoz", "Comunicación"]
# Cargos internos que no constan en la ficha de Civoria (p. ej. rangos dados
# en Civly): pisan el cargo parseado y sobreviven a cada actualización.
CARGOS_MANUALES = {"Jorgeitor": "Tesorero"}


def fetch(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def texto(html):
    html = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", "\n", html)
    html = re.sub(r"(?i)<br\s*/?>|</(p|div|li|h[1-6]|section|article|tr)>", "\n", html)
    html = re.sub(r"<[^>]+>", " ", html)
    lineas = [re.sub(r"\s+", " ", unescape(l)).strip() for l in html.splitlines()]
    return [l for l in lineas if l]


def numero(patron, txt):
    m = re.search(patron, txt, re.I)
    return int(m.group(1).replace(".", "")) if m else None


def slug(nombre):
    n = unicodedata.normalize("NFKD", nombre).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", n).strip("-")


def geocodificar(pueblo):
    """Coordenadas y provincia de un pueblo nuevo (Nominatim, 1 petición)."""
    q = urllib.parse.urlencode({"q": f"{pueblo}, España", "format": "jsonv2",
                                "limit": 1, "addressdetails": 1})
    try:
        datos = json.loads(fetch(f"https://nominatim.openstreetmap.org/search?{q}"))
        if not datos:
            return None
        d = datos[0]
        dir_ = d.get("address", {})
        provincia = dir_.get("province") or dir_.get("county") or dir_.get("state")
        return {"lat": float(d["lat"]), "lon": float(d["lon"]), "provincia": provincia}
    except Exception as e:  # sin coordenadas: el miembro sale en la lista, no en el mapa
        print(f"aviso: no se pudo geocodificar {pueblo}: {e}", file=sys.stderr)
        return None


def cifras_alcalde(pueblo):
    try:
        lineas = texto(fetch(f"https://civoria.es/alcalde/{slug(pueblo)}"))
    except Exception as e:
        print(f"aviso: sin cifras de {pueblo}: {e}", file=sys.stderr)
        return None
    txt = "\n".join(lineas)
    cifras = {
        "satisfaccion": numero(r"Satisfacción\D{0,12}?(\d+)", txt),
        "vecinos": numero(r"Vecinos\D{0,12}?([\d.]+)", txt),
        "obras": numero(r"Obras\D{0,12}?(\d+)", txt),
        "reputacion": numero(r"Reputación\D{0,12}?(\d+)", txt),
        "mandatos": numero(r"Mandatos\D{0,12}?(\d+)", txt),
    }
    m = re.search(r"En la comarca\D{0,12}?(\d+)\s*\.?\s*º", txt, re.I)
    cifras["comarca"] = f"{m.group(1)}.º" if m else None
    return cifras if any(v is not None for v in cifras.values()) else None


def parsear_miembros(lineas, anteriores):
    """Extrae afiliados de la sección AFILIADOS de la ficha."""
    inicio = None
    for i, l in enumerate(lineas):
        if re.fullmatch(r"AFILIADOS( \d+)?", l, re.I):
            inicio = i + 1  # la última aparición es la lista de afiliados
    if inicio is None:
        return None
    miembros, actual = [], None
    for l in lineas[inicio:]:
        if re.match(r"(ÚLTIMAS NOTICIAS|NOTICIAS|DÓNDE GOBIERNA|IDEARIO|Partidos, personas|Únete|Jugar)", l, re.I):
            break
        cargo = next((c for c in CARGOS if l.lower().startswith(c.lower())), None)
        m_alcalde = re.match(r"Alcalde(?:sa)? de (.+)", l, re.I)
        m_en = re.match(r"En (.+)", l)
        if cargo and actual is not None:
            actual["cargo"] = cargo
        elif m_alcalde and actual is not None:
            actual.update(pueblo=m_alcalde.group(1).strip(), estado="alcaldia",
                          etiqueta=f"Alcalde de {m_alcalde.group(1).strip()}")
        elif re.match(r"Sin pueblo", l, re.I) and actual is not None:
            actual.update(pueblo=None, estado="sin_pueblo", etiqueta="Busca su pueblo")
        elif m_en and actual is not None and len(l) < 60:
            actual.update(pueblo=m_en.group(1).strip(), estado="oposicion",
                          etiqueta="En la oposición")
        elif re.match(r"Reclutador", l, re.I):
            continue
        elif len(l) <= 60 and not re.search(r"\d{4}|http", l):
            nombre = re.sub(r"\s*[·|].*$", "", l).strip()
            cargo_linea = next((c for c in CARGOS
                                if c.lower() in nombre.lower()), None)
            if cargo_linea:
                nombre = nombre[: nombre.lower().index(cargo_linea.lower())].strip(" ·-")
            actual = {"nombre": nombre, "cargo": cargo_linea, "pueblo": None,
                      "estado": "sin_pueblo", "etiqueta": "Afiliado/a"}
            miembros.append(actual)
    if not miembros:
        return None
    # Fusionar con lo conocido: coordenadas, provincia, cargos manuales
    for m in miembros:
        prev = anteriores.get(m["nombre"].lower(), {})
        if prev.get("cargo") and (not m["cargo"] or "Fundador" in prev["cargo"]):
            m["cargo"] = prev["cargo"]
        manual = next((c for n, c in CARGOS_MANUALES.items()
                       if n.lower() == m["nombre"].lower()), None)
        if manual:
            m["cargo"] = manual
        m["cargo"] = m["cargo"] or "Afiliado/a"
        if m["pueblo"] and prev.get("pueblo") == m["pueblo"]:
            m.update(provincia=prev.get("provincia"), lat=prev.get("lat"), lon=prev.get("lon"))
            if prev.get("cifras"):
                m["cifras"] = prev["cifras"]
        elif m["pueblo"]:
            geo = geocodificar(m["pueblo"])
            if geo:
                m.update(geo)
            else:
                m.update(provincia=None, lat=None, lon=None)
        else:
            m.update(provincia=None, lat=None, lon=None)
        if m["estado"] == "alcaldia":
            cifras = cifras_alcalde(m["pueblo"])
            if cifras:
                m["cifras"] = cifras
    return miembros


def contadores_ficha(url):
    """Afiliados/alcaldías/oposición (totales nacionales) de la ficha de un partido."""
    txt = "\n".join(texto(fetch(url)))
    return {
        "afiliados": numero(r"Afiliados\D{0,8}?(\d+)", txt),
        "alcaldias": numero(r"Alcaldías\D{0,8}?(\d+)", txt),
        "oposicion": numero(r"Oposición\D{0,8}?(\d+)", txt),
    }


def color_emblema(cuerpo):
    """Color oficial del partido según su emblema en Civoria.

    El emblema generado lleva degradado (stop-color claro → oscuro); los
    emblemas propios llevan un fill de color. Sin color fiable: None y la
    web lo pinta neutro, nunca se inventa.
    """
    stops = [c.lower() for c in
             re.findall(r'stop-color="(#[0-9a-fA-F]{6})"', cuerpo)]
    if len(stops) >= 2:
        return {"color": stops[1], "color_claro": stops[0]}
    if stops:
        return {"color": stops[0], "color_claro": stops[0]}
    fills = [c.lower() for c in
             re.findall(r'fill="(#[0-9a-fA-F]{6})"', cuerpo)
             if c.lower() not in ("#ffffff", "#14171c", "#000000")]
    if fills:
        return {"color": fills[0], "color_claro": fills[0]}
    return {"color": None, "color_claro": None}


def ranking_cyl(anteriores):
    """Vecinos del PAXE (±3) en el ranking público de Castilla y León.

    Fuente: /partidos?por=comunidad&c=castilla-y-leon (puesto, siglas, nombre
    y puntos) + la ficha de cada vecino para sus totales nacionales. Si algo
    no cuadra, devuelve la foto anterior: nunca se inventa un vecino.
    """
    try:
        html = fetch(RANKING_CYL_URL)
    except Exception as e:
        print(f"aviso: sin ranking CyL ({e}); se conserva la foto anterior.",
              file=sys.stderr)
        return anteriores
    filas = []
    for href, cuerpo in re.findall(r'href="(/partido/[^"]+)"[^>]*>(.*?)</a>',
                                   html, re.S):
        t = re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", cuerpo))).strip()
        m = re.match(r"(\d+)\s+(\S+)\s+(.+?)\s+\2\s*·\s*líder:.*?\s([\d.]+)\s*pts\b", t)
        if m:
            filas.append({"puesto": int(m.group(1)), "siglas": m.group(2),
                          "nombre": f"{m.group(2)} — {m.group(3).replace(' ★', '').strip()}",
                          "puntos": int(m.group(4).replace(".", "")),
                          "url": "https://civoria.es" + href,
                          "propio": href.rstrip("/").endswith("p_UYa1BA7Cit88"),
                          **color_emblema(cuerpo)})
    propio = next((i for i, f in enumerate(filas) if f["propio"]), None)
    if propio is None or len(filas) < 7:
        print("aviso: el PAXE no aparece en el ranking CyL parseado; "
              "se conserva la foto anterior.", file=sys.stderr)
        return anteriores
    vecinos = filas[max(0, propio - 3):propio + 4]
    fecha = datetime.now(ZoneInfo("Europe/Madrid")).strftime("%d-%m-%Y")
    for v in vecinos:
        v["fecha"] = fecha
        try:
            v.update(contadores_ficha(v["url"]))
        except Exception as e:
            print(f"aviso: sin contadores de {v['siglas']} ({e}).", file=sys.stderr)
            v.update(afiliados=None, alcaldias=None, oposicion=None)
    return vecinos


def main():
    anterior = json.loads(DATA.read_text(encoding="utf-8")) if DATA.exists() else {}
    anteriores = {m["nombre"].lower(): m for m in anterior.get("miembros", [])}

    lineas = texto(fetch(PARTIDO_URL))
    txt = "\n".join(lineas)
    datos = {
        "actualizado": datetime.now(ZoneInfo("Europe/Madrid")).date().isoformat(),
        "fuente": PARTIDO_URL,
        "ranking": numero(r"Ranking\D{0,16}?([\d.]+)\s*\.?\s*º", txt),
        "alcaldias": numero(r"Alcaldías\D{0,8}?(\d+)", txt),
        "oposicion": numero(r"Oposición\D{0,8}?(\d+)", txt),
        "parlamentos": numero(r"Parlamentos\D{0,8}?(\d+)", txt),
        "congreso": numero(r"Congreso\D{0,8}?(\d+)", txt),
    }
    afiliados = numero(r"Afiliados\D{0,8}?(\d+)", txt)
    miembros = parsear_miembros(lineas, anteriores)

    # Red de seguridad: sin cifras o sin afiliados fiables, no se toca nada
    if datos["alcaldias"] is None or not miembros:
        print("ERROR: no se pudo leer la ficha con fiabilidad; data.json intacto.",
              file=sys.stderr)
        print("Primeras líneas leídas:", lineas[:25], file=sys.stderr)
        return 2
    if afiliados and len(miembros) != afiliados:
        print(f"ERROR: la ficha dice {afiliados} afiliados y se parsearon "
              f"{len(miembros)}; data.json intacto.", file=sys.stderr)
        print("Parseados:", [(m["nombre"], m["cargo"], m["pueblo"], m["estado"])
                             for m in miembros], file=sys.stderr)
        return 2

    datos["miembros"] = miembros
    datos["noticias"] = anterior.get("noticias", [])
    datos["fuerzas"] = anterior.get("fuerzas", {})
    datos["partidos_rivales"] = anterior.get("partidos_rivales", [])
    datos["ranking_vecinos"] = ranking_cyl(anterior.get("ranking_vecinos", []))
    datos["sondeos"] = anterior.get("sondeos", {})
    datos["historial_encuestas"] = anterior.get("historial_encuestas", {})
    # Resultados electorales (a mano o por el buzón): no se pisan.
    for clave, valor in anterior.items():
        if clave.startswith(("autonomicas_", "generales_", "municipales_")):
            datos[clave] = valor
    historial = [h for h in anterior.get("historial", [])
                 if h.get("fecha") != datos["actualizado"]]
    historial.append({"fecha": datos["actualizado"], "ranking": datos["ranking"],
                      "afiliados": len(miembros), "alcaldias": datos["alcaldias"],
                      "oposicion": datos["oposicion"]})
    datos["historial"] = historial[-365:]
    DATA.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    generar_api(datos)
    print(f"OK: {len(miembros)} afiliados, {datos['alcaldias']} alcaldías, "
          f"{datos['oposicion']} oposición, ranking {datos['ranking']}")
    return 0


def generar_api(datos):
    """API pública estática en /api/: JSON listos para consumir desde cualquier web."""
    api = DATA.parent / "api"
    api.mkdir(exist_ok=True)
    def escribir(nombre, obj):
        (api / nombre).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n",
                                  encoding="utf-8")
    escribir("partido.json", {
        "nombre": "Partido Abulense por España", "siglas": "PAXE",
        "lema": "Ávila, en el mapa", "fundado": "2026-12-14",
        "ideologia": "Centro conservador, municipalista",
        "pilares": ["Vivienda", "Transporte", "Mundo rural"],
        "actualizado": datos["actualizado"], "ranking_nacional": datos["ranking"],
        "afiliados": len(datos["miembros"]), "alcaldias": datos["alcaldias"],
        "oposicion": datos["oposicion"], "parlamentos": datos["parlamentos"],
        "congreso": datos["congreso"],
        "ficha_civoria": "https://civoria.es/partido/p_UYa1BA7Cit88",
        "web": "https://amsalejandro27.github.io/paxe-civoria/",
        "instagram": "https://www.instagram.com/paxe_es/",
        "civly": "https://civly.es/u/paxe_es",
    })
    escribir("miembros.json", datos["miembros"])
    escribir("pueblos.json", [m for m in datos["miembros"] if m.get("pueblo")])
    escribir("historial.json", datos["historial"])
    escribir("elecciones.json", {"fuerzas": datos["fuerzas"], "sondeos": datos["sondeos"],
                                "historial_encuestas": datos.get("historial_encuestas", {}),
                                **{k: v for k, v in datos.items()
                                   if k.startswith(("autonomicas_", "generales_",
                                                     "municipales_"))}})
    escribir("todo.json", datos)


if __name__ == "__main__":
    sys.exit(main())
