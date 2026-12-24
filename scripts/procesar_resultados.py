#!/usr/bin/env python3
"""Buzón de resultados electorales (autonómicos y demás que Civoria no
publica en su web).

Acepta el fichero HTML guardado de la pantalla de resultados de Civoria
(«Cortes de Castilla y León · 81 escaños», «Congreso de los Diputados ·
350 escaños» o «Ayuntamiento de Fontiveros · 7 concejales», con triples
partido / porcentaje / escaños) o el JSON equivalente incrustado en el
cuerpo del issue por el buzón de la web (```json-resultados ... ```).

Valida cámara, total, suma del reparto y partidos, y publica en
data.json como autonomicas_<slug>_<AAAAMMDD>, generales_<AAAAMMDD> o
municipales_<pueblo>_<AAAAMMDD> según la cámara. Mismo flujo de
verificación que las encuestas: código de afiliado de un solo uso (web)
o --verificado (bots).
"""
import argparse
import hashlib
import html
import json
import os
import re
import sys
import unicodedata
from datetime import datetime
from zoneinfo import ZoneInfo

SLUGS = {
    "castilla y leon": "cyl", "galicia": "galicia", "andalucia": "andalucia",
    "cataluna": "cataluna", "comunitat valenciana": "valencia",
    "comunidad valenciana": "valencia", "pais vasco": "euskadi",
    "euskadi": "euskadi", "madrid": "madrid", "aragon": "aragon",
    "asturias": "asturias", "cantabria": "cantabria", "la rioja": "larioja",
    "murcia": "murcia", "navarra": "navarra", "extremadura": "extremadura",
    "illes balears": "balears", "islas baleares": "balears",
    "canarias": "canarias", "castilla-la mancha": "clm",
    "castilla la mancha": "clm",
}


def sin_acentos(s):
    return "".join(c for c in unicodedata.normalize("NFD", str(s).lower())
                   if unicodedata.category(c) != "Mn")


def sha256_hex(texto):
    return hashlib.sha256(texto.encode()).hexdigest()


def texto_de_html(fuente):
    s = re.sub(r"<script.*?</script>", " ", fuente, flags=re.S | re.I)
    s = re.sub(r"<style.*?</style>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", "\n", s)
    lineas = [l.strip() for l in html.unescape(s).splitlines()]
    return [l for l in lineas if l]


def parsear_lineas(lineas):
    """Devuelve dict del resultado o lanza ValueError con el motivo."""
    cab = None
    for i, l in enumerate(lineas):
        m = re.match(r"(.+?)\s*·\s*(\d+)\s+(?:escaños?|concejales?)$", l)
        if m and ("Cortes" in l or "Parlamento" in l or "Asamblea" in l
                  or "Congreso" in l or "Senado" in l
                  or "Ayuntamiento" in l or "Pleno" in l):
            cab = (i, m.group(1).strip(), int(m.group(2)))
            break
    if not cab:
        raise ValueError("no se reconoce la cabecera "
                         "(«Cortes de … · N escaños» o «Ayuntamiento de … · N concejales»)")
    i, camara, total = cab
    gobierna, nota = "", ""
    j = i + 1
    while j < len(lineas) and not re.match(r"^\d+[.,]\d+\s*%$", lineas[j]):
        l = lineas[j]
        m = re.search(r"Gobierna\s+(.+?)\.", l)
        if m:
            gobierna = m.group(1).strip()
        elif "repetido el recuento" in l or "recuento" in l:
            nota = l
        j += 1
        if j - i > 8:
            break
    # Triples partido / % / escaños desde la primera línea de porcentaje.
    resultados = []
    k = j - 1  # el partido va justo antes de su porcentaje
    while k + 2 < len(lineas) + 1 and k + 2 <= len(lineas) - 1:
        partido = lineas[k]
        mp = re.match(r"^(\d+[.,]\d+)\s*%$", lineas[k + 1])
        if not mp or not re.match(r"^\d+$", lineas[k + 2]):
            break
        resultados.append({
            "puesto": len(resultados) + 1,
            "partido": partido,
            "voto_pct": float(mp.group(1).replace(",", ".")),
            "procuradores": int(lineas[k + 2]),
        })
        k += 3
    return {"camara": camara, "escanos_total": total, "gobierna": gobierna,
            "nota": nota, "resultados": resultados}


