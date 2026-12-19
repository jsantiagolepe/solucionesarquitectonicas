/* Cálculos del portal del cliente (sin React, para poder probarlos). */

import { PLANTILLA_ETAPAS } from "@/lib/panel/portal-forms";
import type { Etapa, Pago } from "@/lib/panel/tipos";
import type { MiObra } from "./session";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const DIA = 864e5;

/** "2026-02-05" → Date local (sin desfase por zona horaria). */
export function fecha(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
export const fechaCorta = (iso: string) => { const d = fecha(iso); return d ? `${String(d.getDate()).padStart(2, "0")} ${MESES[d.getMonth()]} ${d.getFullYear()}` : iso || "—"; };
export const mesAnio = (iso: string) => { const d = fecha(iso); return d ? `${MESES_LARGOS[d.getMonth()]} ${d.getFullYear()}` : ""; };
export const money = (n: number) => "$" + Math.round(n || 0).toLocaleString("es-MX");
export const iniciales = (nombre: string) => nombre.replace(/^Familia\s+/i, "F ").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

/** "Residencia Blanca" → ["Residencia", "Blanca."] (la última palabra va en itálica). */
export function partirTitulo(t: string): [string, string] {
  const p = t.trim().split(/\s+/);
  if (p.length < 2) return ["", `${t.trim()}.`];
  return [p.slice(0, -1).join(" "), `${p[p.length - 1]}.`];
}

/** Semana actual y total de semanas de obra. */
export function semanas(inicio: string, fin: string, hoy = new Date()): { actual: number; total: number | null } | null {
  const a = fecha(inicio);
  if (!a) return null;
  const b = fecha(fin);
  const total = b && b > a ? Math.ceil((b.getTime() - a.getTime()) / (7 * DIA)) : null;
  let actual = Math.max(0, Math.floor((hoy.getTime() - a.getTime()) / (7 * DIA)) + 1);
  if (total) actual = Math.min(actual, total);
  return { actual, total };
}
export const diasRestantes = (fin: string, hoy = new Date()) => { const b = fecha(fin); return b ? Math.max(0, Math.ceil((b.getTime() - hoy.getTime()) / DIA)) : null; };

// Etapa general del panel → posición en la plantilla de etapas.
const POS: Record<string, number> = { Proyecto: 1, "Obra negra": 4, "Obra gris": 5, Acabados: 6, Entregada: 9 };

/** Las etapas que capturó el estudio; si no hay, la plantilla según la etapa general (sin actividades). */
export function etapasDe(obra: NonNullable<MiObra["obra"]>): Etapa[] {
  if (obra.etapas?.length) return obra.etapas;
  const actual = POS[obra.stage] ?? 0;
  return PLANTILLA_ETAPAS.map((e, i) => ({ name: e.name, dates: "", status: i < actual ? "done" : i === actual ? "now" : "todo", description: e.description, photo: "", tasks: [] }));
}

/** Resumen de pagos: pagado, próximo pago y lo que falta. */
export function resumenPagos(total: number, pagadoCampo: number, pagos: Pago[]) {
  const pagado = pagos.length ? pagos.filter((p) => p.status === "pagado").reduce((s, p) => s + p.amount, 0) : pagadoCampo;
  const proximo = pagos.find((p) => p.status === "proximo") ?? null;
  const base = Math.max(total, pagado);
  const enProximo = proximo ? Math.min(proximo.amount, Math.max(0, base - pagado)) : 0;
  const porPagar = Math.max(0, base - pagado - enProximo);
  const pct = base ? Math.round((pagado / base) * 100) : 0;
  return { pagado, proximo, enProximo, porPagar, pct, total: base };
}
