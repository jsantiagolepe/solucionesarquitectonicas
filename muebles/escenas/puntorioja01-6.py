"""Punto Rioja 01, foto 6: sala y comedor, con el patio al fondo.
x crece a la derecha, y hacia el ventanal."""
from math import pi

MUESTRAS = [(1130, 1600, 1250, 1780), (200, 2300, 650, 2480)]
REFLEJO = 0.5


def armar(e):
    e.tapete(0.62, 1.75, 2.0, 2.5)
    e.sofa(-0.38, 1.75, -pi / 2, w=2.05)
    e.mesa_centro(0.72, 1.7)
    e.tele(2.35, 0.78, pi)
    e.planta(1.0, 3.55)
    e.comedor(0.2, -0.5, r=0.5, sillas=4, giro=0.6)
    e.cuadro("x", -0.88, 1.75, 1.75, 1.1, 0.72, 1, k=3)
    Z, m = 3.9, "#E4E1DD"
    e.plano([(-0.88, -5, 0), (2.38, -5, 0), (2.38, 6, 0), (-0.88, 6, 0)], "#BDB8AF", 0.4)
    e.muro((-0.88, -5), (-0.88, 3.9), m, Z)
    e.muro((-0.88, 3.9), (0.8, 3.9), "#7C8480", Z, 0.1)
    e.muro((0.8, 3.93), (1.25, 3.93), m, Z)
    e.muro((2.37, -0.13), (2.37, 1.65), m, Z)
    e.muro((2.37, -1.14), (2.37, -0.13), "#B98A3C", 2.2, 0.5)
    e.muro((2.37, -5), (2.37, -1.14), m, Z)
    e.ambiente(0.5)
    for x, y, w in ((0, -1.4, 40), (1.6, -0.2, 40), (0, 2.6, 34), (1.4, 2.6, 34)):
        e.luz(x, y, 3.85, 0.4, w)
