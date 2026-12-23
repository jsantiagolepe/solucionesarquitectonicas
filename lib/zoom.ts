/* Zoom de la foto a pantalla completa (lógica pura). x, y = cuánto se movió la
   foto desde el centro, en px; k = aumento (1 = completa). */
export interface Vista { k: number; x: number; y: number }
export interface Medidas { foto: { w: number; h: number }; caja: { w: number; h: number } }

export const INICIO: Vista = { k: 1, x: 0, y: 0 };
export const ZOOM_MAX = 5;
export const ZOOM_CLIC = 2.5;

/** La foto no se puede arrastrar más allá de su orilla. */
export function acotar(v: Vista, { foto, caja }: Medidas): Vista {
  const k = Math.min(ZOOM_MAX, Math.max(1, v.k));
  const tope = (f: number, c: number) => Math.max(0, (f * k - c) / 2);
  const tx = tope(foto.w, caja.w), ty = tope(foto.h, caja.h);
  // "|| 0" evita -0
  return { k, x: Math.min(tx, Math.max(-tx, v.x)) || 0, y: Math.min(ty, Math.max(-ty, v.y)) || 0 };
}

/** Cambia el aumento dejando quieto el punto p (medido desde el centro). */
export function acercar(v: Vista, k: number, p: { x: number; y: number }, m: Medidas): Vista {
  const n = Math.min(ZOOM_MAX, Math.max(1, k));
  const r = n / v.k;
  return acotar({ k: n, x: p.x - (p.x - v.x) * r, y: p.y - (p.y - v.y) * r }, m);
}
