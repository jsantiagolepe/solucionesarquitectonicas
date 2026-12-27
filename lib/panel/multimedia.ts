/* Multimedia para redes: tipos y cálculos (sin React, para probarlos). Las reglas
   de verdad (qué se puede publicar, qué sigue) las decide el backend. */

export type TipoMultimedia = "reel" | "imagen";
export type EstadoMultimedia = "borrador" | "listo" | "enviado" | "publicado" | "error";
export type Red = "facebook" | "instagram" | "tiktok" | "otra";

export interface Publicacion { _id: string; red: Red; fecha: string; enlace: string; por: string }
export interface Multimedia {
  _id: string; tipo: TipoMultimedia; titulo: string; texto: string; hashtags: string; estado: EstadoMultimedia;
  fecha: string; clave?: string; nombre: string; mime: string; bytes: number; ancho: number; alto: number; segundos: number;
  publicaciones: Publicacion[]; enviado: string | null; error: string; subidoPor: string; createdAt: string;
}
export interface DriveEstado {
  disponible: boolean; conectado: boolean; reconectar: boolean; email: string | null; carpeta: string | null;
  espacio: { usado: number; total: number | null } | null;
}
export interface DatosMultimedia { drive: DriveEstado; lista: Multimedia[]; siguiente: string | null; hoy: string; contacto?: string }

export const MAX_TEXTO = 2200; // lo que acepta la descripción de un reel
export const REDES: [Red, string][] = [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["otra", "Otra"]];
export const nombreRed = (r: Red) => REDES.find(([v]) => v === r)?.[1] ?? r;
export const ESTADO: Record<EstadoMultimedia, { nombre: string; tono: "ok" | "warn" | "bad" | "off" | "ink" }> = {
  borrador: { nombre: "Borrador", tono: "off" },
  listo: { nombre: "Listo", tono: "ok" },
  enviado: { nombre: "Enviado al correo", tono: "warn" },
  publicado: { nombre: "Publicado", tono: "ink" },
  error: { nombre: "No se publicó", tono: "bad" },
};

/** Qué pasó al regresar de Google (?drive=). */
export const AVISO_DRIVE: Record<string, { ok: boolean; text: string }> = {
  ok: { ok: true, text: "Google Drive quedó conectado y las carpetas ya están creadas." },
  cancelado: { ok: false, text: "No se conectó Google Drive: cancelaste en Google." },
  cuenta: { ok: false, text: "Ya hay contenido guardado en otra cuenta. Conecta la misma cuenta de Google que ya usabas." },
  casilla: { ok: false, text: "Faltó marcar la casilla de Google Drive en la pantalla de Google. Inténtalo otra vez." },
  api: { ok: false, text: "Google dio el permiso, pero no se pudieron crear las carpetas. Revisa que Google Drive API esté activada en Google Cloud." },
  error: { ok: false, text: "No se pudo conectar Google Drive. Inténtalo otra vez." },
};

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const enColima = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

