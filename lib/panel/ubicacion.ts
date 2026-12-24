/* Ubicación de los fraccionamientos (como en el panel de Inmo Js): leer
   coordenadas o links de Google Maps y validar lo que se captura. */

import type { Colonia, PuntoGeo } from "./tipos";

export const RADIO = 300; // metros, cuando no se escribe otro
export const MAX_PUNTOS = 500;
/** Hasta aquí una foto cuenta como tomada en la obra (igual que en el backend). */
export const CERCA_M = 150;

/** "19.24, -103.72" o un link largo de Google Maps → [lat, lng]; null si no trae.
    En el link, !3d…!4d… es el lugar marcado; @lat,lng es solo el centro de la pantalla. */
export function leerCoordenadas(valor: string): [string, string] | null {
  const n = String.raw`(-?\d{1,3}\.\d+)`;
  let t = valor.trim();
  try { t = decodeURIComponent(t); } catch { /* un % suelto: se lee como está */ }
  const par = `${n},[\\s+]*${n}`;
  const m = /^https?:\/\//i.test(t)
    ? [...t.matchAll(new RegExp(`!3d${n}!4d${n}`, "g"))].pop() ??
      t.match(new RegExp(`[?&](?:q|query|ll|destination)=(?:loc:)?${par}`)) ??
      t.match(new RegExp(`/(?:search|place|dir)/${par}`)) ??
      t.match(new RegExp(`@${par}`))
    : t.match(new RegExp(`^\\(?${par}\\)?$`));
  if (!m || Math.abs(Number(m[1])) > 90 || Math.abs(Number(m[2])) > 180) return null;
  return [m[1], m[2]];
}

/** Los links de "Compartir" de la app de Maps no traen coordenadas: hay que seguirlos. */
export const esLinkCorto = (v: string) => /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\/[\w-]+(\?[\w=&.-]*)?$/i.test(v.trim());

export const linkMaps = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

/** 0 o vacío = sin ubicación. */
export const tieneUbicacion = (c: Pick<Colonia, "latitude" | "longitude">): c is { latitude: number; longitude: number } => !!c.latitude && !!c.longitude;

export interface UbicacionForm { latitude: string; longitude: string; radius: string; boundary: string; geoVerified: boolean }

export const ubicacionAForm = (c: Colonia): UbicacionForm => ({
  latitude: tieneUbicacion(c) ? String(c.latitude) : "",
  longitude: tieneUbicacion(c) ? String(c.longitude) : "",
  radius: c.radius ? String(c.radius) : "",
  boundary: (c.boundary ?? []).map((p) => `${p.lat}, ${p.lng}`).join("\n"),
  geoVerified: !!c.geoVerified,
});

export interface Ubicacion {
  latitude: number | null; longitude: number | null; radius: number | null; boundary: PuntoGeo[];
  geoSource: string; geoVerified: boolean;
}

// "19.28" → 19.28; vacío → null; texto → undefined.
function num(v: string): number | null | undefined {
  const t = v.trim();
  if (!t) return null;
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}
const en = (n: number | null | undefined, max: number): n is number => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= max;
const r6 = (n: number) => Math.round(n * 1e6) / 1e6;

export function validarUbicacion(f: UbicacionForm): { datos?: Ubicacion; errores: string[] } {
  const errores: string[] = [];
  let lat = num(f.latitude), lng = num(f.longitude);
  const radio = num(f.radius);
  if (lat === undefined || lng === undefined) errores.push("La latitud y la longitud deben ser números.");
  else if ((lat === null) !== (lng === null)) errores.push("Escribe la latitud y la longitud, o deja las dos vacías.");
  else if (lat !== null && (!en(lat, 90) || !en(lng, 180))) errores.push("La latitud va de -90 a 90 y la longitud de -180 a 180.");
  else if (lat === 0 && lng === 0) errores.push("Las coordenadas 0, 0 no son de un fraccionamiento.");
  if (radio === undefined || (radio !== null && (radio <= 0 || radio > 20000))) errores.push("El radio va de 1 a 20,000 metros.");

  const boundary: PuntoGeo[] = [];
  const lineas = f.boundary.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const [i, l] of lineas.entries()) {
    const p = l.split(/[\s,;]+/).filter(Boolean).map(Number);
    if (p.length !== 2 || !en(p[0], 90) || !en(p[1], 180)) {
      errores.push(`La línea ${i + 1} del contorno no es válida. Usa "latitud, longitud".`);
      break;
    }
    boundary.push({ lat: p[0], lng: p[1] });
  }
  if (lineas.length > 0 && lineas.length < 3) errores.push("El contorno necesita al menos 3 puntos, o déjalo vacío para usar un círculo.");
  if (lineas.length > MAX_PUNTOS) errores.push("El contorno tiene demasiados puntos.");
  if (errores.length) return { errores };

  // Un contorno sin centro: el centro es el medio de su rectángulo.
  if (boundary.length && lat === null) {
    const las = boundary.map((p) => p.lat), los = boundary.map((p) => p.lng);
    lat = r6((Math.min(...las) + Math.max(...las)) / 2);
    lng = r6((Math.min(...los) + Math.max(...los)) / 2);
  }
  const hay = lat !== null;
  return {
    errores,
    datos: {
      latitude: lat ?? null, longitude: lng ?? null, radius: hay ? radio ?? RADIO : null, boundary,
      geoSource: hay ? "manual" : "", geoVerified: hay && f.geoVerified,
    },
  };
}
