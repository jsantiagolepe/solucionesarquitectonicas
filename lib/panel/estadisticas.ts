/* Panel > Estadísticas: lo que manda el backend (GET /estadisticas) y cómo se lee.
   Los números ya vienen contados; aquí solo se les pone nombre. */

import { SITE } from "@/data/site";
import { slugify } from "./forms";

export interface Fila { nombre: string; personas: number; veces: number }
export interface Totales { personas: number; vistas: number; vistasCasas: number; contactos: number }
export type Unidad = "hora" | "dia" | "mes";
export interface Punto { clave: string; personas: number; vistas: number }

export interface CasaVista {
  slug: string;
  id: string | null; // null = ya no existe
  codigo: string;
  titulo: string;
  foto: string;
  publicada: boolean;
  personas: number;
  vistas: number;
  contactos: number;
  compartidas: number;
  segundos: number; // promedio por vista
}

/** Lo que trajo una publicación con enlace marcado (utm_campaign). */
export interface Publicacion { nombre: string; origen: string; personas: number; vistasCasas: number; contactos: number; primera: string }

export interface Estadisticas {
  dias: number;
  desde: string;
  hasta: string;
  totales: Totales;
  anterior: Totales;
  serie: { unidad: Unidad; puntos: Punto[] };
  casas: CasaVista[];
  publicaciones?: Publicacion[]; // falta si el backend publicado es anterior a esto
  sinMarcar?: number; // personas que llegaron de redes sin enlace marcado
  equipos: Fila[];
  sistemas: Fila[];
  origenes: Fila[];
  acciones: Fila[];
  portada: { personas: number; secciones: Fila[] };
  paginas: Fila[];
  ciudades: { ciudad: string; estado: string | null; pais: string | null; personas: number }[];
}

/** [días, botón, con qué se compara] */
export const PERIODOS = [
  [1, "Hoy", "ayer a esta hora"],
  [7, "7 días", "los 7 días anteriores"],
  [30, "30 días", "los 30 días anteriores"],
  [90, "90 días", "los 90 días anteriores"],
  [365, "1 año", "el año anterior"],
] as const;
export const periodoDe = (v: unknown) => PERIODOS.find(([d]) => String(d) === v) ?? PERIODOS[2];

/* ---------- Nombres ---------- */

const NOMBRES: Record<string, string> = {
  // equipos
  celular: "Celular", tablet: "Tablet", computadora: "Computadora",
  // de dónde llegan
  directo: "Directo", google: "Google", otro_buscador: "Otro buscador", facebook: "Facebook", instagram: "Instagram", whatsapp: "WhatsApp",
  tiktok: "TikTok", youtube: "YouTube", otra_red: "Otra red social", otra_pagina: "Otra página", campana: "Campaña o código QR",
  anuncio_google: "Anuncio de Google", anuncio_meta: "Anuncio de Facebook o Instagram",
  // botones
  formulario: "Formulario de contacto", llamada: "Llamar", correo: "Correo", compartir_whatsapp: "Compartir por WhatsApp", compartir_facebook: "Compartir en Facebook",
  como_llegar: "Cómo llegar (mapa)", comprar_casa: "Comprar una casa", construir_casa: "Construir mi casa", ver_casas: "Ver todas las casas", proyecto: "Abrir un proyecto",
  cotizar_proyecto: "Cotizar proyecto", foto_grande: "Ver foto en grande", ver_amueblada: "Ver la casa amueblada", muebles_minimalista: "Muebles: minimalista", muebles_contemporaneo: "Muebles: contemporáneo", acceso: "Entrar al portal", app_iphone: "Descargar la app (iPhone)", app_android: "Descargar la app (Android)",
  // secciones de la portada (también son las opciones del menú)
  proyectos: "Proyectos", venta: "Casas en venta", estudio: "Estudio", proceso: "Proceso", obra: "Obra construida", portal: "Portal del cliente", servicios: "Servicios", contacto: "Contacto", app: "Franja de la app",
  menu_venta: "En venta", menu_portal: "Portal", menu_acceso: "Acceso",
  // páginas
  "/": "Portada", "/casas": "Casas en venta", "/casas/*": "Fichas de casas", "/privacidad": "Aviso de privacidad", "/terminos": "Términos", "/borrar-cuenta": "Borrar mi cuenta",
};

