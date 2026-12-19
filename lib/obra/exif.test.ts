import { describe, expect, it } from "vitest";
import { fechaExif, leerFechaExif } from "./exif";

/** JPEG mínimo con un bloque EXIF (IFD0 → puntero a Exif IFD con DateTimeOriginal y su zona). */
function jpegConExif({ original, zona, little = true, dt }: { original?: string; zona?: string; little?: boolean; dt?: string }): ArrayBuffer {
  const tiff: number[] = [];
  const w16 = (v: number) => (little ? tiff.push(v & 255, v >> 8) : tiff.push(v >> 8, v & 255));
  const w32 = (v: number) => (little ? tiff.push(v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24) : tiff.push(v >>> 24, (v >> 16) & 255, (v >> 8) & 255, v & 255));
  const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0)).concat(0);
  // Cabecera TIFF
  tiff.push(...(little ? [0x49, 0x49] : [0x4d, 0x4d]));
  w16(42);
  w32(8); // IFD0 en 8
  const ifd0Entradas = dt ? 2 : 1;
  const ifd0Fin = 8 + 2 + ifd0Entradas * 12 + 4;
  const dtDatos = dt ? ascii(dt) : [];
  const exifIfd = ifd0Fin + dtDatos.length;
  // IFD0
  w16(ifd0Entradas);
  if (dt) { w16(0x0132); w16(2); w32(dtDatos.length); w32(ifd0Fin); }
  w16(0x8769); w16(4); w32(1); w32(exifIfd);
  w32(0);
  tiff.push(...dtDatos);
  // Exif IFD
  const entradas = (original ? 1 : 0) + (zona ? 1 : 0);
  const datosInicio = exifIfd + 2 + entradas * 12 + 4;
  const o = original ? ascii(original) : [];
  const z = zona ? ascii(zona) : [];
  w16(entradas);
  if (original) { w16(0x9003); w16(2); w32(o.length); w32(datosInicio); }
  if (zona) { w16(0x9011); w16(2); w32(z.length); w32(datosInicio + o.length); }
  w32(0);
  tiff.push(...o, ...z);
  const app1 = [...ascii("Exif"), 0, ...tiff];
  const largo = app1.length + 2;
  const bytes = [0xff, 0xd8, 0xff, 0xe1, largo >> 8, largo & 255, ...app1, 0xff, 0xda, 0, 2, 0xff, 0xd9];
  return new Uint8Array(bytes).buffer;
}

describe("fecha de toma (EXIF)", () => {
  it("lee DateTimeOriginal con su zona", () => {
    expect(leerFechaExif(jpegConExif({ original: "2026:12:18 10:42:05", zona: "-06:00" }))?.toISOString()).toBe("2026-12-18T16:42:05.000Z");
  });

  it("sin zona usa la hora local; también en big endian", () => {
    expect(leerFechaExif(jpegConExif({ original: "2026:12:18 10:42:05", little: false }))?.getTime()).toBe(new Date(2026, 11, 18, 10, 42, 5).getTime());
  });

  it("si no hay DateTimeOriginal usa DateTime de IFD0", () => {
    expect(leerFechaExif(jpegConExif({ dt: "2026:11:13 09:00:00" }))?.getTime()).toBe(new Date(2026, 10, 13, 9).getTime());
  });

  it("no es JPEG o no trae EXIF → null", () => {
    expect(leerFechaExif(new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer)).toBeNull();
    expect(leerFechaExif(new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0, 2]).buffer)).toBeNull();
    expect(leerFechaExif(new ArrayBuffer(0))).toBeNull();
  });

  it("fechas imposibles → null", () => {
    expect(fechaExif("0000:00:00 00:00:00")).toBeNull();
    expect(fechaExif("2026:13:01 10:00:00")).toBeNull();
    expect(fechaExif("ayer")).toBeNull();
  });
});
