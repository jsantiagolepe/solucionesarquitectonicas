"""Punto Rioja 01, foto 4: el cuarto de la foto 2 visto desde la otra esquina."""
import importlib.util
from pathlib import Path

s = importlib.util.spec_from_file_location("foto2", Path(__file__).with_name("puntorioja01-2.py"))
foto2 = importlib.util.module_from_spec(s)
s.loader.exec_module(foto2)

MUESTRAS = [(1300, 1000, 1600, 1250), (300, 2250, 800, 2480)]
REFLEJO = 0.5


def armar(e):
    foto2.muebles(e, 3.19)
    foto2.cuarto(e, 3.19, 0.6)
