/* En el navegador: mide el archivo, le saca su miniatura y lo sube DIRECTO a
   Google Drive con la dirección de un solo uso que da el backend. Así un video
   pesado no pasa por la página ni por el servidor. */

import { confirmarMultimedia, crearMultimedia } from "@/app/(portal)/admin/actions";
import { prepararFoto } from "./foto";
import type { TipoMultimedia } from "./multimedia";

export interface Medido { archivo: File; tipo: TipoMultimedia; ancho: number; alto: number; segundos: number; mini?: string; url: string }
export interface DatosSubida { titulo: string; texto: string; hashtags: string; fecha: string; listo: boolean; clave?: string }

const LADO_MINI = 480; // alto de la miniatura
const MAX_MINI = 40_000; // letras en base64 que acepta el backend

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

function miniatura(fuente: CanvasImageSource, ancho: number, alto: number): string | undefined {
  if (!ancho || !alto) return;
  const e = Math.min(1, LADO_MINI / Math.max(ancho, alto));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(ancho * e));
  c.height = Math.max(1, Math.round(alto * e));
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(fuente, 0, 0, c.width, c.height);
  for (const q of [0.78, 0.68, 0.55, 0.4]) {
    const b64 = c.toDataURL("image/jpeg", q).split(",")[1];
    if (b64.length <= MAX_MINI) return b64;
  }
}

async function medirVideo(url: string) {
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  const evento = (nombre: string, ms: number) =>
    new Promise<boolean>((listo) => {
      const fin = (ok: boolean) => () => listo(ok);
      v.addEventListener(nombre, fin(true), { once: true });
      v.addEventListener("error", fin(false), { once: true });
      setTimeout(fin(false), ms);
    });
  const datos = evento("loadeddata", 15_000);
  v.src = url;
  v.load();
  if (!(await datos)) return null;
  // Al segundo y medio: el primer cuadro suele estar vacío o a medio animar.
  const salto = evento("seeked", 8000);
  v.currentTime = Math.min(1.5, (v.duration || 0) / 3);
  await salto;
  return { ancho: v.videoWidth, alto: v.videoHeight, segundos: Number.isFinite(v.duration) ? Math.round(v.duration * 10) / 10 : 0, mini: miniatura(v, v.videoWidth, v.videoHeight) };
}

/** Lee el archivo elegido. Fotos que no son JPG ni PNG (las del iPhone) se convierten. */
export async function medir(original: File): Promise<Medido> {
  const esVideo = original.type.startsWith("video/") || /\.(mp4|mov|m4v)$/i.test(original.name);
  if (esVideo) {
    const tipo = /\.mov$/i.test(original.name) || original.type === "video/quicktime" ? "video/quicktime" : "video/mp4";
    const archivo = original.type === tipo ? original : new File([original], original.name, { type: tipo });
    const url = URL.createObjectURL(archivo);
    // Si este navegador no puede reproducirlo, se sube igual, sin miniatura.
    return { archivo, tipo: "reel", url, ...((await medirVideo(url)) ?? { ancho: 0, alto: 0, segundos: 0 }) };
  }
  if (!original.type.startsWith("image/") && !/\.(heic|heif)$/i.test(original.name)) throw new Error("Elige un video (MP4 o MOV) o una imagen (JPG o PNG).");
  const archivo = ["image/jpeg", "image/png"].includes(original.type) ? original : await prepararFoto(original, { siempre: true });
  const b = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  try {
    return { archivo, tipo: "imagen", url: URL.createObjectURL(archivo), ancho: b.width, alto: b.height, segundos: 0, mini: miniatura(b, b.width, b.height) };
  } finally {
    b.close();
  }
}

const mandar = (a: string, archivo: File, avance: (parte: number) => void) =>
  new Promise<boolean>((listo) => {
    const x = new XMLHttpRequest();
    x.open("PUT", a);
    x.setRequestHeader("content-type", archivo.type);
    x.upload.onprogress = (e) => e.lengthComputable && avance(e.loaded / e.total);
    x.onload = () => listo(x.status < 300);
    x.onerror = x.onabort = () => listo(false);
    x.send(archivo);
  });

/** Sube y espera a que el backend compruebe que llegó completo a Drive. */
export async function subirMultimedia(m: Medido, d: DatosSubida, avance: (parte: number) => void = () => {}): Promise<string> {
  const { listo, ...datos } = d;
  const r = await crearMultimedia({ ...datos, tipo: m.tipo, mime: m.archivo.type, bytes: m.archivo.size, origen: location.origin });
  if (!r.ok || !r.id || !r.subida) throw new Error(r.message);
  const llego = await mandar(r.subida, m.archivo, avance);
  // Aunque el navegador no haya podido leer la respuesta de Google, el archivo pudo
  // haber llegado: quien lo confirma es el backend, preguntándole a Drive.
  for (let i = 0; ; i++) {
    const c = await confirmarMultimedia(r.id, { ancho: m.ancho, alto: m.alto, segundos: m.segundos, mini: m.mini, listo });
    if (c.ok) return c.message;
    if (i >= (llego ? 3 : 1)) throw new Error(llego ? c.message : "Se cortó la subida. Revisa tu internet y súbelo otra vez.");
    await esperar(1500);
  }
}
