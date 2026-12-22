#!/usr/bin/env python3
"""Genera códigos del buzón de encuestas para los miembros de data.json.

Solo guarda hashes (cadena Lamport de 50 usos) en codigos.json; los códigos
en claro se imprimen por pantalla para repartirlos en privado y NO se
escriben en ningún fichero del repo. Con --solo-nuevos conserva los códigos
existentes y genera solo para miembros que aún no tengan.
"""
import argparse
import hashlib
import json
import secrets

USOS = 50
ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"  # sin caracteres ambiguos


def nuevo_codigo():
    grupos = ["".join(secrets.choice(ALFABETO) for _ in range(4)) for _ in range(3)]
    return "PAXE-" + "-".join(grupos)


def hash_cadena(codigo, veces=USOS):
    h = hashlib.sha256(codigo.replace("-", "").upper().encode()).hexdigest()
    for _ in range(veces - 1):
        h = hashlib.sha256(h.encode()).hexdigest()
    return h


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--solo-nuevos", action="store_true")
    args = ap.parse_args()
    datos = json.load(open("data.json", encoding="utf-8"))
    existentes = []
    if args.solo_nuevos:
        try:
            existentes = json.load(open("codigos.json", encoding="utf-8"))["codigos"]
        except FileNotFoundError:
            pass
    ya = {c["nombre"] for c in existentes}
    codigos = list(existentes)
    print("CÓDIGOS EN CLARO (repartir en privado, no subir a ningún sitio):")
    for m in datos["miembros"]:
        if m["nombre"] in ya:
            continue
        codigo = nuevo_codigo()
        codigos.append({"nombre": m["nombre"], "pueblo": m.get("pueblo", ""),
                        "hash": hash_cadena(codigo), "restantes": USOS})
        print(f"{m['nombre']} | {m.get('pueblo','')} | {codigo}")
    with open("codigos.json", "w", encoding="utf-8") as f:
        json.dump({"codigos": codigos}, f, ensure_ascii=False, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
