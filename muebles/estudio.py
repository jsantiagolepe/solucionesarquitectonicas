"""Pone muebles 3D en una foto ya calibrada (ver LEEME.md).

    python3 estudio.py <nombre> <minimalista|contemporaneo|los-dos> [escala] [muestras]

escala 0.3 y 16 muestras para revisar rápido; 0.75 y 80 para la buena.
Deja trabajo/<nombre>-<estilo>.png. Cada foto tiene escenas/<nombre>.json (la
cámara) y escenas/<nombre>.py (el cuarto, las luces y dónde va cada mueble).
Medidas en metros; giros en radianes.
"""
import importlib.util, json, math, random, sys
from pathlib import Path
import bpy, bmesh, cv2, numpy as np, OpenEXR
from mathutils import Matrix, Vector, noise

AQUI = Path(__file__).parent
TRABAJO = AQUI / "trabajo"

# ------------------------------------------------------------------ materiales


def srgb(h):
    c = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1,)


def _nodos(nombre):
    m = bpy.data.materials.new(nombre)
    if not m.node_tree:
        m.use_nodes = True
    n = m.node_tree.nodes
    return m, n, m.node_tree.links, next(x for x in n if x.type == "BSDF_PRINCIPLED")


def mat(nombre, color, rug=0.8, metal=0, bump=0, escala=200, var=0, sheen=0, luz=None):
    m, n, l, b = _nodos(nombre)
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rug
    b.inputs["Metallic"].default_value = metal
    b.inputs["Sheen Weight"].default_value = sheen
    if luz:
        b.inputs["Emission Color"].default_value = srgb(color)
        b.inputs["Emission Strength"].default_value = luz
    if bump or var:
        tc = n.new("ShaderNodeTexCoord")
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = escala
        t.inputs["Detail"].default_value = 4
        l.new(tc.outputs["Object"], t.inputs["Vector"])
        if bump:
            bp = n.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = bump
            bp.inputs["Distance"].default_value = 0.004
            l.new(t.outputs[0], bp.inputs["Height"])
            l.new(bp.outputs[0], b.inputs["Normal"])
        if var:
            r = n.new("ShaderNodeValToRGB")
            c = np.array(srgb(color)[:3])
            for e, pos, k in zip(r.color_ramp.elements, (0.35, 0.65), (1 - var, 1 + var)):
                e.position = pos
                e.color = tuple(np.minimum(1, c * k)) + (1,)
            l.new(t.outputs[0], r.inputs[0])
            l.new(r.outputs[0], b.inputs["Base Color"])
    return m


def madera(nombre, claro, oscuro, rug=0.42, veta=(1.2, 14, 14)):
    m, n, l, b = _nodos(nombre)
    b.inputs["Roughness"].default_value = rug
    tc, mp = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = veta
    t = n.new("ShaderNodeTexNoise")
    t.inputs["Scale"].default_value = 3
    t.inputs["Detail"].default_value = 8
    t.inputs["Distortion"].default_value = 0.6
    r = n.new("ShaderNodeValToRGB")
    for e, pos, c in zip(r.color_ramp.elements, (0.3, 0.7), (oscuro, claro)):
        e.position = pos
        e.color = srgb(c)
    l.new(tc.outputs["Object"], mp.inputs[0])
    l.new(mp.outputs[0], t.inputs[0])
    l.new(t.outputs[0], r.inputs[0])
    l.new(r.outputs[0], b.inputs["Base Color"])
    return m


# ------------------------------------------------------------------ el estudio