/** Un botón nuevo que todavía no tiene nombre sale legible: "ver_plano" → "Ver plano". */
export function nombreDe(clave: string): string {
  const fijo = NOMBRES[clave] ?? NOMBRES[clave.replace(/^menu_/, "")];
  if (fijo || clave.startsWith("/")) return fijo ?? clave;
  const t = clave.replace(/^menu_/, "").replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Los clics del menú por un lado y los demás botones por otro; de más a menos tocados. */
export function separarAcciones(acciones: Fila[]) {
  const orden = [...acciones].sort((a, b) => b.veces - a.veces);
  return { menu: orden.filter((a) => a.nombre.startsWith("menu_")), botones: orden.filter((a) => !a.nombre.startsWith("menu_")) };
}

const PAISES = new Intl.DisplayNames(["es-MX"], { type: "region" });
export const lugarDe = (c: { ciudad: string; estado: string | null; pais: string | null }) =>
  c.pais && c.pais !== "MX" ? `${c.ciudad}, ${PAISES.of(c.pais)}` : c.estado ? `${c.ciudad}, ${c.estado}` : c.ciudad;

/* ---------- Enlaces de publicaciones ---------- */

/** [utm_source, cómo se lee]. El backend reconoce las redes; lo demás sale como campaña. */
export const LUGARES = [
  ["facebook", "Facebook"], ["instagram", "Instagram"], ["whatsapp", "WhatsApp"], ["tiktok", "TikTok"], ["volante", "Volante, lona o código QR"],
] as const;
export type Lugar = (typeof LUGARES)[number][0];

/** Enlace que dice de qué publicación viene la persona; `null` mientras no tenga nombre. */
export function enlaceDe(ruta: string, lugar: Lugar, nombre: string): string | null {
  const campana = slugify(nombre).slice(0, 60).replace(/-+$/, "");
  return campana ? `${SITE.url}${ruta}?utm_source=${lugar}&utm_campaign=${campana}` : null;
}

/** "punto-rioja-navidad" → "Punto rioja navidad" */
export const nombreDePublicacion = (campana: string) => {
  const t = campana.replace(/[-_]+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/* ---------- Números y fechas ---------- */

export const numero = (n: number) => n.toLocaleString("es-MX");
export const porciento = (parte: number, total: number) => (total > 0 ? `${Math.round((parte / total) * 100)}%` : "0%");

export const duracion = (s: number) => (s <= 0 ? "—" : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}`);

/** Cambio contra el periodo anterior; `null` si no hay con qué comparar. */
export function cambio(ahora: number, antes: number): { texto: string; tono: "up" | "down" | "igual" } | null {
  if (antes <= 0) return null;
  const p = Math.round(((ahora - antes) / antes) * 100);
  return p === 0 ? { texto: "Igual", tono: "igual" } : { texto: `${p > 0 ? "▲" : "▼"} ${numero(Math.abs(p))}%`, tono: p > 0 ? "up" : "down" };
}

const FECHAS: Record<Exclude<Unidad, "hora">, [Intl.DateTimeFormat, Intl.DateTimeFormat]> = {
  dia: [
    new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", timeZone: "UTC" }),
    new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }),
  ],
  mes: [
    new Intl.DateTimeFormat("es-MX", { month: "short", year: "2-digit", timeZone: "UTC" }),
    new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric", timeZone: "UTC" }),
  ],
};

/** "2026-12-26" → "26 dic" (corta, para el eje) o "sábado, 26 de diciembre" (larga). */
export function etiqueta(clave: string, unidad: Unidad, larga = false): string {
  if (unidad === "hora") return larga ? `De ${Number(clave)}:00 a ${Number(clave) + 1}:00` : `${Number(clave)} h`;
  return FECHAS[unidad][larga ? 1 : 0].format(new Date(`${clave}${unidad === "mes" ? "-01" : ""}T00:00:00Z`));
}

const FECHA_CORTA = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", timeZone: "America/Mexico_City" });
export const fechaCorta = (iso: string) => FECHA_CORTA.format(new Date(iso));

/** Tope del eje: el siguiente número redondo y par, para que la mitad también sea entera. */
export function topeDe(maximo: number): number {
  if (maximo <= 2) return 2;
  const base = 10 ** Math.floor(Math.log10(maximo));
  return [1, 2, 3, 4, 5, 6, 8, 10].map((m) => m * base).find((t) => t >= maximo && t % 2 === 0) ?? 10 * base;
}
