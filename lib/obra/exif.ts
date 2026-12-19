/* Fecha en que se TOMÓ una foto, leída del EXIF de un JPEG (DateTimeOriginal,
   con su zona horaria si el teléfono la guarda). Se lee en el navegador antes
   de aligerar la foto, porque al redibujarla en un canvas el EXIF se pierde.
   Sin dependencias: solo recorre los bloques del archivo. */

const TAG_EXIF_IFD = 0x8769;
const TAG_DATETIME = 0x0132; // IFD0: última modificación (respaldo)
const TAG_DATETIME_ORIGINAL = 0x9003;
const TAG_OFFSET_ORIGINAL = 0x9011;

type Lector = { u16: (o: number) => number; u32: (o: number) => number };

function texto(view: DataView, inicio: number, largo: number): string {
  let s = "";
  for (let i = 0; i < largo && inicio + i < view.byteLength; i++) {
    const c = view.getUint8(inicio + i);
    if (c === 0) break;
    s += String.fromCharCode(c);
  }
  return s.trim();
}

/** Lee un IFD y devuelve sus etiquetas ASCII/LONG que nos interesan. */
function leerIfd(view: DataView, tiff: number, ifd: number, r: Lector, quiero: number[]): Map<number, string | number> {
  const out = new Map<number, string | number>();
  if (tiff + ifd + 2 > view.byteLength) return out;
  const n = r.u16(tiff + ifd);
  for (let i = 0; i < n; i++) {
    const e = tiff + ifd + 2 + i * 12;
    if (e + 12 > view.byteLength) break;
    const tag = r.u16(e);
    if (!quiero.includes(tag)) continue;
    const tipo = r.u16(e + 2);
    const cuenta = r.u32(e + 4);
    if (tipo === 2) {
      // ASCII: si cabe en 4 bytes va en el mismo campo; si no, es un offset.
      const donde = cuenta <= 4 ? e + 8 : tiff + r.u32(e + 8);
      out.set(tag, texto(view, donde, cuenta));
    } else if (tipo === 4) {
      out.set(tag, r.u32(e + 8));
    }
  }
  return out;
}

/** "2026:12:18 10:42:05" (+ "-06:00" opcional) → Date. Sin zona: hora local del navegador. */
export function fechaExif(valor: string, zona?: string): Date | null {
  const m = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(valor);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m.map(Number);
  if (y < 1990 || mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 60) return null;
  if (zona && /^[+-]\d{2}:\d{2}$/.test(zona)) {
    const f = new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${zona}`);
    return Number.isNaN(f.getTime()) ? null : f;
  }
  return new Date(y, mo - 1, d, h, mi, s);
}

/** Fecha de toma del EXIF de un JPEG, o null si no la trae (PNG, captura de pantalla, foto sin EXIF…). */
export function leerFechaExif(buffer: ArrayBuffer): Date | null {
  try {
    const view = new DataView(buffer);
    if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return null;
    let o = 2;
    while (o + 4 <= view.byteLength) {
      if (view.getUint8(o) !== 0xff) return null;
      const marca = view.getUint8(o + 1);
      if (marca === 0xda || marca === 0xd9) return null; // empieza la imagen: ya no hay EXIF
      const largo = view.getUint16(o + 2);
      if (marca === 0xe1 && texto(view, o + 4, 4) === "Exif") {
        const tiff = o + 10;
        const little = view.getUint16(tiff) === 0x4949; // "II"
        const r: Lector = { u16: (x) => view.getUint16(x, little), u32: (x) => view.getUint32(x, little) };
        if (r.u16(tiff + 2) !== 42) return null;
        const ifd0 = leerIfd(view, tiff, r.u32(tiff + 4), r, [TAG_EXIF_IFD, TAG_DATETIME]);
        const exifPtr = ifd0.get(TAG_EXIF_IFD);
        if (typeof exifPtr === "number") {
          const exif = leerIfd(view, tiff, exifPtr, r, [TAG_DATETIME_ORIGINAL, TAG_OFFSET_ORIGINAL]);
          const original = exif.get(TAG_DATETIME_ORIGINAL);
          if (typeof original === "string") {
            const zona = exif.get(TAG_OFFSET_ORIGINAL);
            const f = fechaExif(original, typeof zona === "string" ? zona : undefined);
            if (f) return f;
          }
        }
        const dt = ifd0.get(TAG_DATETIME);
        return typeof dt === "string" ? fechaExif(dt) : null;
      }
      o += 2 + largo;
    }
    return null;
  } catch {
    return null;
  }
}