def tipo_de(camara):
    cam = sin_acentos(camara)
    if "ayuntamiento" in cam or "pleno" in cam:
        return "municipales"
    if "congreso" in cam or "senado" in cam:
        return "generales"
    return "autonomicas"


def validar(res):
    fallos = []
    r = res.get("resultados") or []
    minimo = 2 if tipo_de(res.get("camara", "")) == "municipales" else 10
    if len(r) < minimo:
        fallos.append(f"solo se han leído {len(r)} candidaturas; "
                      "parece que el fichero no trae el reparto entero")
    suma = sum(x["procuradores"] for x in r)
    if suma != res["escanos_total"]:
        fallos.append(f"los escaños suman {suma} y la cámara tiene "
                      f"{res['escanos_total']}")
    # Ojo: en Civoria hay candidaturas con el mismo nombre (tres «NOX» en
    # CyL el 23-12-2026); los repetidos no invalidan el reparto.
    if any(not (0 <= x["voto_pct"] <= 100) for x in r):
        fallos.append("hay porcentajes fuera de rango")
    pcts = [x["voto_pct"] for x in r]
    if pcts != sorted(pcts, reverse=True):
        fallos.append("las candidaturas no vienen ordenadas por voto")
    if not res.get("gobierna"):
        primero = max(r, key=lambda x: x["procuradores"], default=None)
        if primero:
            res["gobierna"] = primero["partido"]
    return fallos


def clave_de(res, fecha_iso):
    cam = sin_acentos(res["camara"])
    fecha = fecha_iso.replace("-", "")
    tipo = tipo_de(res["camara"])
    if tipo == "generales":
        return f"generales_{fecha}"
    if tipo == "municipales":
        pueblo = re.sub(r"^(ayuntamiento|pleno)( de)? ", "", cam)
        slug = re.sub(r"[^a-z0-9]+", "-", pueblo).strip("-")[:40]
        return f"municipales_{slug}_{fecha}"
    slug = None
    for nombre, s in SLUGS.items():
        if nombre in cam:
            slug = s
            break
    if not slug:
        slug = re.sub(r"[^a-z0-9]+", "-", cam).strip("-")[:24]
    return f"autonomicas_{slug}_{fecha}"


