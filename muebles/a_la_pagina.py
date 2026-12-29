"""Pasa las fotos terminadas a la página: python3 a_la_pagina.py <nombre>"""
import sys
from pathlib import Path
import cv2

AQUI = Path(__file__).parent
for estilo in ("minimalista", "contemporaneo"):
    destino = AQUI.parent / "public" / "img" / f"muebles-{sys.argv[1]}-{estilo}.webp"
    cv2.imwrite(str(destino), cv2.imread(str(AQUI / "trabajo" / f"{sys.argv[1]}-{estilo}.png")), [cv2.IMWRITE_WEBP_QUALITY, 82])
    print(destino.name, destino.stat().st_size // 1024, "KB")
