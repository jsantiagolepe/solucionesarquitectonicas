/* Subida de fotos de avance (portal de oficiales y panel). En el navegador:
   1) se lee cuándo se tomó cada foto (EXIF o la fecha del archivo),
   2) se aligera la foto (2000 px, ~1.5 MB) para subirla rápido con datos,
   3) se sube una por una a la ruta de Next, que la reenvía al backend; el
      backend le pone la hora de subida (la del servidor, no la del teléfono). */

import { prepararFoto } from "@/lib/panel/foto";
import type { OrigenToma, Resultado } from "@/lib/panel/tipos";
import { leerFechaExif } from "./exif";

const DESDE = new Date(2000, 0, 1).getTime();
const TOLERANCIA_FUTURO = 10 * 60 * 1000;
export const LIMITE_FOTOS = 30;

const fechaValida = (f: Date, ahora: number) => !Number.isNaN(f.getTime()) && f.getTime() >= DESDE && f.getTime() <= ahora + TOLERANCIA_FUTURO;

/** Cuándo se tomó: EXIF si lo trae; si no, la fecha del archivo (al tomarla con la cámara es el momento de la foto). */
export async function tomaDe(file: File, ahora = Date.now()): Promise<{ tomadaEn: Date | null; origen: OrigenToma }> {
  try {
    const f = leerFechaExif(await file.slice(0, 256 * 1024).arrayBuffer());
    if (f && fechaValida(f, ahora)) return { tomadaEn: f, origen: "exif" };
  } catch {
    // archivo ilegible: se intenta con la fecha del archivo
  }
  if (file.lastModified) {
    const f = new Date(file.lastModified);
    if (fechaValida(f, ahora)) return { tomadaEn: f, origen: "archivo" };
  }
  return { tomadaEn: null, origen: "desconocido" };
}

/** "hace 3 h", "hace 2 días": para avisar que una foto no se tomó al momento. */
export function antiguedad(tomada: Date | null, ahora = Date.now()): string | null {
  if (!tomada) return null;
  const min = Math.round((ahora - tomada.getTime()) / 60000);
  if (min < 60) return null; // tomada al momento
  if (min < 24 * 60) return `hace ${Math.round(min / 60)} h`;
  const d = Math.round(min / (24 * 60));
  return `hace ${d} ${d === 1 ? "día" : "días"}`;
}

export interface FotoPorSubir {
  file: File;
  tomadaEn: Date | null;
  origen: OrigenToma;
}

export interface Progreso {
  hechas: number;
  total: number;
  errores: string[];
}

/** Abre el avance y sube sus fotos una por una. Una foto que falla se reintenta una vez. */
export async function subirAvance(op: {
  obraId: string;
  comentario: string;
  partida?: string;
  fotos: FotoPorSubir[];
  crearAvance: (obraId: string, comentario: string, partida: string) => Promise<Resultado>;
  rutaFoto: string;
  onProgreso?: (p: Progreso) => void;
  enviar?: typeof fetch;
}): Promise<{ ok: boolean; avanceId?: string; subidas: number; errores: string[] }> {
  const enviar = op.enviar ?? fetch;
  const abierto = await op.crearAvance(op.obraId, op.comentario, op.partida || "General");
  if (!abierto.ok || !abierto.id) return { ok: false, subidas: 0, errores: [abierto.message || "No se pudo abrir el avance."] };
  const errores: string[] = [];
  let subidas = 0;
  for (const [i, f] of op.fotos.entries()) {
    op.onProgreso?.({ hechas: i, total: op.fotos.length, errores });
    let ultimo = "";
    for (let intento = 0; intento < 2; intento++) {
      try {
        const lista = await prepararFoto(f.file, { maxSide: 2000, targetBytes: 1.5 * 1024 * 1024, siempre: true });
        const form = new FormData();
        form.append("avanceId", abierto.id);
        form.append("image", lista);
        if (f.tomadaEn) form.append("tomadaEn", f.tomadaEn.toISOString());
        form.append("origen", f.origen);
        const res = await enviar(op.rutaFoto, { method: "POST", body: form });
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        if (res.ok) { ultimo = ""; subidas++; break; }
        ultimo = body.message || `Error ${res.status}`;
        if (res.status < 500 && res.status !== 429) break; // no tiene caso reintentar
      } catch (e) {
        ultimo = (e as Error).message || "Sin conexión";
      }
    }
    if (ultimo) errores.push(`Foto ${i + 1}: ${ultimo}`);
  }
  op.onProgreso?.({ hechas: op.fotos.length, total: op.fotos.length, errores });
  return { ok: errores.length === 0, avanceId: abierto.id, subidas, errores };
}
