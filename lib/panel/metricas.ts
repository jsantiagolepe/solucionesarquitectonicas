/* Cálculos del tablero con los datos reales (se prueban en metricas.test.ts). */

import type { Casa, Modelo, Obra } from "./tipos";

export const enVenta = (casas: Casa[]) => casas.filter((c) => c.saleStatus === "disponible" || c.saleStatus === "preventa");
export const obrasActivas = (obras: Obra[]) => obras.filter((o) => o.stage !== "Entregada");

export const suma = <T>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + (Number.isFinite(f(x)) ? f(x) : 0), 0);
export const promedio = <T>(xs: T[], f: (x: T) => number) => (xs.length ? suma(xs, f) / xs.length : 0);

export const margen = (precio: number, costo: number) => (precio > 0 ? (precio - costo) / precio : 0);

/** Ejercido por encima del avance (más de 5 puntos): la obra va gastando de más. */
export const sobreEjercida = (o: Obra) => o.budget > 0 && o.spent / o.budget > o.progress / 100 + 0.05;

export interface Alerta {
  tono: "bad" | "warn" | "ok";
  texto: string;
  href: string;
}

/** Avisos calculados con los datos reales (nada inventado). */
export function alertas(obras: Obra[], casas: Casa[], modelos: Modelo[]): Alerta[] {
  const out: Alerta[] = [];
  for (const o of obrasActivas(obras).filter(sobreEjercida)) {
    out.push({
      tono: "bad",
      texto: `${o.title} lleva ${Math.round((o.spent / o.budget) * 100)}% del presupuesto ejercido con ${o.progress}% de avance.`,
      href: "/admin/obras",
    });
  }
  for (const o of obrasActivas(obras).filter((o) => o.progress >= 85)) {
    out.push({ tono: "ok", texto: `${o.title} está al ${o.progress}%: prepara la entrega${o.delivery ? ` (${o.delivery})` : ""}.`, href: "/admin/obras" });
  }
  for (const c of casas.filter((c) => c.saleStatus === "apartada")) {
    out.push({ tono: "warn", texto: `${c.title} (${c.code}) está apartada: da seguimiento al cierre.`, href: "/admin/casas" });
  }
  for (const c of casas.filter((c) => c.status !== false && (c.photos?.length ?? 0) < 3)) {
    out.push({ tono: "warn", texto: `${c.title} tiene ${c.photos?.length ?? 0} foto(s): con más fotos se vende mejor.`, href: `/admin/casas/${c._id}` });
  }
  for (const m of modelos.filter((m) => m.price > 0 && margen(m.price, m.cost) < 0.2)) {
    out.push({ tono: "warn", texto: `${m.title} deja ${Math.round(margen(m.price, m.cost) * 100)}% de margen (meta: 25%).`, href: "/admin/modelos" });
  }
  return out;
}

export const money = (n: number) => "$" + Math.round(n || 0).toLocaleString("es-MX");
export const corto = (n: number) =>
  Math.abs(n) >= 1e6 ? `$${(Math.round(n / 1e5) / 10).toFixed(1)} M` : Math.abs(n) >= 1e3 ? `$${Math.round(n / 1e3)} k` : money(n);
export const iniciales = (s: string) =>
  s
    .split(/\s+/)
    .filter((w) => w.length > 2 || /^[A-ZÁÉÍÓÚÑ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