/** "2026-12-28" → "lun 28 dic" (con el año solo si es otro). */
export function dia(fecha: string, hoy: string): string {
  const d = new Date(`${fecha}T00:00:00Z`);
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}${fecha.slice(0, 4) === hoy.slice(0, 4) ? "" : ` ${fecha.slice(0, 4)}`}`;
}
/** Un momento guardado → su día en Colima. */
export const diaDe = (iso: string, hoy: string) => dia(enColima(iso), hoy);

/** El texto como se pega en la red: texto, WhatsApp y página (si no los trae ya) y
    hashtags. Igual que en el backend, que arma así el correo del día. */
export const textoCompleto = (m: { texto: string; hashtags: string }, contacto = "") =>
  m.texto.trim() ? [m.texto, /wa\.me\/|312 ?138 ?8912/.test(m.texto) ? "" : contacto, m.hashtags].map((x) => x.trim()).filter(Boolean).join("\n\n") : m.hashtags.trim();

export function peso(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Renglón de la tarjeta: cuándo sale, cuándo llegó por correo o dónde se publicó. */
export function cuando(m: Multimedia, hoy: string, siguiente: string | null): string {
  if (m.estado === "publicado" && m.publicaciones.length) {
    const redes = [...new Set(m.publicaciones.map((p) => nombreRed(p.red)))].join(" + ");
    const ultima = m.publicaciones.reduce((a, b) => (a.fecha > b.fecha ? a : b));
    return `${redes} · ${diaDe(ultima.fecha, hoy)}`;
  }
  if (m.estado === "enviado") return `Te llegó ${m.enviado ? `el ${diaDe(m.enviado, hoy)}` : "por correo"}. Falta publicarlo`;
  if (m.estado === "error") return m.error || "No se pudo publicar";
  if (m.fecha) return m.fecha < hoy ? `Era para el ${dia(m.fecha, hoy)}` : m.fecha === hoy ? "Programado para hoy" : `Programado: ${dia(m.fecha, hoy)}`;
  if (m.estado === "borrador") return "Falta tu visto bueno";
  return m._id === siguiente ? "Es el que sigue" : "En la fila";
}

export type FiltroTipo = "todo" | TipoMultimedia;
export const TIPOS: [FiltroTipo, string][] = [["todo", "Todo"], ["imagen", "Posts"], ["reel", "Reels"]];
export const deTipo = (lista: Multimedia[], t: FiltroTipo) => (t === "todo" ? lista : lista.filter((m) => m.tipo === t));
export type Filtro = "todo" | EstadoMultimedia;
export const FILTROS: [Filtro, string][] = [["todo", "Todos"], ["listo", "Listos"], ["enviado", "Enviados"], ["publicado", "Publicados"], ["borrador", "Borradores"], ["error", "No se publicaron"]];

const RANGO: Record<EstadoMultimedia, number> = { error: 0, enviado: 1, listo: 2, borrador: 3, publicado: 4 };
/** Arriba lo que pide atención; los listos en el orden en que van a salir; lo publicado, del más reciente al más viejo. */
export function ordenar(lista: Multimedia[]): Multimedia[] {
  const ultima = (m: Multimedia) => m.publicaciones.reduce((a, p) => (p.fecha > a ? p.fecha : a), "");
  return [...lista].sort((a, b) => {
    if (a.estado !== b.estado) return RANGO[a.estado] - RANGO[b.estado];
    if (a.estado === "publicado") return ultima(b).localeCompare(ultima(a));
    if (a.estado === "listo" && a.fecha !== b.fecha) return !a.fecha ? 1 : !b.fecha ? -1 : a.fecha.localeCompare(b.fecha);
    return a.createdAt.localeCompare(b.createdAt);
  });
}

/* ---- Los 30 posts que ya estaban hechos (rama posts-facebook del repo) ---- */
export const ENTRADA = "https://raw.githubusercontent.com/jsantiagolepe/solucionesarquitectonicas/posts-facebook/";
export const POSTS_URL = `${ENTRADA}posts/indice.json`;
export interface PostHecho { numero: number; titulo: string; texto: string; hashtags: string; imagen: string }
export const clavePost = (n: number) => `post-${String(n).padStart(2, "0")}`;
/** Los que siguen después del último que ya se trajo: si se cortó a la mitad, continúa
    ahí; si alguien borró uno a propósito, no regresa. */
export const ultimoPost = (lista: Multimedia[]) => Math.max(0, ...lista.map((m) => Number(/^post-(\d+)$/.exec(m.clave ?? "")?.[1] ?? 0)));
export const postsQueFaltan = (posts: PostHecho[], lista: Multimedia[]) => {
  const ultimo = ultimoPost(lista);
  return posts.filter((p) => p.numero > ultimo).sort((a, b) => a.numero - b.numero);
};

/* ---- Reels que dejó Claude en esa misma rama (reels/indice.json) ---- */
export const REELS_URL = `${ENTRADA}reels/indice.json`;
export interface ReelHecho { clave: string; titulo: string; texto: string; hashtags: string; fecha: string; url: string }
/** Los del índice que no están en Multimedia ni se descartaron. Lo que venga mal escrito se ignora. */
export function reelsQueFaltan(indice: unknown, lista: Multimedia[], descartados: string[] = []): ReelHecho[] {
  const ya = new Set([...lista.map((m) => m.clave), ...descartados]);
  const txt = (x: unknown) => (typeof x === "string" ? x : "");
  return (Array.isArray(indice) ? (indice as Record<string, unknown>[]) : [])
    .filter((r) => r && /^reel-[a-z0-9-]{2,34}$/.test(txt(r.clave)) && /^reels\/[\w.-]+\.(mp4|mov)$/i.test(txt(r.archivo)) && txt(r.titulo).trim().length > 1 && !ya.has(txt(r.clave)))
    .map((r) => ({
      clave: txt(r.clave), titulo: txt(r.titulo), texto: txt(r.texto), hashtags: txt(r.hashtags), url: ENTRADA + txt(r.archivo),
      fecha: /^\d{4}-\d{2}-\d{2}$/.test(txt(r.fecha)) ? txt(r.fecha) : "",
    }));
}

const plano = (t: string) => t.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** Otro contenido con el mismo texto, para avisar: el del reel no debe ser idéntico al del post. */
export const textoRepetido = (texto: string, lista: Multimedia[], id?: string) => (plano(texto) ? lista.find((m) => m._id !== id && plano(m.texto) === plano(texto)) : undefined);
