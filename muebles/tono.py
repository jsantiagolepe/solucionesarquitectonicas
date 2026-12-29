"""Le regresa su tono real a una foto sacada con capturas del navegador integrado:

    python3 tono.py <nombre> [<nombre> ...]

Las capturas salen unos 10 niveles más oscuras que la foto de la página, y al pasar
la línea se notaría el cambio. La curva se midió comparando 13 fotos con las de la
página (error medio: medio nivel de 255). NO usar con fotos bajadas directo."""
import sys
from pathlib import Path
import cv2
import numpy as np

GAMA = 1.9632
MEZCLA = np.array([[1.1207, -0.1086, -0.0121], [-0.0353, 1.0124, 0.0228], [-0.0031, -0.0424, 1.0455]])


def corregir(bgr):
    x = (bgr[..., ::-1].astype(np.float32) / 255) ** GAMA @ MEZCLA.T
    x = np.clip(x, 0, 1)
    x = np.where(x <= 0.0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - 0.055)
    return (x[..., ::-1] * 255 + 0.5).clip(0, 255).astype(np.uint8)


if __name__ == "__main__":
    for nombre in sys.argv[1:]:
        foto = Path(__file__).parent / "trabajo" / f"{nombre}.png"
        captura = foto.with_name(f"{nombre}-captura.png")
        if captura.exists():
            print(nombre, "ya estaba corregida")
            continue
        foto.rename(captura)
        cv2.imwrite(str(foto), corregir(cv2.imread(str(captura))))
        print(nombre, "corregida")
