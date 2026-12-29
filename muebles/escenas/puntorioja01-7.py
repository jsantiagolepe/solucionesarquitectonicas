"""Punto Rioja 01, foto 7: recámara con puerta a la sala. x = 0 es el muro derecho, y = 0 el clóset."""
from math import pi

MUESTRAS = [(1600, 1000, 1690, 1500), (1000, 2350, 1500, 2520)]
REFLEJO = 0.5


def armar(e):
    # Cama individual pegada hacia el clóset: con una más ancha no se ve el piso.
    e.tapete(-1.25, -1.75, 1.7, 1.9)
    e.cama(-0.02, -1.3, pi, ancho=1.05, largo=1.9)
    e.buro(-0.02, -2.12, pi)
    e.cuadro("x", 0, -1.4, 1.68, 0.8, 0.6, -1, k=9)
    m, c = "#E2E2E4", "#54585C"
    e.plano([(-3.11, -6, 0), (0, -6, 0), (0, 1, 0), (-3.11, 1, 0)], "#B4B1AA", 0.4)
    e.muro((0, -6), (0, 0), m)
    e.muro((-3.11, -6), (-3.11, -0.5), m)
    e.muro((-2.06, 0), (0, 0), c, rug=0.45)
    e.muro((-2.28, 0), (-2.06, 0), m)
    e.muro((-3.11, 0.6), (-2.28, 0.6), "#B98A3C", rug=0.5)
    e.ambiente(0.5)
    e.luz(-1.1, -0.9, 2.88, 0.35, 26)
    e.luz(-1.8, -2.6, 2.88, 0.35, 26)
