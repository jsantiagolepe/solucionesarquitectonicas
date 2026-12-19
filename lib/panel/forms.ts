/* Lógica pura de los formularios del panel (se prueba en forms.test.ts).
   El backend valida de todos modos; esto da mensajes claros antes de enviar
   y convierte los textos del formulario a lo que espera la API. */

import type { Casa, Modelo, Obra, ObraEtapa, Proyecto, SaleStatus } from "./tipos";

/** "Casa Marco Verde" → "casa-marco-verde" (sin acentos, para la URL). */
export function slugify(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ñ/g, "n")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export const SLUG_OK = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Siguiente código libre: AP-V-01, AP-V-02… (toma el mayor número usado). */
export function siguienteCodigo(codigos: string[], prefijo = "AP-V-"): string {
  const max = codigos.reduce((m, c) => {
    const n = c?.startsWith(prefijo) ? Number.parseInt(c.slice(prefijo.length), 10) : NaN;
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${prefijo}${String(max + 1).padStart(2, "0")}`;
}

/** "4,850,000" / "$ 4 850 000" → 4850000. Vacío o inválido → undefined. */
export function numero(valor: string | number | undefined | null): number | undefined {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : undefined;
  if (!valor) return undefined;
  const limpio = String(valor).replace(/[$\s,]/g, "");
  if (!limpio) return undefined;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : undefined;
}

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const lista = (v: unknown) => (Array.isArray(v) ? v.map(texto).filter(Boolean) : []);

export interface Validacion<T> {
  datos?: T;
  errores: string[];
}

/* ---------------- Casas en venta ---------------- */

export interface CasaForm {
  title: string;
  slug: string;
  code: string;
  saleStatus: SaleStatus;
  zone: string;
  colony: string;
  levels: string;
  delivery: string;
  price: string;
  oldPrice: string;
  m2build: string;
  m2terrain: string;
  lotSize: string;
  rooms: string;
  toilets: string;
  parking: string;
  resume: string;
  details: string[];
  photos: string[];
  top: boolean;
  status: boolean;
  order: string;
}

export const casaVacia = (codigo: string, orden: number): CasaForm => ({
  title: "", slug: "", code: codigo, saleStatus: "disponible", zone: "", colony: "", levels: "1", delivery: "",
  price: "", oldPrice: "", m2build: "", m2terrain: "", lotSize: "", rooms: "", toilets: "", parking: "",
  resume: "", details: [], photos: [], top: false, status: true, order: String(orden),
});

export const casaAForm = (c: Casa): CasaForm => ({
  title: c.title ?? "", slug: c.slug ?? "", code: c.code ?? "", saleStatus: c.saleStatus ?? "disponible",
  zone: c.zone ?? "", colony: c.colony ?? "", levels: String(c.levels ?? 1), delivery: c.delivery ?? "",
  price: c.price ? String(c.price) : "", oldPrice: c.oldPrice ? String(c.oldPrice) : "",
  m2build: c.m2build ? String(c.m2build) : "", m2terrain: c.m2terrain ? String(c.m2terrain) : "",
  lotSize: c.lotSize ?? "", rooms: c.rooms != null ? String(c.rooms) : "", toilets: c.toilets != null ? String(c.toilets) : "",
  parking: c.parking != null ? String(c.parking) : "", resume: c.resume ?? "", details: c.details ?? [], photos: c.photos ?? [],
  top: !!c.top, status: c.status !== false, order: String(c.order ?? 0),
});

/** Formulario → cuerpo de POST/PATCH /solucionesarquitectonicas. */
export function validarCasa(f: CasaForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const title = texto(f.title);
  const slug = texto(f.slug) || slugify(title);
  const code = texto(f.code).toUpperCase();
  const price = numero(f.price);
  const rooms = numero(f.rooms);
  const toilets = numero(f.toilets);
  if (!title) errores.push("Escribe el nombre de la casa.");
  if (!SLUG_OK.test(slug)) errores.push("La dirección (slug) solo puede tener minúsculas, números y guiones.");
  if (!code) errores.push("Falta el código.");
  if (price === undefined || price < 0 || !Number.isInteger(price)) errores.push("Escribe el precio en pesos, sin centavos.");
  if (rooms === undefined || rooms < 0 || !Number.isInteger(rooms)) errores.push("Escribe cuántas recámaras tiene.");
  if (toilets === undefined || toilets < 0) errores.push("Escribe cuántos baños tiene (puede ser 2.5).");
  const old = numero(f.oldPrice);
  if (old !== undefined && price !== undefined && old > 0 && old <= price) errores.push("El precio anterior debe ser mayor que el actual.");
  if (lista(f.photos).length === 0) errores.push("Agrega al menos una foto.");
  if (errores.length) return { errores };
  const entero = (v: string, def?: number) => {
    const n = numero(v);
    return n === undefined ? def : Math.round(n);
  };
  return {
    errores,
    datos: {
      title, slug, code,
      saleStatus: f.saleStatus,
      zone: texto(f.zone),
      colony: texto(f.colony),
      levels: Math.max(1, entero(f.levels, 1) ?? 1),
      delivery: f.saleStatus === "preventa" ? texto(f.delivery) : "",
      price,
      oldPrice: f.saleStatus === "preventa" ? old ?? 0 : 0,
      m2build: numero(f.m2build) ?? 0,
      m2terrain: numero(f.m2terrain) ?? 0,
      lotSize: texto(f.lotSize),
      rooms,
      toilets,
      parking: entero(f.parking, 0),
      resume: texto(f.resume),
      details: lista(f.details),
      photos: lista(f.photos),
      top: !!f.top,
      status: !!f.status,
      order: entero(f.order, 0),
    },
  };
}

/* ---------------- Obras ---------------- */

export interface ObraForm {
  title: string; slug: string; client: string; contract: string; stage: ObraEtapa; progress: string;
  budget: string; spent: string; resident: string; delivery: string; location: string; notes: string;
  photos: string[]; order: string;
}

export const obraVacia = (orden: number): ObraForm => ({
  title: "", slug: "", client: "", contract: "", stage: "Proyecto", progress: "0", budget: "", spent: "",
  resident: "", delivery: "", location: "", notes: "", photos: [], order: String(orden),
});

export const obraAForm = (o: Obra): ObraForm => ({
  title: o.title ?? "", slug: o.slug ?? "", client: o.client ?? "", contract: o.contract ?? "", stage: o.stage ?? "Proyecto",
  progress: String(o.progress ?? 0), budget: o.budget ? String(o.budget) : "", spent: o.spent ? String(o.spent) : "",
  resident: o.resident ?? "", delivery: o.delivery ?? "", location: o.location ?? "", notes: o.notes ?? "",
  photos: o.photos ?? [], order: String(o.order ?? 0),
});

export function validarObra(f: ObraForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const title = texto(f.title);
  const slug = texto(f.slug) || slugify(title);
  const progress = numero(f.progress) ?? 0;
  const budget = numero(f.budget) ?? 0;
  const spent = numero(f.spent) ?? 0;
  if (!title) errores.push("Escribe el nombre de la obra.");
  if (!SLUG_OK.test(slug)) errores.push("La clave (slug) solo puede tener minúsculas, números y guiones.");
  if (progress < 0 || progress > 100) errores.push("El avance va de 0 a 100 %.");
  if (budget < 0 || spent < 0) errores.push("Los montos no pueden ser negativos.");
  if (errores.length) return { errores };
  return {
    errores,
    datos: {
      title, slug, client: texto(f.client), contract: texto(f.contract).toUpperCase(), stage: f.stage,
      progress: Math.round(progress), budget, spent, resident: texto(f.resident), delivery: texto(f.delivery),
      location: texto(f.location), notes: texto(f.notes), photos: lista(f.photos), order: Math.round(numero(f.order) ?? 0),
    },
  };
}

/* ---------------- Modelos ---------------- */

export interface ModeloForm {
  title: string; slug: string; m2build: string; lotSize: string; levels: string; rooms: string; toilets: string;
  price: string; cost: string; description: string; photos: string[]; status: boolean; order: string;
}

export const modeloVacio = (orden: number): ModeloForm => ({
  title: "", slug: "", m2build: "", lotSize: "", levels: "1", rooms: "", toilets: "", price: "", cost: "",
  description: "", photos: [], status: true, order: String(orden),
});

export const modeloAForm = (m: Modelo): ModeloForm => ({
  title: m.title ?? "", slug: m.slug ?? "", m2build: m.m2build ? String(m.m2build) : "", lotSize: m.lotSize ?? "",
  levels: String(m.levels ?? 1), rooms: m.rooms != null ? String(m.rooms) : "", toilets: m.toilets != null ? String(m.toilets) : "",
  price: m.price ? String(m.price) : "", cost: m.cost ? String(m.cost) : "", description: m.description ?? "",
  photos: m.photos ?? [], status: m.status !== false, order: String(m.order ?? 0),
});

export function validarModelo(f: ModeloForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const title = texto(f.title);
  const slug = texto(f.slug) || slugify(title);
  const price = numero(f.price) ?? 0;
  const cost = numero(f.cost) ?? 0;
  if (!title) errores.push("Escribe el nombre del modelo.");
  if (!SLUG_OK.test(slug)) errores.push("La clave (slug) solo puede tener minúsculas, números y guiones.");
  if (price < 0 || cost < 0) errores.push("Los montos no pueden ser negativos.");
  if (errores.length) return { errores };
  return {
    errores,
    datos: {
      title, slug, m2build: numero(f.m2build) ?? 0, lotSize: texto(f.lotSize), levels: Math.round(numero(f.levels) ?? 1),
      rooms: Math.round(numero(f.rooms) ?? 0), toilets: numero(f.toilets) ?? 0, price, cost,
      description: texto(f.description), photos: lista(f.photos), status: !!f.status, order: Math.round(numero(f.order) ?? 0),
    },
  };
}

/* ---------------- Portafolio (proyectos de la página) ---------------- */

export interface ProyectoForm {
  title: string; slug: string; category: Proyecto["category"]; tag: string; description: string;
  tall: boolean; hero: boolean; status: boolean; photos: string[]; order: string;
}

export const proyectoVacio = (orden: number): ProyectoForm => ({
  title: "", slug: "", category: "render", tag: "", description: "", tall: false, hero: false, status: true, photos: [], order: String(orden),
});

export const proyectoAForm = (p: Proyecto): ProyectoForm => ({
  title: p.title ?? "", slug: p.slug ?? "", category: p.category ?? "render", tag: p.tag ?? "", description: p.description ?? "",
  tall: !!p.tall, hero: !!p.hero, status: p.status !== false, photos: p.photos ?? [], order: String(p.order ?? 0),
});

export function validarProyecto(f: ProyectoForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const title = texto(f.title);
  const slug = texto(f.slug) || slugify(title);
  if (!title) errores.push("Escribe el nombre del proyecto.");
  if (!SLUG_OK.test(slug)) errores.push("La clave (slug) solo puede tener minúsculas, números y guiones.");
  if (lista(f.photos).length === 0) errores.push("Agrega al menos una foto.");
  if (errores.length) return { errores };
  return {
    errores,
    datos: {
      title, slug, category: f.category, tag: texto(f.tag), description: texto(f.description),
      tall: !!f.tall, hero: !!f.hero, status: !!f.status, photos: lista(f.photos), order: Math.round(numero(f.order) ?? 0),
    },
  };
}

/** Mueve un elemento de una lista (para ordenar fotos). */
export function mover<T>(arr: T[], de: number, a: number): T[] {
  if (de === a || de < 0 || a < 0 || de >= arr.length || a >= arr.length) return arr;
  const copia = [...arr];
  const [x] = copia.splice(de, 1);
  copia.splice(a, 0, x);
  return copia;
}