class Estudio:
    def __init__(self, estilo):
        self.MIN = estilo == "minimalista"
        random.seed(4)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.escena = bpy.context.scene
        self.col = self.escena.collection
        self.muebles, self.cuarto, self.focos = [], [], []
        self.paleta()

    def paleta(self):
        S = self
        tela = dict(rug=0.95, bump=0.5, escala=260)
        if S.MIN:
            S.sofa_t = mat("sofa", "#DAD0C1", var=0.05, sheen=0.3, **tela)
            S.cojines = [mat("c1", "#8E8B6C", var=0.06, **tela), mat("c2", "#EFE8DB", var=0.04, **tela), mat("c3", "#C2AC8E", var=0.08, **tela)]
            S.mad = madera("roble", "#C99E6B", "#A87C4C")
            S.madv = madera("roble-v", "#C99E6B", "#A87C4C", veta=(14, 1.2, 14))
            S.pata, S.metal = S.mad, mat("metal", "#23211F", 0.4, 1)
            S.tapete_t = mat("tapete", "#D9D2C4", 1, bump=1, escala=110, var=0.13)
            S.sillon_t = mat("sillon", "#C9BBA5", var=0.06, **tela)
            S.pantalla = mat("pantalla", "#FFF0DA", 0.9, luz=0.75)
            S.maceta = mat("maceta", "#E6E0D6", 0.7, bump=0.3, escala=30)
            S.sabana = mat("sabana", "#F1ECE3", 0.95, bump=0.25, escala=60)
            S.edredon = mat("edredon", "#E9E1D4", 0.95, bump=0.4, escala=90, sheen=0.2)
            S.manta = mat("manta", "#B7A58A", 1, bump=1, escala=140, var=0.12)
            S.libro = [mat("l1", "#E9E3D8", 0.7), mat("l2", "#7C7A66", 0.7)]
            S.arte = ("#EFE7DA", "#CDBB9F", "#9A9A7E", "#E0D3BF")
        else:
            S.sofa_t = mat("sofa", "#4A4C50", var=0.08, sheen=0.35, **tela)
            S.cojines = [mat("c1", "#B4774A", 0.7, bump=0.3, escala=90, var=0.08), mat("c2", "#D8CFC2", var=0.05, **tela), mat("c3", "#26323A", var=0.08, **tela)]
            S.mad = madera("nogal", "#7A4D30", "#472917")
            S.madv = madera("nogal-v", "#7A4D30", "#472917", veta=(14, 1.2, 14))
            S.pata, S.metal = mat("negro", "#1B1A19", 0.4, 0.8), mat("laton", "#B08D4E", 0.28, 1)
            S.tapete_t = mat("tapete", "#A9A39B", 1, bump=1, escala=70, var=0.32)
            S.sillon_t = mat("sillon", "#A86B3F", 0.5, bump=0.25, escala=70, var=0.08)
            S.pantalla = mat("pantalla", "#FFE9C9", 0.9, luz=1.0)
            S.maceta = mat("maceta", "#2A2B2C", 0.55, bump=0.2, escala=30)
            S.sabana = mat("sabana", "#E6E1D9", 0.95, bump=0.25, escala=60)
            S.edredon = mat("edredon", "#D5CFC6", 0.95, bump=0.4, escala=90, sheen=0.2)
            S.manta = mat("manta", "#3B4248", 1, bump=1, escala=140, var=0.18)
            S.libro = [mat("l1", "#E9E3D8", 0.7), mat("l2", "#1F2A30", 0.7)]
            S.arte = ("#E9E2D6", "#B4774A", "#26323A", "#8C8378")
        S.ceramica = mat("ceramica", "#F1ECE3", 0.35)
        S.marmol = mat("marmol", "#E8E4DD", 0.2, var=0.06, escala=4)
        S.hoja_m = mat("hoja", "#3E6B34", 0.42, var=0.3, escala=9)
        S.tallo = mat("tallo", "#6B4A30", 0.8)
        S.tierra = mat("tierra", "#2B2018", 1)

    # -------- formas básicas
    def malla(self, nombre, V, F, m, loc=(0, 0, 0), rot=(0, 0, 0), suave=True):
        me = bpy.data.meshes.new(nombre)
        me.from_pydata(V, [], F)
        return self.objeto(me, m, loc, rot, suave)

    def objeto(self, me, m, loc, rot, suave):
        o = bpy.data.objects.new(me.name, me)
        self.col.objects.link(o)
        o.location, o.rotation_euler = loc, rot
        me.materials.append(m)
        me.polygons.foreach_set("use_smooth", [suave] * len(me.polygons))
        self.muebles.append(o)
        return o

    def cojin(self, w, d, h, m, loc, rot=(0, 0, 0), e1=0.45, e2=0.22, arr=0.006):
        """Bloque acolchado. e1 y e2 chicos = más cuadrado; arr = arrugas."""
        nu, nv = 72, 36
        f = lambda a, e: math.copysign(abs(a) ** e, a)
        V = []
        for j in range(nv + 1):
            p = -math.pi / 2 + math.pi * j / nv
            for i in range(nu):
                t = 2 * math.pi * i / nu
                x = w / 2 * f(math.cos(p), e1) * f(math.cos(t), e2)
                y = d / 2 * f(math.cos(p), e1) * f(math.sin(t), e2)
                z = h / 2 * f(math.sin(p), e1)
                n = noise.noise(Vector((x * 5 + loc[0] * 7, y * 5 + loc[1] * 3, z * 5))) * arr
                V.append((x + n, y + n, z + n * 1.5))
        F = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu)]
        return self.malla("cojin", V, F, m, loc, rot)

    def caja(self, w, d, h, m, loc, rot=(0, 0, 0), bis=0.008):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
        if bis:
            bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bis, segments=3, profile=0.5, affect="EDGES")
        me = bpy.data.meshes.new("caja")
        bm.to_mesh(me)
        bm.free()
        return self.objeto(me, m, loc, rot, False)

    def torno(self, perfil, m, loc, rot=(0, 0, 0), n=64):
        V = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in perfil for i in range(n)]
        F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(perfil) - 1) for i in range(n)]
        return self.malla("torno", V, F, m, loc, rot)

    def disco(self, r, h, m, loc, b=0.01):
        return self.torno([(0, 0), (r - b, 0), (r, b), (r, h - b), (r - b, h), (0, h)], m, loc)

    def tubo(self, a, b, r1, r2, m, n=20):
        a, b = Vector(a), Vector(b)
        L = (b - a).length
        return self.torno([(0, 0), (r1, 0), (r2, L), (0, L)], m, a, (b - a).to_track_quat("Z", "Y").to_euler(), n)

    def girar(self, desde, x, y, rz):
        """Lleva a su lugar lo creado desde `desde` (se arma en el origen)."""
        M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, "Z")
        for o in self.muebles[desde:]:
            o.matrix_world = M @ Matrix.LocRotScale(o.location, o.rotation_euler, None)

    def foco(self, loc, watts=9, r=0.1):
        L = bpy.data.lights.new("foco", "POINT")
        L.energy, L.color, L.shadow_soft_size = watts, (1, 0.78, 0.55), r
        o = bpy.data.objects.new("foco", L)
        o.location = loc
        self.col.objects.link(o)
        self.focos.append(o)

    # -------- sala
    def sofa(self, x, y, rz=0, w=2.15):
        """Mira hacia +y cuando rz = 0."""
        S, i0, pr, ha = self, len(self.muebles), 0.92, 0.60
        br = 0.17 if S.MIN else 0.2
        S.caja(w - 0.06, pr - 0.08, 0.13, S.sofa_t, (0, 0, 0.205), bis=0.03)
        for s in (-1, 1):
            S.cojin(br, pr, ha - 0.13, S.sofa_t, (s * (w / 2 - br / 2), 0, 0.14 + (ha - 0.13) / 2), e1=0.18, e2=0.16, arr=0.003)
        S.cojin(w - 0.05, 0.2, 0.70, S.sofa_t, (0, -pr / 2 + 0.1, 0.47), e1=0.2, e2=0.12, arr=0.003)
        aw = (w - 2 * br) / 2
        for i in range(2):
            cx = -w / 2 + br + aw * (i + 0.5)
            S.cojin(aw - 0.008, pr - 0.2, 0.19, S.sofa_t, (cx, 0.09, 0.355), e1=0.3, e2=0.13)
            S.cojin(aw - 0.03, 0.24, 0.46, S.sofa_t, (cx, -pr / 2 + 0.29, 0.63), rot=(0.2, 0, 0), e1=0.42, e2=0.3, arr=0.012)
        for sx in (-1, 1):
            for sy in (-1, 1):
                S.tubo((sx * (w / 2 - 0.12), sy * (pr / 2 - 0.12), 0.145), (sx * (w / 2 - 0.09), sy * (pr / 2 - 0.09), 0), 0.022, 0.014, S.pata)
        juego = [(-w / 2 + 0.42, 0, 0.46, 0.28, 0.1), (-w / 2 + 0.72, 1, 0.4, 0.34, -0.12), (w / 2 - 0.45, 2, 0.45, 0.28, -0.08)]
        if not S.MIN:
            juego = [(-w / 2 + 0.42, 0, 0.47, 0.28, 0.08), (-w / 2 + 0.74, 1, 0.42, 0.35, -0.1), (w / 2 - 0.44, 2, 0.46, 0.28, -0.1), (w / 2 - 0.76, 0, 0.38, 0.36, 0.12)]
        for cx, m, s, gy, gz in juego:
            S.cojin(s, 0.15, s, S.cojines[m], (cx, -pr / 2 + 0.24 + gy * 0.55, 0.42 + s / 2), rot=(0.32, gz, 0), e1=0.62, e2=0.32, arr=0.012)
        S.girar(i0, x, y, rz)

    def sillon(self, x, y, rz=0):
        S, i0 = self, len(self.muebles)
        S.cojin(0.60, 0.62, 0.17, S.sillon_t, (0, 0.03, 0.38), e1=0.34, e2=0.2)
        S.cojin(0.60, 0.17, 0.56, S.sillon_t, (0, -0.29, 0.66), rot=(0.24, 0, 0), e1=0.4, e2=0.28, arr=0.008)
        for s in (-1, 1):
            S.tubo((s * 0.34, 0.30, 0), (s * 0.34, 0.27, 0.56), 0.017, 0.017, S.mad)
            S.tubo((s * 0.34, -0.36, 0), (s * 0.34, -0.30, 0.56), 0.017, 0.017, S.mad)
            S.caja(0.055, 0.72, 0.028, S.mad, (s * 0.34, -0.02, 0.57), bis=0.01)
            S.caja(0.03, 0.62, 0.05, S.mad, (s * 0.33, -0.02, 0.28), bis=0.006)
            S.caja(0.66, 0.03, 0.05, S.mad, (0, 0.29 * s - 0.02, 0.28), bis=0.006)
        S.girar(i0, x, y, rz)

    def tapete(self, x, y, w, d, rz=0):
        S, nx, ny = self, 110, 80
        V = []
        for j in range(ny + 1):
            for i in range(nx + 1):
                u, v = i / nx, j / ny
                z = 0.016 * min(1, min(u, 1 - u, v, 1 - v) * 40) ** 0.5 + noise.noise(Vector((u * 60, v * 45, 0))) * 0.002
                V.append(((u - 0.5) * w, (v - 0.5) * d, z))
        F = [(a, a + 1, a + nx + 2, a + nx + 1) for j in range(ny) for a in range(j * (nx + 1), j * (nx + 1) + nx)]
        S.malla("tapete", V, F, S.tapete_t, (x, y, 0.002), (0, 0, rz))
        if not S.MIN and not rz:
            for k in (-0.36, -0.12, 0.12, 0.36):
                S.caja(w * 0.96, 0.018, 0.008, S.cojines[2], (x, y + k * d, 0.018), bis=0)

    def mesa_centro(self, x, y):
        S = self
        if S.MIN:
            S.disco(0.44, 0.035, S.mad, (x, y, 0.345), 0.012)
            for a in (0, math.pi / 2):
                S.caja(0.62, 0.045, 0.335, S.mad, (x, y, 0.172), (0, 0, a + 0.5), bis=0.006)
        else:
            S.disco(0.42, 0.03, S.mad, (x - 0.08, y, 0.37))
            S.disco(0.29, 0.025, S.marmol, (x + 0.42, y - 0.22, 0.29), 0.008)
            for cx, cy, r, h in ((x - 0.08, y, 0.33, 0.37), (x + 0.42, y - 0.22, 0.22, 0.29)):
                for a in range(4):
                    t = a * math.pi / 2 + 0.5
                    S.tubo((cx + r * math.cos(t), cy + r * math.sin(t), h), (cx + (r + 0.03) * math.cos(t), cy + (r + 0.03) * math.sin(t), 0), 0.009, 0.009, S.metal)
        z = 0.38 if S.MIN else 0.40
        S.libros(x - 0.1, y - 0.11, z)
        S.florero(x - 0.2, y + 0.12, z, 0.9)

    def libros(self, x, y, z, rz=0.25):
        self.caja(0.26, 0.19, 0.03, self.libro[0], (x, y, z + 0.015), (0, 0, rz), 0.003)
        self.caja(0.22, 0.16, 0.025, self.libro[1], (x, y, z + 0.043), (0, 0, rz - 0.15), 0.003)

    def florero(self, x, y, z, s=1):
        S = self
        S.torno([(r * s, h * s) for r, h in ((0, 0), (0.05, 0), (0.075, 0.04), (0.082, 0.09), (0.06, 0.15), (0.03, 0.185), (0.034, 0.205), (0.026, 0.2), (0.02, 0.17))], S.ceramica, (x, y, z))
        for _ in range(9):
            a, inc, L = random.uniform(0, 6.28), random.uniform(0.15, 0.6), random.uniform(0.2, 0.34) * s
            p = Vector((x, y, z + 0.18 * s))
            d = Vector((math.sin(inc) * math.cos(a), math.sin(inc) * math.sin(a), math.cos(inc)))
            S.tubo(p, p + d * L, 0.0022, 0.0015, S.tallo, 6)
            for q in range(9):
                S.hoja(p + d * L * (0.3 + 0.7 * q / 8), random.uniform(0, 6.28), random.uniform(0.2, 1.1), 0.045 * s, 0.02 * s)

    def hoja(self, p, a, inc, L, w, n=8):
        V = []
        for i in range(n + 1):
            t = i / n
            ww = w * math.sin(math.pi * min(1, t * 1.02 + 0.02)) ** 0.7 * (1 - 0.25 * t)
            V += [(t * L, s * ww, -0.35 * L * t * t + abs(s) * ww * 0.35) for s in (-1, 0, 1)]
        F = [(b, b + 1, b + 4, b + 3) for i in range(n) for b in (i * 3, i * 3 + 1)]
        self.malla("hoja", V, F, self.hoja_m, p, (random.uniform(-0.4, 0.4), -inc, a))

    def planta(self, x, y, h=1.75):
        S = self
        S.torno([(0, 0), (0.135, 0), (0.165, 0.05), (0.18, 0.30), (0.165, 0.32), (0.155, 0.29), (0, 0.285)], S.maceta, (x, y, 0))
        S.disco(0.155, 0.01, S.tierra, (x, y, 0.28), 0.003)
        for k in range(3):
            a = k * 2.1 + 0.4
            p = Vector((x + 0.03 * math.cos(a), y + 0.03 * math.sin(a), 0.28))
            top = p + Vector((0.17 * math.cos(a), 0.17 * math.sin(a), h - 0.45 - 0.18 * k))
            q = p
            for s in range(1, 7):
                c = p.lerp(top, s / 6) + Vector((random.uniform(-0.015, 0.015), random.uniform(-0.015, 0.015), 0))
                S.tubo(q, c, 0.013 * (1 - s / 12), 0.012 * (1 - s / 12), S.tallo, 10)
                q = c
            for s in range(20):
                t = 0.34 + 0.66 * s / 19
                S.hoja(p.lerp(top, t), s * 2.4 + k, random.uniform(0.1, 0.9) * (0.5 + t * 0.7), random.uniform(0.19, 0.29), random.uniform(0.06, 0.085))

    def lampara_pie(self, x, y):
        S = self
        if S.MIN:
            for k in range(3):
                a = k * 2.094 + 0.5
                S.tubo((x + 0.24 * math.cos(a), y + 0.24 * math.sin(a), 0), (x, y, 1.28), 0.012, 0.012, S.mad)
            S.torno([(0.20, 1.24), (0.165, 1.52)], S.pantalla, (x, y, 0))
        else:
            S.disco(0.15, 0.02, S.metal, (x, y, 0), 0.005)
            S.tubo((x, y, 0), (x, y, 1.45), 0.01, 0.01, S.metal)
            S.torno([(0, 1.62), (0.05, 1.62), (0.21, 1.44), (0.205, 1.435), (0.045, 1.61)], S.metal, (x, y, 0))
            S.torno([(0, 1.47), (0.07, 1.47), (0.08, 1.51), (0, 1.56)], S.pantalla, (x, y, 0))
        S.foco((x, y, 1.39))

    def cuadro(self, muro, valor, centro, z, w, h, hacia, k=1):
        """En el muro x=valor o y=valor; `hacia` 1 o -1: para qué lado mira."""
        S, N, i0 = self, 256, len(self.muebles)
        yy, xx = np.mgrid[0 : 1 : N * 1j, 0 : 1 : N * 1j]
        pal = [np.array(srgb(c)[:3]) for c in S.arte]
        px = np.ones((N, N, 4), np.float32)
        px[..., :3] = pal[0]
        rs = np.random.RandomState(k + 3)
        for c in range(3):
            cx, cy, r = rs.uniform(0.25, 0.75), rs.uniform(0.2, 0.8), rs.uniform(0.2, 0.34)
            d = np.hypot((xx - cx) * 1.15, yy - cy) + 0.05 * np.sin(xx * 9 + c * 2) + 0.04 * np.cos(yy * 7 + k)
            a = np.clip((r - d) * 60, 0, 1)[..., None] * (0.92 if c else 0.8)
            px[..., :3] = px[..., :3] * (1 - a) + pal[c + 1] * a
        im = bpy.data.images.new(f"arte{k}", N, N)
        im.colorspace_settings.name = "Non-Color"
        im.pixels.foreach_set(px.ravel())
        im.pack()
        m, n, l, b = _nodos("arte")
        t = n.new("ShaderNodeTexImage")
        t.image = im
        l.new(t.outputs[0], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = 0.6
        marco, g = (S.mad if S.MIN else S.pata), 0.022
        # Se arma viendo hacia -x y luego se gira a su muro.
        # Los largueros van entre los travesaños: si se enciman, las esquinas salen negras.
        for dy, dz, ww, hh in ((0, h / 2, w + g, g), (0, -h / 2, w + g, g), (w / 2, 0, g, h - g), (-w / 2, 0, g, h - g)):
            S.caja(0.035, ww, hh, marco, (-0.018, dy, z + dz), bis=0.002)
        S.caja(0.01, w - g, h - g, mat("paspartu", "#F4F0E8", 0.9), (-0.014, 0, z), bis=0)
        a, c = w * 0.36, h * 0.38
        o = S.malla("lienzo", [(0, a, -c), (0, -a, -c), (0, -a, c), (0, a, c)], [(0, 1, 2, 3)], m, (-0.0215, 0, z), suave=False)
        uv = o.data.uv_layers.new()
        for q, v in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
            uv.data[q].uv = v
        giro = (0 if hacia < 0 else math.pi) + (0 if muro == "x" else math.pi / 2)
        S.girar(i0, *((valor, centro) if muro == "x" else (centro, valor)), giro)

    # -------- comedor y cocina
    def banco(self, x, y, rz=0):
        S, i0 = self, len(self.muebles)
        r0, r1, rh = (0.11, 0.19, 0.165) if S.MIN else (0.17, 0.21, 0.2)
        if S.MIN:
            S.cojin(0.36, 0.34, 0.07, S.sofa_t, (0, 0, 0.675), e1=0.35, e2=0.3, arr=0.003)
            S.disco(0.17, 0.03, S.mad, (0, 0, 0.625), 0.008)
        else:
            S.cojin(0.38, 0.37, 0.08, S.sillon_t, (0, 0, 0.68), e1=0.35, e2=0.28, arr=0.003)
            S.cojin(0.36, 0.05, 0.2, S.sillon_t, (0, -0.18, 0.84), e1=0.4, e2=0.3, arr=0.003)
        g = 0.014 if S.MIN else 0.01
        for k in range(4):
            a, b = k * math.pi / 2 + 0.785, (k + 1) * math.pi / 2 + 0.785
            S.tubo((r0 * math.cos(a), r0 * math.sin(a), 0.63), (r1 * math.cos(a), r1 * math.sin(a), 0), g, g * 0.85, S.pata)
            S.tubo((rh * math.cos(a), rh * math.sin(a), 0.23), (rh * math.cos(b), rh * math.sin(b), 0.23), 0.008, 0.008, S.pata)
        S.girar(i0, x, y, rz)

    def silla(self, x, y, rz=0):
        """Mira hacia +y cuando rz = 0."""
        S, i0 = self, len(self.muebles)
        t = S.sofa_t if S.MIN else S.sillon_t
        S.cojin(0.46, 0.45, 0.075, t, (0, 0, 0.455), e1=0.35, e2=0.25, arr=0.003)
        S.cojin(0.44, 0.055, 0.32, t, (0, -0.215, 0.73), rot=(0.12, 0, 0), e1=0.4, e2=0.25, arr=0.003)
        for s in (-1, 1):
            S.tubo((s * 0.19, 0.18, 0.43), (s * 0.21, 0.2, 0), 0.015, 0.011, S.pata)
            S.tubo((s * 0.19, -0.19, 0.60), (s * 0.21, -0.22, 0), 0.015, 0.011, S.pata)
        S.girar(i0, x, y, rz)

    def comedor(self, x, y, r=0.55, sillas=4, giro=0.0):
        """Mesa redonda con sillas alrededor."""
        S = self
        S.disco(r, 0.035, S.mad, (x, y, 0.715), 0.012)
        if S.MIN:
            S.torno([(0, 0), (0.3, 0), (0.29, 0.03), (0.12, 0.08), (0.09, 0.3), (0.1, 0.62), (0.2, 0.715)], S.mad, (x, y, 0))
        else:
            for k in range(3):
                a = giro + 0.5 + k * 2.094
                S.tubo((x + 0.1 * math.cos(a), y + 0.1 * math.sin(a), 0.71), (x + 0.36 * math.cos(a), y + 0.36 * math.sin(a), 0), 0.022, 0.016, S.pata)
        for k in range(sillas):
            a = giro + k * 2 * math.pi / sillas
            S.silla(x + (r + 0.16) * math.cos(a), y + (r + 0.16) * math.sin(a), a + math.pi / 2)
        S.florero(x + 0.05, y, 0.75, 1.0)

    def frutero(self, x, y, z):
        S = self
        S.torno([(0, 0), (0.06, 0), (0.065, 0.012), (0.12, 0.05), (0.145, 0.085), (0.138, 0.085), (0.11, 0.055), (0.05, 0.02), (0, 0.018)], S.ceramica if S.MIN else S.metal, (x, y, z))
        frutas = [mat("limon", "#D9B33A", 0.45), mat("lima", "#7E9A3C", 0.45), mat("naranja", "#D07A2C", 0.5)]
        for k, (dx, dy, dz) in enumerate(((-0.05, 0.02, 0.07), (0.05, 0.03, 0.07), (0, -0.05, 0.07), (0.01, 0.01, 0.115))):
            S.cojin(0.075, 0.075, 0.072, frutas[k % 3], (x + dx, y + dy, z + dz), e1=1, e2=1, arr=0.003)

    def tablas(self, x, y, z, rz=0):
        """Tablas de cortar recargadas en el muro que queda en -x."""
        S, i0 = self, len(self.muebles)
        S.caja(0.02, 0.24, 0.36, S.madv, (0.06, 0, z + 0.178), (0, -0.14, 0), 0.006)
        S.disco(0.13, 0.018, S.marmol, (0, 0, 0), 0.004)
        S.muebles[-1].location, S.muebles[-1].rotation_euler = (0.075, 0.13, z + 0.128), (0, math.pi / 2 - 0.16, 0)
        S.girar(i0, x, y, rz)

    def tetera(self, x, y, z):
        S = self
        m = S.ceramica if S.MIN else S.pata
        S.torno([(0, 0), (0.075, 0), (0.09, 0.02), (0.085, 0.1), (0.06, 0.15), (0.025, 0.165), (0, 0.165)], m, (x, y, z))
        S.torno([(0, 0), (0.012, 0), (0.014, 0.02), (0, 0.024)], S.metal, (x, y, z + 0.163))
        S.tubo((x + 0.07, y, z + 0.06), (x + 0.145, y, z + 0.135), 0.016, 0.01, m)
        p = [(x - 0.06, y, z + 0.14), (x - 0.12, y, z + 0.15), (x - 0.135, y, z + 0.09), (x - 0.085, y, z + 0.04)]
        for a, b in zip(p, p[1:]):
            S.tubo(a, b, 0.008, 0.008, m, 10)

    def parrilla(self, x, y, z, w=0.56, d=0.46):
        """Parrilla de vidrio, para el hueco de la cubierta."""
        S = self
        S.caja(w, d, 0.014, mat("vidrio", "#0D0E0F", 0.08), (x, y, z + 0.006), bis=0.003)
        aro = mat("aro", "#4A4C4E", 0.35)
        for dx, dy, r in ((-0.15, -0.1, 0.075), (0.15, -0.1, 0.09), (-0.15, 0.11, 0.09), (0.15, 0.11, 0.075)):
            S.torno([(r - 0.004, 0), (r, 0.0008), (r - 0.0065, 0.0008)], aro, (x + dx, y + dy, z + 0.0135))

    def tele(self, x, y, rz=0, w=1.45):
        """Mueble bajo y pantalla en el muro. La espalda en el origen, mira a +x."""
        S, i0 = self, len(self.muebles)
        S.caja(0.38, w, 0.34, S.mad, (0.2, 0, 0.32), bis=0.008)
        for k in (-1, 0, 1):
            S.caja(0.012, w / 3 - 0.012, 0.31, S.madv, (0.392, k * w / 3, 0.32), bis=0.004)
        for sy in (-1, 1):
            for sx in (0.07, 0.33):
                S.tubo((sx, sy * (w / 2 - 0.1), 0.16), (sx, sy * (w / 2 - 0.08), 0), 0.014, 0.01, S.pata)
        S.caja(0.03, 1.12, 0.64, mat("tele", "#0A0B0C", 0.12), (0.045, 0, 1.12), bis=0.004)
        S.libros(0.2, w / 2 - 0.26, 0.49, 1.4)
        S.florero(0.2, -w / 2 + 0.2, 0.49, 0.85)
        S.girar(i0, x, y, rz)

    # -------- recámara
    def _tela(self, largo, ancho, alto, m, cae_pies, cae_lado, x0, grueso=0.0, r=0.07, semilla=0):
        """Tela tendida sobre la cama: plana arriba y cayendo a los lados y a los pies."""
        def doblez(s, borde):  # recorrido s desde el centro → (avance, caída)
            q = s - (borde - r)
            if q <= 0:
                return s, 0.0
            if q < r * math.pi / 2:
                return borde - r + r * math.sin(q / r), r * (1 - math.cos(q / r))
            return borde, r + q - r * math.pi / 2

        nu, nv = 150, 170
        A, B = largo + cae_pies, ancho / 2 + cae_lado
        V = []
        for j in range(nv + 1):
            v = -B + 2 * B * j / nv
            y, dy = doblez(abs(v), ancho / 2 + grueso)
            for i in range(nu + 1):
                x, dx = doblez(A * i / nu, largo + grueso)
                caida = max(dx, dy)
                p = Vector((x * 2.3 + semilla, v * 2.3, 0))
                arr = noise.noise(p) * 0.016 + noise.noise(p * 2.7) * 0.007
                cx, cy, azar = min(1, dx / 0.18), min(1, dy / 0.18), 3 * noise.noise(p)
                # Los pliegues de lo que cuelga se apagan en la esquina para que no se crucen.
                x += cx * (0.035 + 0.014 * math.sin(v * 15 + azar) * (1 - cy))
                yy = y + cy * (0.035 + 0.014 * math.sin(x * 15 + azar) * (1 - cx))
                V.append((x0 + x, math.copysign(yy, v), alto + grueso - caida + arr * (1 - max(cx, cy))))
        F = [(a, a + 1, a + nu + 2, a + nu + 1) for j in range(nv) for a in range(j * (nu + 1), j * (nu + 1) + nu)]
        o = self.malla("tela", V, F, m)
        if not cae_pies:  # en las esquinas de la colcha el grosor hace picos
            o.modifiers.new("grueso", "SOLIDIFY").thickness = 0.014
        return o

    def cama(self, x, y, rz=0, ancho=1.55, largo=2.0):
        """Cabecera en el origen, los pies hacia +x cuando rz = 0."""
        S, i0, top = self, len(self.muebles), 0.56
        S.caja(largo + 0.02, ancho + 0.02, 0.2, S.mad, (largo / 2 + 0.06, 0, 0.17), bis=0.012)
        for sx in (0.2, largo - 0.12):
            for sy in (-1, 1):
                S.caja(0.06, 0.06, 0.08, S.pata, (sx, sy * (ancho / 2 - 0.12), 0.04), bis=0.006)
        if S.MIN:
            S.caja(0.045, ancho + 0.16, 0.95, S.madv, (0.03, 0, 0.6), bis=0.012)
        else:
            n = 7
            for k in range(n):
                S.cojin(0.11, (ancho + 0.16) / n + 0.006, 1.0, S.sofa_t, (0.055, (k - (n - 1) / 2) * (ancho + 0.16) / n, 0.7), e1=0.2, e2=0.45, arr=0.002)
        S.cojin(largo, ancho, 0.28, S.sabana, (largo / 2 + 0.09, 0, 0.42), e1=0.16, e2=0.07, arr=0.003)
        S._tela(largo - 0.62, ancho, top, S.edredon, 0.31, 0.31, 0.72, grueso=0.02)
        S.cojin(0.3, ancho + 0.07, 0.07, S.sabana, (0.8, 0, top + 0.035), e1=0.5, e2=0.12, arr=0.012)
        S._tela(0.55, ancho, top + 0.005, S.manta, 0, 0.24, largo - 0.68, grueso=0.06, semilla=9)
        for s in (-1, 1):
            S.cojin(0.17, 0.70, 0.47, S.sabana, (0.24, s * 0.38, top + 0.2), rot=(0, -0.36, 0), e1=0.6, e2=0.35, arr=0.016)
            S.cojin(0.16, 0.62, 0.42, S.edredon, (0.39, s * 0.37, top + 0.18), rot=(0, -0.45, 0.04 * s), e1=0.6, e2=0.35, arr=0.016)
        S.cojin(0.14, 0.62 if S.MIN else 0.46, 0.27 if S.MIN else 0.42, S.cojines[0], (0.55, 0.02, top + (0.13 if S.MIN else 0.18)), rot=(0, -0.5, 0.05), e1=0.62, e2=0.33, arr=0.012)
        S.girar(i0, x, y, rz)

    def buro(self, x, y, rz=0, lampara=True):
        """La espalda en el origen, el cajón hacia +x."""
        S, i0, w, d, h = self, len(self.muebles), 0.45, 0.38, 0.5
        S.caja(d, w, 0.022, S.mad, (d / 2, 0, h), bis=0.005)
        S.caja(d, w, 0.022, S.mad, (d / 2, 0, h - 0.19), bis=0.005)
        S.caja(d - 0.03, w - 0.03, 0.165, S.mad, (d / 2, 0, h - 0.095), bis=0.004)
        S.caja(0.018, w - 0.05, 0.145, S.mad, (d - 0.004, 0, h - 0.095), bis=0.004)
        S.disco(0.013, 0.02, S.metal, (d + 0.012, 0, h - 0.105), 0.003)
        for sx in (0.05, d - 0.05):
            for sy in (-1, 1):
                S.tubo((sx, sy * (w / 2 - 0.05), h - 0.2), (sx, sy * (w / 2 - 0.035), 0), 0.015, 0.011, S.pata)
        z = h + 0.011
        if lampara:
            if S.MIN:
                S.torno([(0, 0), (0.06, 0), (0.085, 0.05), (0.08, 0.12), (0.03, 0.19), (0.012, 0.2), (0.012, 0.26)], S.ceramica, (0.17, 0.06, z))
            else:
                S.disco(0.075, 0.015, S.metal, (0.17, 0.06, z), 0.004)
                S.tubo((0.17, 0.06, z), (0.17, 0.06, z + 0.28), 0.008, 0.008, S.metal)
            S.torno([(0.13, z + 0.22), (0.1, z + 0.42)], S.pantalla, (0.17, 0.06, 0))
        S.caja(0.17, 0.12, 0.022, S.libro[1], (0.25, -0.13, z + 0.011), (0, 0, 0.2), 0.003)
        S.girar(i0, x, y, rz)
        if lampara:
            c, s = math.cos(rz), math.sin(rz)
            S.foco((x + 0.17 * c - 0.06 * s, y + 0.17 * s + 0.06 * c, z + 0.32), 4, 0.06)

    def banca(self, x, y, rz=0, w=1.2):
        S, i0 = self, len(self.muebles)
        S.cojin(w, 0.4, 0.13, S.sillon_t, (0, 0, 0.42), e1=0.3, e2=0.14, arr=0.004)
        S.caja(w - 0.06, 0.34, 0.03, S.pata, (0, 0, 0.345), bis=0.004)
        for sx in (-1, 1):
            for sy in (-1, 1):
                S.tubo((sx * (w / 2 - 0.1), sy * 0.13, 0.34), (sx * (w / 2 - 0.07), sy * 0.15, 0), 0.013, 0.01, S.pata)
        S.girar(i0, x, y, rz)

    # -------- cuarto y luz
    def plano(self, v, color, rug=0.9):
        """Muro o piso: no sale en la foto, solo recibe sombras y reflejos."""
        me = bpy.data.meshes.new("cuarto")
        me.from_pydata(v, [], [(0, 1, 2, 3)])
        me.materials.append(mat("cuarto", color, rug))
        o = bpy.data.objects.new("cuarto", me)
        self.col.objects.link(o)
        self.cuarto.append(o)

    def muro(self, a, b, color, alto=2.9, rug=0.9):
        self.plano([(*a, 0), (*b, 0), (*b, alto), (*a, alto)], color, rug)

    def ambiente(self, fuerza, color=(1, 0.93, 0.85)):
        w = bpy.data.worlds.new("w")
        self.escena.world = w
        if not w.node_tree:
            w.use_nodes = True
        b = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
        b.inputs[0].default_value, b.inputs[1].default_value = (*color, 1), fuerza

    def luz(self, x, y, z, diametro, watts):
        L = bpy.data.lights.new("techo", "AREA")
        L.shape, L.size, L.energy, L.color = "DISK", diametro, watts, (1, 0.92, 0.82)
        o = bpy.data.objects.new("techo", L)
        o.location = (x, y, z)
        self.col.objects.link(o)

    # -------- foto final
    def camara(self, c):
        W, H = c["ancho"], c["alto"]
        L = max(W, H)
        R, _ = cv2.Rodrigues(np.array(c["r"]))
        cam = bpy.data.cameras.new("c")
        o = bpy.data.objects.new("c", cam)
        self.col.objects.link(o)
        o.matrix_world = Matrix.Translation(-R.T @ np.array(c["t"])) @ Matrix((R.T @ np.diag([1, -1, -1])).tolist()).to_4x4()
        cam.sensor_fit = "VERTICAL" if H >= W else "HORIZONTAL"
        cam.sensor_width = cam.sensor_height = 36
        cam.lens, cam.clip_start = c["f"] / L * 36, 0.05
        cam.shift_x, cam.shift_y = (W / 2 - c["cx"]) / L, (c["cy"] - H / 2) / L
        r = self.escena.render
        self.escena.camera = o
        r.resolution_x, r.resolution_y = W, H

    def calcular(self, escala, muestras, sin=None):
        """Regresa con muebles, sin muebles y la silueta. `sin` es igual para los
        dos estilos: se calcula una vez."""
        s, r = self.escena, self.escena.render
        r.engine, r.film_transparent, r.resolution_percentage = "CYCLES", True, round(100 * escala)
        s.cycles.device, s.cycles.max_bounces = "CPU", 6
        s.cycles.use_adaptive_sampling, s.cycles.adaptive_threshold = True, 0.03
        s.view_settings.view_transform = "Raw"
        r.image_settings.file_format, r.image_settings.color_depth = "OPEN_EXR", "32"

        def hacer(m, denoise=True):
            s.cycles.samples, s.cycles.use_denoising = m, denoise
            r.filepath = str(TRABAJO / "tmp.exr")
            bpy.ops.render.render(write_still=True)
            c = OpenEXR.File(r.filepath).channels()
            v = c.get("RGBA") or c.get("ViewLayer.Combined.RGBA") or next(iter(c.values()))
            return v.pixels.astype(np.float32).copy()

        con = hacer(muestras)
        for q in self.cuarto:
            q.is_holdout = True
        mascara = hacer(16, False)[..., 3:4]
        for q in self.cuarto:
            q.is_holdout = False
        if sin is None:
            for q in self.muebles + self.focos:
                q.hide_render = True
            sin = hacer(max(16, muestras // 2))
        return con, sin, np.clip(mascara, 0, 1)


def componer(foto, con, sin, mascara, muestras_px, reflejo=0.8):
    """Los muebles sobre la foto. Lo que cambia en piso y muros entre `con` y
    `sin` muebles (sombras y reflejos) se le aplica a la foto original."""
    H, W = foto.shape[:2]
    lin = lambda x: np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
    gam = lambda x: np.where(x <= 0.0031308, x * 12.92, 1.055 * np.clip(x, 0, None) ** (1 / 2.4) - 0.055)
    F = lin(foto[..., ::-1].astype(np.float32) / 255)
    grande = lambda a: cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC).reshape(H, W, -1)
    A, B, m = grande(con), grande(sin), np.clip(grande(mascara), 0, 1)
    # Brillo y tono de la luz: igualar los pedazos lisos de muro y piso.
    ks = [F[y0:y1, x0:x1].mean((0, 1)) / B[y0:y1, x0:x1, :3].mean((0, 1)) for x0, y0, x1, y1 in muestras_px]
    k = np.mean(ks, 0)
    k = 0.6 * k + 0.4 * k.mean()
    print("luz:", np.round(ks, 2).tolist())
    hay = (B[..., 3:4] > 0.99) & (A[..., 3:4] > 0.99)
    a, b = A[..., :3] * k, B[..., :3] * k
    q = np.where(hay, a / np.maximum(b, 1e-3), 1)
    fondo = np.where(q < 1, F * np.clip(q, 0.12, 1), F + np.where(hay, a - b, 0) * reflejo)
    o = np.clip(gam(fondo * (1 - m) + a * m), 0, 1)
    o = o + np.random.RandomState(1).normal(0, 0.006, (H, W, 1)) * m  # el mismo grano de la foto
    return (np.clip(o, 0, 1)[..., ::-1] * 255 + 0.5).astype(np.uint8)


if __name__ == "__main__":
    nombre, estilo = sys.argv[1:3]
    escala, muestras = float(sys.argv[3]) if len(sys.argv) > 3 else 0.3, int(sys.argv[4]) if len(sys.argv) > 4 else 16
    datos = json.loads((AQUI / "escenas" / f"{nombre}.json").read_text())
    spec = importlib.util.spec_from_file_location("escena", AQUI / "escenas" / f"{nombre}.py")
    esc = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(esc)
    foto = cv2.imread(str(TRABAJO / f"{nombre}.png"))
    sin = None
    for est in ("minimalista", "contemporaneo") if estilo == "los-dos" else (estilo,):
        e = Estudio(est)
        esc.armar(e)
        e.camara(datos["camara"])
        con, sin, mascara = e.calcular(escala, muestras, sin)
        cv2.imwrite(str(TRABAJO / f"{nombre}-{est}.png"), componer(foto, con, sin, mascara, esc.MUESTRAS, getattr(esc, "REFLEJO", 0.8)))
        print("listo:", f"{nombre}-{est}", flush=True)
