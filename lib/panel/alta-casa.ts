/* Alta de casas: nombre, código y dirección salen solos del fraccionamiento.
   Punto Rioja → "Punto Rioja" · PURI01 · /casas/puntorioja01
   Quien los asigna es el backend (`alta-casa.ts`, la misma regla): aquí es solo
   la vista previa del formulario. */

import { slugify } from "./forms";

const CHICAS = new Set(["de", "del", "la", "las", "el", "los", "y", "e", "en"]);

/** "Punto Rioja" → "PURI"; "Lomas de la Higuera" → "LOHI"; "Altozano" → "ALTO". */
export function prefijoCodigo(colonia: string): string {
  const palabras = slugify(colonia).split("-").filter(Boolean);
  const fuertes = palabras.filter((p) => !CHICAS.has(p));
  const p = fuertes.length ? fuertes : palabras;
  return (p.length > 1 ? p[0].slice(0, 2) + p[1].slice(0, 2) : (p[0] ?? "").slice(0, 4)).toUpperCase();
}

const mayor = (lista: (string | undefined)[], base: string) =>
  lista.reduce((m, v) => {
    const x = (v ?? "").toLowerCase();
    const resto = x.startsWith(base) ? x.slice(base.length) : "";
    return /^\d{1,6}$/.test(resto) ? Math.max(m, Number(resto)) : m;
  }, 0);

/** El código y la dirección llevan el mismo número: el siguiente libre para los dos. */
export function identidadCasa(colonia: string, casas: { code?: string; slug?: string }[]): { title: string; code: string; slug: string } | null {
  const title = colonia.trim().replace(/\s+/g, " ");
  const base = slugify(title).replace(/-/g, "");
  if (!base) return null;
  const prefijo = prefijoCodigo(title);
  const n = Math.max(mayor(casas.map((c) => c.slug), base), mayor(casas.map((c) => c.code), prefijo.toLowerCase())) + 1;
  const num = String(n).padStart(2, "0");
  return { title, code: `${prefijo}${num}`, slug: `${base}${num}` };
}

/** Cuerpo del alta: sin nombre, código ni dirección, para que los ponga el backend. */
export function altaDeCasa(datos: Record<string, unknown>): Record<string, unknown> {
  const { title: _t, code: _c, slug: _s, ...resto } = datos;
  return resto;
}

/* ---------- Campos que solo aceptan números ---------- */

export type ModoNumero = "pesos" | "entero" | "decimal";

/** Lo tecleado o pegado → solo lo que sirve, sin comas ("$4,850,000.00" → "4850000"). */
export function limpiarNumero(v: string, modo: ModoNumero): string {
  if (modo === "decimal") {
    // "1,250.5" trae comas de miles; en "3,5" la coma es el punto decimal.
    const t = v.replace(/,(?=\d{3}(\D|$))/g, "").replace(/,/g, ".").replace(/[^\d.]/g, "");
    const [entera, ...resto] = t.split(".");
    const e = entera.replace(/^0+(?=\d)/, "").slice(0, 6);
    return resto.length ? `${e || "0"}.${resto.join("").slice(0, 2)}` : e;
  }
  // Los centavos pegados (.00) no cuentan; un punto de miles (4.850.000) sí se quita.
  const d = v.replace(/\.\d{0,2}$/, "").replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return d.slice(0, modo === "pesos" ? 10 : 3);
}

/** "4850000" → "4,850,000" (solo pesos; lo demás va tal cual). */
export const mostrarNumero = (v: string, modo: ModoNumero) => (modo === "pesos" ? v.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : v);

/** "12 × 25" → ["12", "25"] (frente y fondo). */
export function partirLote(v: string): [string, string] {
  const [a = "", b = ""] = v.split(/[x×X*]/);
  return [limpiarNumero(a, "decimal"), limpiarNumero(b, "decimal")];
}
export const unirLote = (frente: string, fondo: string) => (frente || fondo ? `${frente} × ${fondo}`.trim() : "");
