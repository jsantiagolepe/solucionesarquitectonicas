"""Punto Rioja 02, foto 9: la misma toma que la 8, retocada."""
import importlib.util
from pathlib import Path

s = importlib.util.spec_from_file_location("foto8", Path(__file__).with_name("puntorioja02-8.py"))
foto8 = importlib.util.module_from_spec(s)
s.loader.exec_module(foto8)

armar = foto8.armar
MUESTRAS = [tuple(round(v * 1025 / 1707) for v in r) for r in foto8.MUESTRAS]
