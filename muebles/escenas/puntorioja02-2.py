"""Punto Rioja 02, foto 2: doble altura con el ventanal al patio. y crece hacia el ventanal."""
from math import pi

MUESTRAS = [(100, 1720, 280, 1950), (300, 2380, 800, 2480)]


def armar(e):
    e.tapete(0.55, 1.45, 2.0, 1.75)
    e.mesa_centro(0.62, 1.5)
    e.sillon(-0.62, 1.05, -1.3)
    e.sillon(-0.62, 1.98, -1.85)
    e.planta(-0.88, 2.78)
    e.tele(2.38, 1.62, pi)
    e.lampara_pie(2.08, 2.8)
    Z, m = 4.8, "#D9CBB6"
    e.plano([(-1.23, -5, 0), (2.4, -5, 0), (2.4, 3.13, 0), (-1.23, 3.13, 0)], "#C9B48E", 0.3)
    e.muro((-1.23, -5), (-1.23, 3.13), m, Z)
    e.muro((2.4, -5), (2.4, 3.13), m, Z)
    e.muro((-1.23, 3.13), (2.4, 3.13), "#6F7580", Z, 0.08)
    e.ambiente(0.4)
    for x, y in ((-0.4, 2.4), (1.6, 2.4), (-0.4, 0.2), (1.6, 0.2)):
        e.luz(x, y, 4.7, 0.4, 46)
