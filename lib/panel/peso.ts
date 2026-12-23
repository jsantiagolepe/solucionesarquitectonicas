/* Cuánto debe pesar una foto para la página (lógica pura). */

/** Lado largo y peso máximo de lo que se sube. */
export const FOTO_WEB = { lado: 2560, bytes: 1.5 * 1024 * 1024 };

/** Ya cabe en los dos límites: se sube tal cual, sin volver a comprimirla. */
export const yaEsLigera = (bytes: number, ancho: number, alto: number, maxBytes: number = FOTO_WEB.bytes, maxLado: number = FOTO_WEB.lado) =>
  bytes <= maxBytes && Math.max(ancho, alto) <= maxLado;

/** 19293798 → "18.4 MB"; menos de 0.1 MB, en KB. */
export function enMB(bytes: number): string {
  const mb = bytes / 1024 / 1024;
  return mb < 0.1 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${mb.toFixed(1)} MB`;
}

export function ahorro({ fotos, antes, ahora }: { fotos: number; antes: number; ahora: number }): string {
  const n = fotos === 1 ? "1 foto subida" : `${fotos} fotos subidas`;
  return ahora < antes ? `${n}: de ${enMB(antes)} a ${enMB(ahora)}. Falta guardar la casa.` : `${n} (${enMB(ahora)}). Falta guardar la casa.`;
}
