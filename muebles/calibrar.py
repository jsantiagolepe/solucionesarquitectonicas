"""Saca la cámara de una foto a partir de líneas rectas del cuarto.

    python3 calibrar.py <nombre>      (lee escenas/<nombre>.json)

En el JSON, "lineas" trae segmentos [x1,y1,x2,y2] en pixeles de la foto, por eje:
  x = a lo ancho, y = hacia el fondo, z = verticales.
"origen" es el pixel de un punto del PISO que será (0,0,0), y "medida" fija la
escala: {"pixel": [x,y], "z": metros} es un punto justo arriba del origen, o
{"pixel": [x,y], "x"|"y": metros} es otro punto del piso sobre ese eje.
Guarda la cámara en el mismo JSON y dibuja trabajo/<nombre>-malla.png para
revisarla: la cuadrícula (50 cm) debe seguir al piso y las verdes, a los muros.
"""
import json, sys
from pathlib import Path
import cv2, numpy as np
from scipy.optimize import least_squares

AQUI = Path(__file__).parent
nombre = sys.argv[1]
ruta = AQUI / "escenas" / f"{nombre}.json"
d = json.loads(ruta.read_text())
img = cv2.imread(str(AQUI / "trabajo" / f"{nombre}.png"))
H, W = img.shape[:2]
E = {"x": 0, "y": 1, "z": 2}


def km(p):
    return np.array([[p[0], 0, p[1]], [0, p[0], p[2]], [0, 0, 1.0]])


def residuos(p):
    R, _ = cv2.Rodrigues(p[3:6])
    r = [(p[1] - W / 2) * 0.01, (p[2] - H / 2) * 0.01]
    for eje, segs in d["lineas"].items():
        v = km(p) @ R[:, E[eje]]
        for x1, y1, x2, y2 in segs:
            l = np.cross([(x1 + x2) / 2, (y1 + y2) / 2, 1], v)
            r.append(l @ [x1, y1, 1] / np.hypot(l[0], l[1]))
    return np.array(r)


if "camara" not in d or "--otra-vez" in sys.argv:
    mejor = None
    for f in (0.5, 0.7, 0.95):
        for giro in (-0.8, -0.4, 0, 0.4, 0.8):
            Rz = np.array([[np.cos(giro), -np.sin(giro), 0], [np.sin(giro), np.cos(giro), 0], [0, 0, 1]])
            R0 = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]) @ Rz
            s = least_squares(residuos, np.r_[f * W * 1.3, W / 2, H / 2, cv2.Rodrigues(R0)[0].ravel()], loss="soft_l1", x_scale=[W, W, H, 1, 1, 1])
            R, _ = cv2.Rodrigues(s.x[3:6])
            if R[1, 2] < 0 and R[2, 1] > 0 and (mejor is None or s.cost < mejor.cost):  # z para arriba, y al fondo
                mejor = s
    p = mejor.x
    R, _ = cv2.Rodrigues(p[3:6])
    Ki = np.linalg.inv(km(p))
    rayo = lambda q: Ki @ np.r_[q, 1]
    # t = s·rayo(origen); el punto conocido debe caer en su pixel
    m = d["medida"]
    eje = next(k for k in "xyz" if k in m)
    a, b = rayo(d["origen"]), rayo(m["pixel"])
    s = np.linalg.lstsq(np.c_[a, -b], -R[:, E[eje]] * m[eje], rcond=None)[0][0]
    d["camara"] = {"f": p[0], "cx": p[1], "cy": p[2], "r": list(p[3:6]), "t": list(s * a), "ancho": W, "alto": H}
    print("error de cada linea (px):", np.round(residuos(p)[2:], 1))
    ruta.write_text(json.dumps(d, indent=1, ensure_ascii=False))

c = d["camara"]
R, _ = cv2.Rodrigues(np.array(c["r"]))
t = np.array(c["t"])
K = np.array([[c["f"], 0, c["cx"]], [0, c["f"], c["cy"]], [0, 0, 1.0]])
C = -R.T @ t
print("camara a", np.round(C, 2), "m")


def al_piso(q):
    v = R.T @ np.linalg.inv(K) @ np.r_[q, 1]
    return np.round((C - v * C[2] / v[2])[:2], 2)


def al_muro(q, eje, valor):
    v = R.T @ np.linalg.inv(K) @ np.r_[q, 1]
    return np.round(C + v * (valor - C[E[eje]]) / v[E[eje]], 2)


for n, q in d.get("puntos", {}).items():
    print(n, "piso", al_piso(q))
for n, (q, eje, valor) in d.get("puntos_muro", {}).items():
    print(n, "muro", al_muro(q, eje, valor))


def linea(a, b, color, g=2):
    P = R @ np.array([np.linspace(a[i], b[i], 60) for i in range(3)]) + t[:, None]
    P = P[:, P[2] > 0.2]
    if P.shape[1] > 1:
        u = (K @ P)[:2] / P[2]
        cv2.polylines(img, [np.clip(u.T, -9999, 9999).astype(np.int32)], False, color, g)


cx, cy = np.round(C[:2] * 2) / 2
for k in np.arange(-6, 8.01, 0.5):
    linea((cx + k, cy - 1, 0), (cx + k, cy + 9, 0), (0, 0, 255))
    linea((cx - 6, cy + k + 1, 0), (cx + 8, cy + k + 1, 0), (255, 0, 0))
for q in list(d.get("puntos", {}).values()) + [d["origen"]]:
    x, y = al_piso(q)
    linea((x, y, 0), (x, y, 1), (0, 200, 0), 5)
cv2.imwrite(str(AQUI / "trabajo" / f"{nombre}-malla.png"), img)
