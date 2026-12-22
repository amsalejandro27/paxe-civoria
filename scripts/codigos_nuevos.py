#!/usr/bin/env python3
"""Detecta afiliados sin código del buzón y genera el suyo.

Se ejecuta en el workflow de actualización de datos. Solo genera códigos si
el correo está configurado (SMTP_USER en el entorno): sin forma de entregar
el código en claro, generarlo lo perdería para siempre, así que se espera
al siguiente ciclo. Los códigos en claro van a un fichero temporal fuera
del repo (CODIGOS_NUEVOS_TXT) para el paso de correo; en codigos.json solo
quedan hashes. También retira códigos de quien ya no es afiliado y actualiza
el pueblo si un afiliado se muda.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from generar_codigos import USOS, hash_cadena, nuevo_codigo


def main():
    datos = json.load(open("data.json", encoding="utf-8"))
    try:
        codigos = json.load(open("codigos.json", encoding="utf-8"))["codigos"]
    except FileNotFoundError:
        codigos = []
    miembros = {m["nombre"]: m.get("pueblo", "") for m in datos["miembros"]}

    cambios = False
    # Fuera quien ya no está; pueblo al día para quien se muda.
    vigentes = []
    for c in codigos:
        if c["nombre"] not in miembros:
            cambios = True
            continue
        if c["pueblo"] != miembros[c["nombre"]]:
            c["pueblo"] = miembros[c["nombre"]]
            cambios = True
        vigentes.append(c)
    codigos = vigentes

    sin_codigo = [n for n in miembros if n not in {c["nombre"] for c in codigos}]
    nuevos = []
    if sin_codigo and not os.environ.get("SMTP_USER"):
        print(f"::warning::Hay {len(sin_codigo)} afiliado(s) sin código del buzón "
              f"({', '.join(sin_codigo)}) pero falta el secreto SMTP para "
              "entregarlos por correo; no se generan todavía.")
    elif sin_codigo:
        for nombre in sin_codigo:
            codigo = nuevo_codigo()
            codigos.append({"nombre": nombre, "pueblo": miembros[nombre],
                            "hash": hash_cadena(codigo), "restantes": USOS})
            nuevos.append((nombre, miembros[nombre], codigo))
        cambios = True

    if cambios:
        with open("codigos.json", "w", encoding="utf-8") as f:
            json.dump({"codigos": codigos}, f, ensure_ascii=False, indent=1)
            f.write("\n")
    if nuevos:
        destino = os.environ.get("CODIGOS_NUEVOS_TXT", "/tmp/codigos-nuevos.txt")
        with open(destino, "w", encoding="utf-8") as f:
            for nombre, pueblo, codigo in nuevos:
                f.write(f"{nombre} | {pueblo} | {codigo}\n")
    salida = os.environ.get("GITHUB_OUTPUT")
    if salida:
        with open(salida, "a", encoding="utf-8") as f:
            f.write(f"nuevos={len(nuevos)}\n")
    print(f"Códigos nuevos generados: {len(nuevos)}")


if __name__ == "__main__":
    main()
