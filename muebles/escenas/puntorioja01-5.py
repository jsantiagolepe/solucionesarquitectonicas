"""Punto Rioja 01, foto 5: recámara principal con clóset gris.
x = 0 es el muro izquierdo, y = 0 el clóset, la cámara está hacia -y."""

MUESTRAS = [(60, 900, 420, 1200), (900, 2150, 1300, 2350)]  # muro izquierdo y piso
REFLEJO = 0.5


def armar(e):
    e.tapete(1.72, -1.5, 1.75, 2.35)
    e.cama(0.02, -1.47)
    e.buro(0.02, -0.36)
    e.cuadro("x", 0, -1.38, 1.66, 0.85, 0.6, 1, k=2)
    if not e.MIN:
        e.banca(2.42, -1.47, 1.5708)
    # cuarto
    e.plano([(0, -6, 0), (3.25, -6, 0), (3.25, 0, 0), (0, 0, 0)], "#A39C90", 0.4)
    e.muro((0, -6), (0, 0), "#DAD6D2")
    e.muro((3.25, -6), (3.25, 0), "#DAD6D2")
    e.muro((0, 0), (3.25, 0), "#34373A", rug=0.45)
    e.ambiente(0.4)
    e.luz(0.75, -0.75, 2.88, 0.35, 26)
    e.luz(2.0, -2.6, 2.88, 0.35, 26)
