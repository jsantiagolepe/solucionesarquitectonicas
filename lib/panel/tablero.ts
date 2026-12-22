/* Cálculos del tablero de tareas (sin React, para probarlos). */

import type { TareaEstado, TareaTablero } from "@/lib/panel/tipos";

const ZONA = "America/Mexico_City"; // Colima
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

/** Hoy en Colima: "2026-12-22" (el servidor vive en otra zona horaria). */
export const hoyColima = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

const aDias = (fecha: string) => Math.round(Date.parse(`${fecha}T00:00:00Z`) / 864e5);

/** "Hoy, 10:30", "Mañana", "vie 26 dic"… y si ya se pasó. */
export function vence(t: Pick<TareaTablero, "fecha" | "hora" | "estado">, hoy: string): { texto: string; tono: "bad" | "warn" | "off" } | null {
  if (!t.fecha) return null;
  const dif = aDias(t.fecha) - aDias(hoy);
  const d = new Date(`${t.fecha}T00:00:00Z`);
  const dia = `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}${t.fecha.slice(0, 4) === hoy.slice(0, 4) ? "" : ` ${t.fecha.slice(0, 4)}`}`;
  const hora = t.hora ? `, ${t.hora}` : "";
  if (t.estado === "hecha") return { texto: dia, tono: "off" };
  if (dif < 0) return { texto: `Venció ${dif === -1 ? "ayer" : dia}`, tono: "bad" };
  if (dif === 0) return { texto: `Hoy${hora}`, tono: "warn" };
  if (dif === 1) return { texto: `Mañana${hora}`, tono: "warn" };
  return { texto: `${dia}${hora}`, tono: "off" };
}

/** Las de una columna: primero lo que urge; sin fecha al final. Las hechas, la más reciente arriba. */
export function columna(tareas: TareaTablero[], estado: TareaEstado): TareaTablero[] {
  const lista = tareas.filter((t) => t.estado === estado);
  if (estado === "hecha") return lista.sort((a, b) => (b.hechaEn ?? "").localeCompare(a.hechaEn ?? ""));
  const clave = (t: TareaTablero) => `${t.fecha || "9999"} ${t.hora || "99:99"} ${t.createdAt ?? ""}`;
  return lista.sort((a, b) => clave(a).localeCompare(clave(b)));
}

export const SIGUIENTE: Record<TareaEstado, { a: TareaEstado; label: string }> = {
  pendiente: { a: "proceso", label: "Empezar" },
  proceso: { a: "hecha", label: "Terminar" },
  hecha: { a: "proceso", label: "Regresar" },
};

const masDias = (fecha: string, n: number) => new Date((aDias(fecha) + n) * 864e5).toISOString().slice(0, 10);

/** Enlace para agregarla a mano al Google Calendar de quien lo abre (no necesita permisos). */
export function enlaceCalendario(t: Pick<TareaTablero, "titulo" | "nota" | "fecha" | "hora">): string | null {
  if (!t.fecha) return null;
  const junto = (s: string) => s.replace(/[-:]/g, "");
  let fechas = `${junto(t.fecha)}/${junto(masDias(t.fecha, 1))}`;
  if (t.hora) {
    const h = Number(t.hora.slice(0, 2)) + 1;
    const fin = h < 24 ? `${t.fecha}T${String(h).padStart(2, "0")}` : `${masDias(t.fecha, 1)}T00`;
    fechas = `${junto(t.fecha)}T${junto(t.hora)}00/${junto(fin)}${t.hora.slice(3)}00`;
  }
  const q = new URLSearchParams({ action: "TEMPLATE", text: t.titulo, dates: fechas, ctz: ZONA });
  if (t.nota) q.set("details", t.nota);
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** Aviso al regresar de Google (?cal=…). Códigos fijos: nunca se muestra texto que venga en la dirección. */
export const AVISO_CALENDARIO: Record<string, { ok: boolean; text: string }> = {
  ok: { ok: true, text: "Tu Google Calendar quedó conectado. Tus tareas con fecha ya se están agregando." },
  cancelado: { ok: false, text: "No se conectó el calendario: cancelaste en Google." },
  cuenta: { ok: false, text: "Elige la misma cuenta de Google con la que entras al panel." },
  casilla: { ok: false, text: "Faltó marcar la casilla del calendario en la pantalla de Google. Inténtalo otra vez." },
  api: { ok: false, text: "Google dio el permiso, pero no se pudo crear el calendario. Revisa que Google Calendar API esté activada en Google Cloud." },
  error: { ok: false, text: "No se pudo conectar el calendario. Inténtalo otra vez." },
};
