"""Punto Rioja 02, foto 7: recámara principal con clóset de madera (y = 1.77). El muro derecho es x = 2.82."""
from math import pi

MUESTRAS = [(1570, 1050, 1690, 1280), (560, 2200, 1000, 2320)]


def armar(e):
    e.tapete(1.2, -0.45, 1.8, 2.3)
    e.cama(2.8, -0.45, pi, ancho=1.55)
    e.cuadro("x", 2.82, -0.42, 1.72, 0.9, 0.62, -1, k=7)
    if not e.MIN:
        e.banca(0.42, -0.45, pi / 2)
    m = "#E4DCCB"
    e.plano([(-0.7, -5, 0), (2.82, -5, 0), (2.82, 1.77, 0), (-0.7, 1.77, 0)], "#CBBB94", 0.3)
    e.muro((2.82, -5), (2.82, 0.52), m)
    e.muro((2.82, 0.52), (2.82, 1.72), "#7A4A28", 2.45, 0.5)
    e.muro((-0.7, -5), (-0.7, 1.77), m)
    e.muro((-0.7, 1.77), (2.82, 1.77), "#97804F", rug=0.5)
    e.ambiente(0.45)
    e.luz(1.9, -0.6, 2.9, 0.35, 28)
    e.luz(0.1, -0.6, 2.9, 0.35, 28)
