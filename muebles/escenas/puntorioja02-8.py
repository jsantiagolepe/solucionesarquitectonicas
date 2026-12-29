"""Punto Rioja 02, foto 8: sala de doble altura con cocina al fondo.
Origen en una junta del piso; x a la derecha, y hacia la cocina."""
from math import pi, radians

MUESTRAS = [(1515, 1715, 1695, 1954), (838, 2014, 1117, 2154)]  # muro derecho y piso


def armar(e):
    e.sofa(1.55, 3.35, pi)
    e.tapete(1.55, 2.15, 2.5, 1.75)
    e.mesa_centro(1.5, 2.0)
    e.planta(3.02, 2.45)
    e.lampara_pie(0.18, 3.35)
    e.sillon(2.78, 1.25, radians(62))
    e.banco(-0.12, 4.98)
    e.banco(0.62, 4.98)
    e.cuadro("x", 3.1, 0.16, 1.62, 0.56, 0.8, -1)
    # cuarto
    Z, muro = 3.6, "#E6DDD6"
    e.plano([(-0.57, -4, 0), (4.38, -4, 0), (4.38, 9, 0), (-0.57, 9, 0)], "#C9B48E", 0.3)
    e.muro((-0.57, -4), (-0.57, 9), muro, Z)
    e.muro((3.1, -4), (3.1, 0.61), muro, Z)
    e.muro((3.1, 0.61), (4.38, 0.61), muro, Z)
    e.muro((4.38, 0.61), (4.38, 2.7), "#8F9088", Z, 0.08)
    e.muro((3.4, 2.72), (4.38, 2.72), "#5B4029", Z, 0.6)
    e.muro((3.4, 2.72), (3.4, 4.6), "#5B4029", Z, 0.6)
    e.muro((-0.57, 5.28), (1.22, 5.28), "#8E7448", 1.0, 0.6)
    e.ambiente(0.42)
    for x, y, z, d, w in ((1.2, 0.3, 4.0, 0.5, 52), (1.4, 2.6, 3.9, 0.5, 52), (2.6, 1.6, 4.0, 0.4, 24), (0.4, 4.6, 2.4, 0.25, 9), (1.5, 4.7, 2.4, 0.25, 7)):
        e.luz(x, y, z, d, w)
