"""Pasa las fotos terminadas a la página: python3 a_la_pagina.py <nombre> [<nombre> ...]

La marca de agua de la foto queda debajo de los muebles (un tapete, una cama).
Aquí se busca sola en la foto original y se vuelve a poner encima, en el mismo lugar."""
import sys
from pathlib import Path
import cv2
import numpy as np

AQUI = Path(__file__).parent
CALIDAD = [cv2.IMWRITE_WEBP_QUALITY, 82]


def buscar_marca(foto):
    """Regresa (x, y, marca) o None si la foto no trae marca de agua."""
    k = foto.shape[1] / 1707
    marca = cv2.imread(str(AQUI / "escenas" / "logo.png"), 0)
    marca = cv2.resize(marca, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_LINEAR)
    trazo = lambda g: g.astype(np.float32) - cv2.GaussianBlur(g.astype(np.float32), (0, 0), 6 * k)
    parecido = cv2.matchTemplate(trazo(foto.min(2)), trazo(marca), cv2.TM_CCOEFF_NORMED)
    _, valor, _, (x, y) = cv2.minMaxLoc(parecido)
    print(f"marca de agua: {valor:.2f} en {x},{y}")
    return (x, y, marca.astype(np.float32) / 255) if valor > 0.45 else None


def poner_marca(foto, muebles):
    m = buscar_marca(foto)
    if m is None:
        return muebles
    x, y, marca = m
    k = foto.shape[1] / 1707
    capa = np.zeros(foto.shape[:2], np.float32)
    capa[y:y + marca.shape[0], x:x + marca.shape[1]] = marca
    # Solo donde la foto cambió: lo demás ya trae su marca.
    cambio = np.abs(muebles.astype(np.float32) - foto).max(2)
    cambio = np.clip(cv2.GaussianBlur(cv2.dilate(cambio, np.ones((5, 5))), (0, 0), 4 * k) / 24, 0, 1)
    if (cambio * capa).sum() < 1:
        return muebles
    sombra = np.clip(cv2.GaussianBlur(capa, (0, 0), 7 * k) * 1.2, 0, 0.42) * cambio
    capa = (capa * cambio)[..., None]
    o = muebles.astype(np.float32) * (1 - sombra[..., None])
    return (o * (1 - capa) + 250 * capa + 0.5).clip(0, 255).astype(np.uint8)


if __name__ == "__main__":
    for nombre in sys.argv[1:]:
        foto = cv2.imread(str(AQUI / "trabajo" / f"{nombre}.png"))
        for estilo in ("minimalista", "contemporaneo"):
            destino = AQUI.parent / "public" / "img" / f"muebles-{nombre}-{estilo}.webp"
            lista = cv2.imread(str(AQUI / "trabajo" / f"{nombre}-{estilo}.png"))
            cv2.imwrite(str(destino), poner_marca(foto, lista), CALIDAD)
            print(destino.name, destino.stat().st_size // 1024, "KB")
