/* Datos del sitio desde el backend (backColimaApp · /api/solucionesarquitectonicas).

   - Se leen en el servidor (ISR): cada página se regenera como máximo cada
     REVALIDATE segundos, así que un cambio en el CRM aparece en la web en ~5 min
     sin volver a publicar.
   - Casas en venta: solo las del panel (ver getCasas).
   - Proyectos: si el backend falla o no tiene datos, se usan los locales de
     /data (los mismos que se cargaron con el seed), para que la web nunca se
     quede vacía. Cuando el CRM ya sea la fuente real, pon SOLUCIONES_FALLBACK=off
     en Vercel: entonces un error deja la última versión buena en vez de la local. */

import { AMUEBLADO } from "@/data/amueblado";
import type { Casa } from "@/data/casas";
import { amuebladoListo, type FotoAmueblada } from "@/lib/amueblado";
import { HERO, PROYECTOS, type Proyecto } from "@/data/proyectos";

export const API_URL = (
  process.env.SOLUCIONES_API_URL || "https://api.solucionesenarquitectura.com/api/solucionesarquitectonicas"
).replace(/\/+$/, "");
export const REVALIDATE = 300;
export const CACHE_TAG = "soluciones";
const TIMEOUT_MS = 6000;

const fallbackActivo = () => process.env.SOLUCIONES_FALLBACK !== "off";

/* ---------- Lo que entrega el backend ---------- */

export type SaleStatus = "disponible" | "preventa" | "apartada" | "vendida";

export interface ApiPropiedad {
  _id?: string;
  code: string;
  slug: string;
  title: string;
  saleStatus?: SaleStatus;
  zone?: string;
  colony?: string;
  levels?: number;
  delivery?: string;
  price: number;
  oldPrice?: number;
  m2build?: number;
  lotSize?: string;
  rooms?: number;
  toilets?: number;
  parking?: number;
  top?: boolean;
  resume?: string;
  details?: string[];
  photos?: string[];
  amueblado?: Partial<FotoAmueblada>[];
}

export interface ApiProyecto {
  _id?: string;
  slug: string;
  title: string;
  category?: "render" | "obra" | "interior";
  tag?: string;
  tall?: boolean;
  hero?: boolean;
  photos?: string[];
}

export type HeroSlide = { img: string; name: string };

/* ---------- Conversión al formato de la web ---------- */

const ESTADOS: Record<SaleStatus, Casa["st"]> = {
  disponible: "disp",
  preventa: "pre",
  apartada: "res",
  vendida: "sold",
};

// Solo fotos que la web sabe mostrar: https (Cloudinary) o locales (/img/…).
const fotoValida = (src: unknown): src is string =>
  typeof src === "string" && (/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src) || /^\/img\/[\w.-]+$/.test(src));

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const numero = (v: unknown, def = 0) => (typeof v === "number" && Number.isFinite(v) ? v : def);

/** Casa del backend → Casa de la web. `null` si le falta lo indispensable. */
export function aCasa(p: ApiPropiedad): Casa | null {
  const images = (p.photos ?? []).filter(fotoValida);
  const slug = texto(p.slug);
  const title = texto(p.title);
  if (!slug || !title || images.length === 0) return null;
  const st = ESTADOS[p.saleStatus as SaleStatus] ?? "disp";
  const old = numero(p.oldPrice);
  const entrega = texto(p.delivery);
  const delPanel = amuebladoListo(p.amueblado, images, fotoValida);
  const amueblado = [...delPanel, ...amuebladoListo(AMUEBLADO, images, fotoValida).filter((f) => !delPanel.some((x) => x.photo === f.photo))];
  return {
    slug,
    code: texto(p.code),
    title,
    st,
    zona: texto(p.zone) || texto(p.colony) || "Colima",
    niveles: numero(p.levels, 1),
    ...(entrega ? { entrega } : {}),
    price: numero(p.price),
    ...(old > 0 ? { old } : {}),
    m2: numero(p.m2build),
    lote: texto(p.lotSize),
    rec: numero(p.rooms),
    ban: numero(p.toilets),
    est: numero(p.parking),
    images,
    desc: texto(p.resume),
    ams: (p.details ?? []).map(texto).filter(Boolean),
    ...(p.top ? { feature: true } : {}),
    ...(amueblado.length ? { amueblado } : {}),
  };
}

/** Proyecto del backend → Proyecto de la web. */
export function aProyecto(p: ApiProyecto): Proyecto | null {
  const images = (p.photos ?? []).filter(fotoValida);
  const slug = texto(p.slug);
  const title = texto(p.title);
  if (!slug || !title || images.length === 0) return null;
  const cat = p.category === "obra" || p.category === "interior" ? p.category : "render";
  return { slug, title, cat, tag: texto(p.tag), ...(p.tall ? { tall: true } : {}), images };
}

/** Slides de la portada: los proyectos marcados `hero`, en su orden. */
export function aHero(lista: ApiProyecto[]): HeroSlide[] {
  return lista
    .filter((p) => p.hero)
    .map(aProyecto)
    .filter((p): p is Proyecto => p !== null)
    .map((p) => ({ img: p.images[0], name: p.title }));
}

/* ---------- Lectura ---------- */

async function pedir<T>(ruta: string): Promise<T> {
  const res = await fetch(`${API_URL}${ruta}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE, tags: [CACHE_TAG] },
  });
  if (!res.ok) throw new Error(`Backend ${res.status} en ${ruta}`);
  return (await res.json()) as T;
}

/** Lista del backend ya convertida; local si falla o viene vacía (con fallback activo). */
async function conRespaldo<A, W>(ruta: string, convertir: (a: A[]) => W[], local: W[]): Promise<W[]> {
  try {
    const datos = await pedir<A[]>(ruta);
    if (!Array.isArray(datos)) throw new Error(`Respuesta inesperada en ${ruta}`);
    const lista = convertir(datos);
    if (lista.length === 0 && fallbackActivo()) return local;
    return lista;
  } catch (error) {
    if (!fallbackActivo()) throw error;
    console.warn(`[api] ${(error as Error).message}; usando datos locales`);
    return local;
  }
}

const soloValidos = <A, W>(fn: (a: A) => W | null) => (lista: A[]) => lista.map(fn).filter((x): x is W => x !== null);

/** Casas en venta: SOLO las del panel, nunca casas de ejemplo. Si el servidor
    falla, el error deja publicada la última versión buena (ISR); al compilar no
    hay versión anterior, así que sale la lista vacía y se corrige en 5 min. */
export async function getCasas(): Promise<Casa[]> {
  try {
    const datos = await pedir<ApiPropiedad[]>("");
    if (!Array.isArray(datos)) throw new Error("Respuesta inesperada en las casas");
    return soloValidos(aCasa)(datos);
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn(`[api] ${(error as Error).message}; se compila sin casas`);
    return [];
  }
}

export async function getCasa(slug: string): Promise<Casa | undefined> {
  return (await getCasas()).find((c) => c.slug === slug);
}

// Proyectos y slides salen de la misma petición (Next la hace una sola vez).
export const getProyectos = () => conRespaldo<ApiProyecto, Proyecto>("/proyectos", soloValidos(aProyecto), PROYECTOS);
export const getHero = () => conRespaldo<ApiProyecto, HeroSlide>("/proyectos", aHero, HERO);
