/* Lo que la ficha de una casa trae para "Nueva casa" (ya sin nada interno: lo
   quita el backend) y cómo se reparte en el formulario. Lógica pura. */

import { limpiarNumero, unirLote } from "./alta-casa";
import type { CasaForm } from "./forms";

/** Características que el formulario ofrece como botones. */
export const SUGERIDAS = ["Doble altura", "Jardín", "Cochera techada", "Cocina integral", "Cuarto de servicio", "Roof garden", "Acepta Infonavit", "Acepta Fovissste", "Crédito bancario"];

const CAMPOS = ["levels", "price", "m2build", "m2terrain", "lotSize", "rooms", "toilets", "parking", "resume"] as const;
type Campo = (typeof CAMPOS)[number];
/** Lo que se puede marcar en rojo. */
export type CampoFicha = Campo | "colony";

export interface Ficha {
  city: string;
  colony: string;
  caracteristicas: string[];
  /** Cada campo como se escribe en el formulario; vacío = la ficha no lo dice. */
  campos: Record<Campo, string>;
}

const MAX_RESUMEN = 3000;
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const cifra = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? String(v) : "");
const lista = (v: unknown, max: number) => (Array.isArray(v) ? v.map((x) => texto(x, max)).filter(Boolean).slice(0, 30) : []);

/** Los detalles sueltos → un párrafo (la página y la app lo muestran corrido). */
function parrafo(frases: string[]): string {
  let out = "";
  for (const f of frases) {
    const frase = /[.!?]$/.test(f) ? f : `${f}.`;
    if (out.length + frase.length + 1 > MAX_RESUMEN) break;
    out += (out && " ") + frase;
  }
  return out;
}

/** Respuesta del backend → lo que cabe en el formulario. */
export function leerFicha(raw: unknown): Ficha {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const metros = (v: unknown) => limpiarNumero(cifra(v), "decimal");
  const frente = metros(r.lotFront), fondo = metros(r.lotDepth);
  return {
    city: texto(r.city, 100),
    colony: texto(r.colony, 100),
    // Una característica que ya es botón se escribe igual que el botón.
    caracteristicas: [...new Set(lista(r.features, 60).map((c) => SUGERIDAS.find((s) => norm(s) === norm(c)) ?? c))],
    campos: {
      levels: limpiarNumero(cifra(r.levels), "entero"),
      price: limpiarNumero(cifra(r.price), "pesos"),
      m2build: metros(r.m2build),
      m2terrain: metros(r.m2terrain),
      lotSize: frente && fondo ? unirLote(frente, fondo) : "",
      rooms: limpiarNumero(cifra(r.rooms), "entero"),
      toilets: metros(r.toilets),
      parking: limpiarNumero(cifra(r.parking), "entero"),
      resume: parrafo(lista(r.extras, 300)),
    },
  };
}

// "Residencial Albaterra", "Fracc. Albaterra" y "Albaterra" son el mismo.
const sinPrefijo = (s: string) => norm(s).replace(/^((fraccionamiento|fracc|residencial|colonia|col|condominio|coto|privada|priv|barrio)\.? )+/, "");

interface Lugar { city: string; colony: string }

/** El fraccionamiento ya guardado que nombra la ficha; null si no hay uno claro. */
export function buscarFraccionamiento(f: Pick<Ficha, "city" | "colony">, colonias: Lugar[]): Lugar | null {
  if (!f.colony) return null;
  const enCiudad = colonias.filter((c) => !f.city || norm(c.city) === norm(f.city));
  const igual = enCiudad.filter((c) => norm(c.colony) === norm(f.colony));
  const parecidos = igual.length ? igual : enCiudad.filter((c) => sinPrefijo(c.colony) === sinPrefijo(f.colony));
  return parecidos.length === 1 ? { city: parecidos[0].city, colony: parecidos[0].colony } : null;
}

export interface Marcas {
  campos: ReadonlySet<CampoFicha>;
  caracteristicas: ReadonlySet<string>;
}
export const SIN_MARCAS: Marcas = { campos: new Set(), caracteristicas: new Set() };

/** Reparte la ficha. Lo escrito a mano se respeta; lo que llenó una ficha
    anterior se cambia por lo de esta (o se vacía si no lo trae). */
export function aplicarFicha(form: CasaForm, ficha: Ficha, { aMano, antes, colonias }: { aMano: ReadonlySet<string>; antes: Marcas; colonias: Lugar[] }) {
  const f: CasaForm = { ...form };
  const campos = new Set<CampoFicha>();
  for (const k of CAMPOS) {
    if (aMano.has(k)) continue;
    const v = ficha.campos[k];
    if (v) { f[k] = v; campos.add(k); }
    else if (antes.campos.has(k)) f[k] = k === "levels" ? "1" : "";
  }
  /** El fraccionamiento de la ficha que falta dar de alta. */
  let nuevo: Lugar | null = null;
  if (!aMano.has("colony")) {
    const lugar = buscarFraccionamiento(ficha, colonias);
    if (lugar) { Object.assign(f, lugar); campos.add("colony"); }
    else if (antes.campos.has("colony")) Object.assign(f, { city: "", colony: "" });
    if (!lugar && ficha.colony) nuevo = { city: ficha.city || "Colima", colony: ficha.colony.replace(/^(fraccionamiento|fracc\.?|colonia|col\.)\s+/i, "").trim() };
  }
  const propias = form.details.filter((d) => !antes.caracteristicas.has(d));
  const nuevas = ficha.caracteristicas.filter((c) => !propias.some((p) => norm(p) === norm(c)));
  f.details = [...propias, ...nuevas];
  return { form: f, marcas: { campos, caracteristicas: new Set(nuevas) } as Marcas, nuevo };
}
