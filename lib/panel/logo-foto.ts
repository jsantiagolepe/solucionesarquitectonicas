/* En el navegador: pone el logo sobre la foto justo donde se ve en la vista
   previa, y prepara las imágenes de los logos (PNG, para no perder la
   transparencia). */

import { dentro, medidaLogo, type Punto } from "./logos";
import { PhotoError } from "./foto";
import { FOTO_WEB } from "./peso";

const LOGO_BYTES = 3.5 * 1024 * 1024; // Vercel no acepta más de 4.5 MB
const LOGO_LADO = 2400;
const CALIDADES = [0.85, 0.8, 0.74, 0.66, 0.58];

export async function cargarImagen(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  // Sin esto el navegador no deja leer el resultado cuando el logo está en Cloudinary.
  if (/^https?:/.test(url)) img.crossOrigin = "anonymous";
  img.src = url;
  try {
    await img.decode();
  } catch {
    throw new PhotoError("No se pudo leer la imagen.");
  }
  return img;
}

const aBlob = (c: HTMLCanvasElement, tipo: string, q?: number) => new Promise<Blob | null>((r) => c.toBlob(r, tipo, q));
const sinExtension = (n: string) => n.replace(/\.[^./\\]+$/, "") || "foto";

function lienzo(ancho: number, alto: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(ancho));
  canvas.height = Math.max(1, Math.round(alto));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PhotoError("No se pudo preparar la imagen.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

/** Reduce el logo a la mitad las veces que haga falta: de un solo salto las letras delgadas se rompen. */
function reducir(img: HTMLImageElement, ancho: number, alto: number): CanvasImageSource {
  let w = img.naturalWidth || Math.ceil(ancho), h = img.naturalHeight || Math.ceil(alto);
  let src: CanvasImageSource = img;
  while (w / 2 >= ancho && h / 2 >= alto) {
    w = Math.round(w / 2);
    h = Math.round(h / 2);
    const paso = lienzo(w, h);
    paso.ctx.drawImage(src, 0, 0, w, h);
    src = paso.canvas;
  }
  return src;
}

export async function ponerLogo(file: File, logoUrl: string, punto: Punto, ancho: number): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const [foto, logo] = await Promise.all([cargarImagen(url), cargarImagen(logoUrl)]);
    const escala = Math.min(1, FOTO_WEB.lado / Math.max(foto.naturalWidth, foto.naturalHeight));
    const { canvas, ctx } = lienzo(foto.naturalWidth * escala, foto.naturalHeight * escala);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(foto, 0, 0, canvas.width, canvas.height);

    const m = medidaLogo(ancho, canvas.width / canvas.height, razon(logo));
    const p = dentro(punto, m);
    const w = m.w * canvas.width, h = m.h * canvas.height;
    ctx.drawImage(reducir(logo, w, h), p.x * canvas.width - w / 2, p.y * canvas.height - h / 2, w, h);

    for (const q of CALIDADES) {
      const blob = await aBlob(canvas, "image/jpeg", q);
      if (blob && blob.size <= FOTO_WEB.bytes) return new File([blob], `${sinExtension(file.name)}.jpg`, { type: "image/jpeg" });
    }
    throw new PhotoError("La foto pesa demasiado y no se pudo aligerar.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Ancho / alto de una imagen (un SVG sin medidas puede decir 0: se toma cuadrado). */
export const razon = (img: HTMLImageElement) => (img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1);

/** El logo que se sube en Configuración → PNG con su transparencia, de hasta 2400 px. */
export async function prepararLogo(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = await cargarImagen(url);
    const svg = file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
    const w0 = img.naturalWidth || 1000, h0 = img.naturalHeight || 1000;
    // Un SVG se puede agrandar sin perder calidad; una foto no.
    let escala = LOGO_LADO / Math.max(w0, h0);
    if (!svg) escala = Math.min(1, escala);
    for (let i = 0; i < 4; i++, escala /= 1.5) {
      const { canvas, ctx } = lienzo(w0 * escala, h0 * escala);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await aBlob(canvas, "image/png");
      if (blob && blob.size <= LOGO_BYTES) return new File([blob], `${sinExtension(file.name)}.png`, { type: "image/png" });
    }
    throw new PhotoError("El logo pesa demasiado.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