def campo(cuerpo, nombre):
    m = re.search(rf"^{nombre}:\s*(.+)$", cuerpo, re.M | re.I)
    return m.group(1).strip() if m else ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--publicar", action="store_true")
    ap.add_argument("--fichero", default="",
                    help="HTML de resultados guardado (pruebas)")
    ap.add_argument("--afiliado", default="")
    ap.add_argument("--token", default="")
    ap.add_argument("--verificado", action="store_true",
                    help="identidad ya verificada fuera (bots)")
    ap.add_argument("--prueba", action="store_true",
                    help="solo parseo+validación, sin código ni publicar")
    args = ap.parse_args()

    cuerpo = os.environ.get("ISSUE_BODY", "")
    afiliado = args.afiliado or campo(cuerpo, "Afiliado")
    token = args.token or campo(cuerpo, "Token")

    datos = json.load(open("data.json", encoding="utf-8"))
    codigos = json.load(open("codigos.json", encoding="utf-8"))["codigos"]
    fallos, entrada = [], None

    if args.verificado:
        if not any(m["nombre"] == afiliado
                   for m in datos.get("miembros", [])):
            fallos.append(f"afiliado no encontrado en la ficha: «{afiliado}»")
    elif not args.prueba:
        entrada = next((c for c in codigos if c["nombre"] == afiliado), None)
        if entrada is None:
            fallos.append(f"afiliado sin código registrado: «{afiliado}»")
        elif entrada.get("restantes", 0) <= 0:
            fallos.append(f"el código de {afiliado} se ha agotado")
        elif not token or sha256_hex(token.strip().lower()) != entrada["hash"]:
            fallos.append("el código no cuadra (o ya se usó este envío)")

    res = None
    if not fallos:
        try:
            if args.fichero:
                fuente = open(args.fichero, encoding="utf-8",
                              errors="replace").read()
                res = parsear_lineas(texto_de_html(fuente))
            else:
                m = re.search(r"```json-resultados\s*(.+?)```", cuerpo, re.S)
                if not m:
                    raise ValueError("el envío no lleva el resultado "
                                     "incrustado; súbelo desde el buzón "
                                     "de la web")
                res = json.loads(m.group(1))
                # Revalidar desde cero: el JSON del issue no se cree.
                res = {"camara": str(res["camara"]),
                       "escanos_total": int(res["escanos_total"]),
                       "gobierna": str(res.get("gobierna", "")),
                       "nota": str(res.get("nota", ""))[:300],
                       "resultados": [{
                           "puesto": i + 1,
                           "partido": str(x["partido"])[:120],
                           "voto_pct": float(x["voto_pct"]),
                           "procuradores": int(x["procuradores"]),
                       } for i, x in enumerate(res["resultados"])]}
            fallos += validar(res)
        except Exception as e:
            fallos.append(f"no se ha podido leer el resultado: {e}")

    ok = not fallos and res is not None
    clave = None
    if ok:
        hoy = datetime.now(ZoneInfo("Europe/Madrid")).date().isoformat()
        clave = clave_de(res, hoy)
        paxe = next((x for x in res["resultados"]
                     if "Abulense" in x["partido"] or x["partido"].strip() == "PAXE" or "PAXE" in x["partido"]), None)
        bloque = {
            "tipo": tipo_de(res["camara"]),
            "fecha": hoy,
            "camara": res["camara"],
            "escanos_total": res["escanos_total"],
            "mayoria_absoluta": res["escanos_total"] // 2 + 1,
            "gobierna": res["gobierna"],
            "candidaturas": len(res["resultados"]),
            "con_representacion": sum(1 for x in res["resultados"]
                                      if x["procuradores"] > 0),
            "nota": res.get("nota", ""),
            "remitente": afiliado,
            "resultados": res["resultados"],
        }
        if args.publicar:
            datos[clave] = bloque
            with open("data.json", "w", encoding="utf-8") as f:
                json.dump(datos, f, ensure_ascii=False, indent=1)
                f.write("\n")
            if entrada is not None:
                entrada["hash"] = token.strip().lower()
                entrada["restantes"] -= 1
                with open("codigos.json", "w", encoding="utf-8") as f:
                    json.dump({"codigos": codigos}, f,
                              ensure_ascii=False, indent=1)
                    f.write("\n")
        resumen_paxe = (f"PAXE: puesto {paxe['puesto']}, "
                        f"{paxe['voto_pct']} %, "
                        f"{paxe['procuradores']} escaños"
                        if paxe else "PAXE no aparece en el reparto")
        comentario = (
            f"✅ Resultado de **{res['camara']}** validado"
            + (" y publicado en la web (Elecciones) " if args.publicar
               else " (prueba, sin publicar) ")
            + f"enviado por {afiliado}.\n\n"
            f"- {res['escanos_total']} escaños, mayoría absoluta "
            f"{bloque['mayoria_absoluta']}, gobierna {res['gobierna']}\n"
            f"- {bloque['candidaturas']} candidaturas, "
            f"{bloque['con_representacion']} con representación\n"
            f"- {resumen_paxe}\n")
    else:
        comentario = ("❌ El resultado no ha pasado la validación automática "
                      "y **no se ha publicado nada**:\n\n"
                      + "\n".join(f"- {f}" for f in fallos)
                      + "\n\nGuarda la página de resultados de Civoria como "
                        "HTML entero y vuelve a enviarla desde el buzón. "
                        "Tu código sigue valiendo: no se ha consumido.")
    with open("resultado-resultados.json", "w", encoding="utf-8") as f:
        json.dump({"ok": ok, "fallos": fallos, "clave": clave}, f,
                  ensure_ascii=False, indent=1)
    with open("comentario-resultados.md", "w", encoding="utf-8") as f:
        f.write(comentario)
    print(comentario)
    return 0 if ok else 2


if __name__ == "__main__":
    sys.exit(main())
