/* Cálculos de la bitácora de fotos (sin React, para probarlos). */

import { PLANTILLA_PARTIDAS } from "@/lib/panel/portal-forms";
import type { Avance, FotoAvance } from "@/lib/panel/tipos";

export const PARTIDA_GENERAL = "General";

/** Partidas de una obra (las de siempre si todavía no tiene): igual que el backend. */
export const partidasDeObra = (obra: { partidas?: { name: string }[] } | null | undefined): string[] =>
  obra?.partidas?.length ? obra.partidas.map((p) => p.name) : PLANTILLA_PARTIDAS;

export const partidaDe = (a: Pick<Avance, "partida">) => a.partida || PARTIDA_GENERAL;

/** Fotos por partida (para "Así va tu casa"). */
export function fotosPorPartida(avances: Avance[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const a of avances) if (a.fotos.length) m.set(partidaDe(a), (m.get(partidaDe(a)) ?? 0) + a.fotos.length);
  return m;
}

const DIA = 864e5;
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** "18 dic, 10:42" en hora de Colima (el estudio y las obras están ahí). */
export function fechaHora(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const p = new Intl.DateTimeFormat("es-MX", { timeZone: "America/Mexico_City", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${v("day")} ${MESES[Number(v("month")) - 1]}, ${v("hour")}:${v("minute")}`;
}

/** "hace 5 min", "hace 3 h", "ayer", "hace 4 días", "nunca". */
export function relativo(iso: string | null | undefined, ahora = Date.now()): string {
  if (!iso) return "nunca";
  const ms = ahora - new Date(iso).getTime();
  if (Number.isNaN(ms)) return "—";
  const min = Math.max(0, Math.round(ms / 60000));
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(ms / DIA);
  if (d <= 1) return "ayer";
  if (d < 30) return `hace ${d} días`;
  const m = Math.round(d / 30);
  return `hace ${m} ${m === 1 ? "mes" : "meses"}`;
}

/** Cuánto pasó entre que se tomó y se subió la foto. `alerta` si no fue "al momento" (más de 24 h) o no se sabe. */
export function brecha(f: Pick<FotoAvance, "tomadaEn" | "subidaEn">): { texto: string; alerta: boolean } {
  if (!f.tomadaEn) return { texto: "Sin fecha de toma", alerta: true };
  const min = Math.round((new Date(f.subidaEn).getTime() - new Date(f.tomadaEn).getTime()) / 60000);
  if (Number.isNaN(min)) return { texto: "Sin fecha de toma", alerta: true };
  if (min < 1) return { texto: "Subida al momento", alerta: false };
  if (min < 60) return { texto: `Subida ${min} min después`, alerta: false };
  if (min < 24 * 60) return { texto: `Subida ${Math.round(min / 60)} h después`, alerta: false };
  const d = Math.round(min / (24 * 60));
  return { texto: `Tomada ${d} ${d === 1 ? "día" : "días"} antes de subirla`, alerta: true };
}

/** "85 m", "1.2 km". */
export const enMetros = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(m < 10_000 ? 1 : 0).replace(/\.0$/, "")} km`);

/** Dónde se tomó una foto de residente (igual que `domain/ubicacion.ts` en la app). */
export function dondeSeTomo(f: Pick<FotoAvance, "lugar" | "metros" | "enObra">): { texto: string; alerta: boolean } {
  if (!f.lugar) return { texto: "Sin ubicación", alerta: false };
  if (f.enObra) return { texto: "En la obra", alerta: false };
  // La obra no tiene su punto o el teléfono solo dio una zona: no hay con qué comparar.
  if (typeof f.metros !== "number") return { texto: (f.lugar.precision ?? 0) > 1000 ? "Ubicación aproximada" : "Con ubicación", alerta: false };
  return { texto: `A ${enMetros(f.metros)} de la obra`, alerta: true };
}

/** Semana de obra de una fecha (la 1 empieza el día de inicio). */
export function semanaDeObra(iso: string | null | undefined, inicio: string | null | undefined): number | null {
  if (!iso || !inicio || !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) return null;
  const [y, m, d] = inicio.split("-").map(Number);
  const a = new Date(y, m - 1, d).getTime();
  const t = new Date(iso).getTime();
  if (Number.isNaN(t) || t < a) return null;
  return Math.floor((t - a) / (7 * DIA)) + 1;
}

/** Fecha que manda en una foto: cuándo se tomó (o, si no se sabe, cuándo se subió). */
export const fechaFoto = (f: FotoAvance) => f.tomadaEn ?? f.subidaEn;

/** Fotos de los últimos 7 días (por fecha de subida). */
export function fotosRecientes(avances: Avance[], ahora = Date.now(), dias = 7): number {
  const desde = ahora - dias * DIA;
  return avances.reduce((n, a) => n + a.fotos.filter((f) => new Date(f.subidaEn).getTime() >= desde).length, 0);
}

/** Todas las fotos de la bitácora, de la más nueva a la más vieja, con su avance. */
export function fotosDe(avances: Avance[]): { foto: FotoAvance; avance: Avance }[] {
  return avances
    .flatMap((avance) => avance.fotos.map((foto) => ({ foto, avance })))
    .sort((x, y) => new Date(fechaFoto(y.foto)).getTime() - new Date(fechaFoto(x.foto)).getTime());
}

/** ¿Hay algo nuevo? (para avisar al cliente sin recargar la página). */
export const firmaBitacora = (avances: Avance[]) => avances.reduce((n, a) => n + a.fotos.length, 0) + avances.length * 1000;
