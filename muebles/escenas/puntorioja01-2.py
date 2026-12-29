"""Punto Rioja 01, foto 2: recámara con baño. x = 0 muro izquierdo, y = 0 clóset."""
from math import pi

MUESTRAS = [(1520, 900, 1690, 1250), (1100, 2300, 1600, 2500)]
REFLEJO = 0.5
PISO, MURO, CLOSET = "#A8A298", "#DDD9D4", "#34373A"


def muebles(e, muro):
    """El mismo cuarto sale en las fotos 2 y 4: mismo acomodo en las dos."""
    e.tapete(muro - 1.55, -1.65, 1.8, 2.3)
    e.cama(muro - 0.02, -1.65, pi, ancho=1.5)
    e.buro(muro - 0.02, -0.62, pi)
    e.buro(muro - 0.02, -2.68, pi)
    e.cuadro("x", muro, -1.65, 1.68, 0.95, 0.62, -1, k=5)


def cuarto(e, muro, fondo):
    e.plano([(0, -6, 0), (muro, -6, 0), (muro, 2, 0), (0, 2, 0)], PISO, 0.4)
    e.muro((0, -6), (0, 0), MURO)
    e.muro((muro, -6), (muro, fondo), MURO)
    e.muro((0, 0), (2.1, 0), CLOSET, rug=0.45)
    e.muro((2.1, 0), (2.34, 0), MURO)
    e.muro((2.34, 0), (2.34, fondo), MURO)
    e.muro((2.34, fondo), (muro, fondo), "#B98A3C", rug=0.5)
    e.ambiente(0.4)
    e.luz(2.3, -0.6, 2.88, 0.35, 26)
    e.luz(2.3, -2.6, 2.88, 0.35, 26)
    e.luz(0.8, -2.0, 2.88, 0.35, 18)


def armar(e):
    muebles(e, 3.11)
    cuarto(e, 3.11, 0.73)
