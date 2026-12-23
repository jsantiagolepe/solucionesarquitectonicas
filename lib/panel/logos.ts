/* Los dos logos con los que se marcan las fotos de las casas en venta (como
   Configuración > Logo en el panel de Inmo Js). Lógica pura: qué logos hay,
   cuál va por defecto y dónde caen sobre la foto. */

export type LogoSlot = 1 | 2;
export const LOGO_SLOTS: readonly LogoSlot[] = [1, 2];
export const MAX_NOMBRE_LOGO = 40;

export interface Logo {
  slot: LogoSlot;
  label: string;
  url: string;
  propio: boolean; // false = el que ya trae la página (public/brand)
}

export interface LogosConfig {
  logos: Logo[];
  porDefecto: LogoSlot;
  conectado: boolean; // false = el backend no respondió: se usan los de fábrica
}

/** Los logos de fábrica: el de la portada, trazado en vectores (2400 px). */
export const LOGOS_FABRICA: Record<LogoSlot, { label: string; url: string }> = {
  1: { label: "Logo normal", url: "/brand/logo-normal.png" },
  2: { label: "Logo con fondo transparente", url: "/brand/logo-transparente.png" },
};

/** Lo que entrega GET /logos (o null si no respondió) → lo que usa el panel. */
export function leerLogos(api: unknown): LogosConfig {
  const r = (typeof api === "object" && api !== null ? api : {}) as { porDefecto?: unknown; logos?: unknown };
  const guardados = Array.isArray(r.logos) ? (r.logos as { slot?: unknown; label?: unknown; url?: unknown }[]) : null;
  return {
    conectado: guardados !== null,
    porDefecto: r.porDefecto === 2 ? 2 : 1,
    logos: LOGO_SLOTS.map((slot) => {
      const g = guardados?.find((x) => x?.slot === slot);
      const url = typeof g?.url === "string" ? g.url.trim() : "";
      const label = typeof g?.label === "string" ? g.label.trim() : "";
      return { slot, label: label || LOGOS_FABRICA[slot].label, url: url || LOGOS_FABRICA[slot].url, propio: !!url };
    }),
  };
}

/* ---------- Dónde cae el logo ---------- */

// Centro del logo como fracción de la foto (0 a 1); el ancho, como fracción del ancho.
export interface Punto { x: number; y: number }

export const POSICIONES = [
  ["abajoDerecha", "Abajo a la derecha"],
  ["abajoIzquierda", "Abajo a la izquierda"],
  ["centro", "Centro"],
  ["arriba", "Arriba"],
  ["azar", "Al azar en cada foto"],
] as const;
export type Posicion = (typeof POSICIONES)[number][0];

export const ANCHO_LOGO = 0.28;
export const ANCHO_MIN = 0.1;
export const ANCHO_MAX = 0.6;
const MARGEN = 0.025; // del lado menor de la foto

const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export const limitarAncho = (n: number) => limitar(n, ANCHO_MIN, ANCHO_MAX);

/** Cuánto mide el logo sobre la foto (fracciones): el ancho pedido, sin salirse de alto. */
export function medidaLogo(ancho: number, razonFoto: number, razonLogo: number) {
  // razón = ancho / alto
  const w = limitarAncho(ancho);
  const h = (w * razonFoto) / razonLogo;
  const k = h > 0.9 ? 0.9 / h : 1;
  return { w: w * k, h: h * k };
}

/** Que el logo quede completo dentro de la foto. */
export function dentro(p: Punto, m: { w: number; h: number }): Punto {
  return { x: limitar(p.x, m.w / 2, 1 - m.w / 2), y: limitar(p.y, m.h / 2, 1 - m.h / 2) };
}

const hash = (t: string) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Centro del logo para una posición. "Al azar" depende de la foto: siempre cae igual en la misma. */
export function puntoDe(posicion: Posicion, semilla: string, m: { w: number; h: number }, razonFoto: number): Punto {
  const fijas = POSICIONES.map(([id]) => id).filter((id) => id !== "azar");
  const pos = posicion === "azar" ? fijas[hash(semilla) % fijas.length] : posicion;
  const mx = MARGEN * Math.min(1, 1 / razonFoto);
  const my = MARGEN * Math.min(1, razonFoto);
  const izq = m.w / 2 + mx, der = 1 - izq, arr = m.h / 2 + my, aba = 1 - arr;
  const p: Punto =
    pos === "abajoDerecha" ? { x: der, y: aba }
    : pos === "abajoIzquierda" ? { x: izq, y: aba }
    : pos === "arriba" ? { x: 0.5, y: arr }
    : { x: 0.5, y: 0.5 };
  return dentro(p, m);
}
