/* En el navegador: deja la foto lista para subir (igual que el panel de Inmo
   Js). Vercel rechaza cuerpos de más de 4.5 MB, así que una foto pesada o en
   un formato que no se lee (HEIC) se vuelve a dibujar como JPEG con el lado
   largo a 2400 px como máximo, bajando la calidad hasta que quepa. */

const TARGET_BYTES = 3.5 * 1024 * 1024;
const MAX_SIDE = 2400;
const QUALITIES = [0.9, 0.82, 0.74, 0.66, 0.58];
const READABLE = ["image/jpeg", "image/png", "image/webp"];

export class PhotoError extends Error {}

async function decode(file: File) {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bitmap as CanvasImageSource, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return { source: image as CanvasImageSource, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) };
    } catch {
      URL.revokeObjectURL(url);
      throw new PhotoError("No se pudo leer la foto.");
    }
  }
}

/** Opciones: las fotos de obra (bitácora) se redibujan SIEMPRE (2000 px,
    ~1.5 MB): suben rápido con datos del celular y salen sin EXIF (sin la
    ubicación del teléfono); la hora de toma se lee antes, en lib/obra. */
export interface OpcionesFoto { maxSide?: number; targetBytes?: number; siempre?: boolean }

export async function prepararFoto(file: File, op: OpcionesFoto = {}): Promise<File> {
  const target = op.targetBytes ?? TARGET_BYTES;
  const maxSide = op.maxSide ?? MAX_SIDE;
  if (!op.siempre && file.size <= target && READABLE.includes(file.type)) return file;
  const photo = await decode(file);
  try {
    const scale = Math.min(1, maxSide / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new PhotoError("No se pudo preparar la foto.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo.source, 0, 0, canvas.width, canvas.height);
    for (const q of QUALITIES) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", q));
      if (blob && blob.size <= target) return new File([blob], `${file.name.replace(/\.[^./\\]+$/, "")}.jpg`, { type: "image/jpeg" });
    }
    throw new PhotoError("La foto pesa demasiado y no se pudo aligerar.");
  } finally {
    photo.close();
  }
}

/** Prepara y sube una foto; regresa la URL de Cloudinary. */
export async function subirFoto(file: File, carpeta: "casas" | "obras" | "modelos" | "proyectos" | "logos"): Promise<string> {
  const lista = await prepararFoto(file);
  const form = new FormData();
  form.append("folder", carpeta);
  form.append("image", lista);
  const res = await fetch("/api/panel/foto", { method: "POST", body: form });
  const body = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
  if (!res.ok || !body.url) throw new PhotoError(body.message || "No se pudo subir la foto.");
  return body.url;
}
