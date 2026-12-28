/* Lógica pura de los formularios del panel (se prueba en forms.test.ts).
   El backend valida de todos modos; esto da mensajes claros antes de enviar
   y convierte los textos del formulario a lo que espera la API. */

import { amuebladoListo, type FotoAmueblada } from "@/lib/amueblado";
import { leerCoordenadas } from "./ubicacion";
import type { Casa, Cliente, ClienteEstado, Modelo, Obra, ObraEtapa, Oficial, Proyecto, SaleStatus } from "./tipos";
import {
  FECHA_OK, PLANTILLA_PARTIDAS, pagoAForm, partidaAForm, sumaPagado, validarDocumentos, validarEtapas, validarPagos, validarPartidas,
  type DocumentoForm, type EtapaForm, type PagoForm, type PartidaForm,
} from "./portal-forms";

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
  zone: string; // ya no se captura: solo la traen casas de antes sin fraccionamiento
  city: string;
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
  amueblado: FotoAmueblada[];
  teniaMuebles: boolean; // ya guardados: solo entonces una lista vacía los borra
  top: boolean;
  status: boolean;
  order: string;
}

export const casaVacia = (orden: number): CasaForm => ({
  title: "", slug: "", code: "", saleStatus: "disponible", zone: "", city: "", colony: "", levels: "1", delivery: "",
  price: "", oldPrice: "", m2build: "", m2terrain: "", lotSize: "", rooms: "", toilets: "", parking: "",
  resume: "", details: [], photos: [], amueblado: [], teniaMuebles: false, top: false, status: true, order: String(orden),
});

export const casaAForm = (c: Casa): CasaForm => ({
  title: c.title ?? "", slug: c.slug ?? "", code: c.code ?? "", saleStatus: c.saleStatus ?? "disponible",
  zone: c.zone ?? "", city: c.city ?? "", colony: c.colony ?? "", levels: String(c.levels ?? 1), delivery: c.delivery ?? "",
  price: c.price ? String(c.price) : "", oldPrice: c.oldPrice ? String(c.oldPrice) : "",
  m2build: c.m2build ? String(c.m2build) : "", m2terrain: c.m2terrain ? String(c.m2terrain) : "",
  lotSize: c.lotSize ?? "", rooms: c.rooms != null ? String(c.rooms) : "", toilets: c.toilets != null ? String(c.toilets) : "",
  parking: c.parking != null ? String(c.parking) : "", resume: c.resume ?? "", details: c.details ?? [], photos: c.photos ?? [],
  amueblado: c.amueblado ?? [], teniaMuebles: !!c.amueblado?.length,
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
  const lote = texto(f.lotSize);
  if (lote && !/^\d+(\.\d+)? × \d+(\.\d+)?$/.test(lote)) errores.push("Escribe el frente y el fondo del terreno, o deja los dos vacíos.");
  if (lista(f.photos).length === 0) errores.push("Agrega al menos una foto.");
  if (errores.length) return { errores };
  const amueblado = amuebladoListo(f.amueblado, lista(f.photos));
  const entero = (v: string, def?: number) => {
    const n = numero(v);
    return n === undefined ? def : Math.round(n);
  };
  return {
    errores,
    datos: {
      title, slug, code,
      saleStatus: f.saleStatus,
      // La tarjeta muestra el fraccionamiento; el texto viejo solo si no tiene.
      zone: texto(f.colony) ? "" : texto(f.zone),
      ...(texto(f.city) ? { city: texto(f.city) } : {}),
      colony: texto(f.colony),
      levels: Math.max(1, entero(f.levels, 1) ?? 1),
      delivery: f.saleStatus === "preventa" ? texto(f.delivery) : "",
      price,
      oldPrice: f.saleStatus === "preventa" ? old ?? 0 : 0,
      m2build: numero(f.m2build) ?? 0,
      m2terrain: numero(f.m2terrain) ?? 0,
      lotSize: lote,
      rooms,
      toilets,
      parking: entero(f.parking, 0),
      resume: texto(f.resume),
      details: lista(f.details),
      photos: lista(f.photos),
      ...(amueblado.length || f.teniaMuebles ? { amueblado } : {}),
      top: !!f.top,
      status: !!f.status,
      order: entero(f.order, 0),
    },
  };
}

/* ---------------- Obras ---------------- */

export interface ObraForm {
  title: string; slug: string; client: string; contract: string; stage: ObraEtapa; progress: string;
  budget: string; spent: string; resident: string; delivery: string; location: string; punto: string; notes: string;
  photos: string[]; order: string;
  startDate: string; endDate: string; etapas: EtapaForm[]; partidas: PartidaForm[];
}

export const obraVacia = (orden: number): ObraForm => ({
  title: "", slug: "", client: "", contract: "", stage: "Proyecto", progress: "0", budget: "", spent: "",
  resident: "", delivery: "", location: "", punto: "", notes: "", photos: [], order: String(orden),
  // Toda obra nueva nace con las partidas de siempre; se agregan o quitan después.
  startDate: "", endDate: "", etapas: [], partidas: PLANTILLA_PARTIDAS.map((name) => ({ name, progress: "0" })),
});

export const obraAForm = (o: Obra): ObraForm => ({
  title: o.title ?? "", slug: o.slug ?? "", client: o.client ?? "", contract: o.contract ?? "", stage: o.stage ?? "Proyecto",
  progress: String(o.progress ?? 0), budget: o.budget ? String(o.budget) : "", spent: o.spent ? String(o.spent) : "",
  resident: o.resident ?? "", delivery: o.delivery ?? "", location: o.location ?? "",
  punto: o.lat && o.lng ? `${o.lat}, ${o.lng}` : "", notes: o.notes ?? "",
  photos: o.photos ?? [], order: String(o.order ?? 0),
  startDate: o.startDate ?? "", endDate: o.endDate ?? "", etapas: o.etapas ?? [], partidas: (o.partidas ?? []).map(partidaAForm),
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
  const startDate = texto(f.startDate);
  const endDate = texto(f.endDate);
  if ((startDate && !FECHA_OK.test(startDate)) || (endDate && !FECHA_OK.test(endDate))) errores.push("Revisa las fechas de inicio y entrega.");
  if (startDate && endDate && endDate <= startDate) errores.push("La entrega debe ser después del inicio.");
  const punto = leerCoordenadas(f.punto);
  if (texto(f.punto) && !punto) errores.push("El punto en el mapa va como “19.2433, -103.725”, o pega el link de Google Maps.");
  const etapas = validarEtapas(f.etapas, errores);
  const partidas = validarPartidas(f.partidas, errores);
  if (errores.length) return { errores };
  return {
    errores,
    datos: {
      title, slug, client: texto(f.client), contract: texto(f.contract).toUpperCase(), stage: f.stage,
      progress: Math.round(progress), budget, spent, resident: texto(f.resident), delivery: texto(f.delivery),
      location: texto(f.location), lat: punto ? Number(punto[0]) : null, lng: punto ? Number(punto[1]) : null,
      notes: texto(f.notes), photos: lista(f.photos), order: Math.round(numero(f.order) ?? 0),
      startDate, endDate, etapas, partidas,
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

/* ---------------- Clientes de obra ---------------- */

export interface ClienteForm {
  name: string; contract: string; email: string; phone: string; address: string; rfc: string;
  obraId: string; modelo: string; contractAmount: string; paid: string; seller: string;
  status: ClienteEstado; notes: string;
  payments: PagoForm[]; documents: DocumentoForm[];
}

export const clienteVacio = (contrato: string): ClienteForm => ({
  name: "", contract: contrato, email: "", phone: "", address: "", rfc: "", obraId: "", modelo: "",
  contractAmount: "", paid: "", seller: "", status: "En obra", notes: "", payments: [], documents: [],
});

export const clienteAForm = (c: Cliente): ClienteForm => ({
  name: c.name ?? "", contract: c.contract ?? "", email: c.email ?? "", phone: c.phone ?? "", address: c.address ?? "",
  rfc: c.rfc ?? "", obraId: c.obraId ?? "", modelo: c.modelo ?? "",
  contractAmount: c.contractAmount ? String(c.contractAmount) : "", paid: c.paid ? String(c.paid) : "",
  seller: c.seller ?? "", status: c.status ?? "En obra", notes: c.notes ?? "",
  payments: (c.payments ?? []).map(pagoAForm), documents: c.documents ?? [],
});

export const CONTRATO_OK = /^[A-Z0-9][A-Z0-9-]{2,39}$/;
export const CORREO_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USUARIO_OK = /^[a-z0-9][a-z0-9._-]{3,39}$/;

export function validarCliente(f: ClienteForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const name = texto(f.name);
  const contract = texto(f.contract).toUpperCase();
  const email = texto(f.email).toLowerCase();
  const monto = numero(f.contractAmount) ?? 0;
  const payments = validarPagos(f.payments, errores);
  const documents = validarDocumentos(f.documents, errores);
  // Con pagos capturados, lo abonado sale de ellos (igual que en el backend).
  const pagado = payments.length ? sumaPagado(payments) : numero(f.paid) ?? 0;
  if (name.length < 2) errores.push("Escribe el nombre del cliente.");
  if (!CONTRATO_OK.test(contract)) errores.push("El contrato solo lleva letras, números y guiones (ej. AP-2027-001).");
  if (email && !CORREO_OK.test(email)) errores.push("El correo no es válido.");
  if (monto < 0 || pagado < 0) errores.push("Los montos no pueden ser negativos.");
  if (pagado > monto && monto > 0) errores.push("Lo abonado no puede ser mayor que el contrato.");
  if (errores.length) return { errores };
  return {
    errores,
    datos: {
      name, contract, email, phone: texto(f.phone), address: texto(f.address), rfc: texto(f.rfc).toUpperCase(),
      obraId: f.obraId || null, modelo: texto(f.modelo), contractAmount: monto, paid: pagado, seller: texto(f.seller),
      status: f.status, notes: texto(f.notes), payments, documents,
    },
  };
}

/** "Familia Ramírez" → "familia.ramirez" (usuario sugerido para el portal). */
export function sugerirUsuario(nombre: string): string {
  const base = slugify(nombre).replace(/-/g, ".").slice(0, 30).replace(/\.+$/, "");
  return base.length >= 4 ? base : `${base || "cliente"}.obra`.slice(0, 30);
}

/** Contraseña fácil de dictar: sin 0/O ni 1/l/I. Ej. "Kq7m-Xp3h-W9tz". */
export function generarPassword(azar: (n: number) => number = (n) => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
}): string {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bloque = () => Array.from({ length: 4 }, () => chars[azar(chars.length)]).join("");
  return `${bloque()}-${bloque()}-${bloque()}`;
}

/** Mensaje para mandarle al cliente sus datos de acceso. */
export function mensajeAcceso(nombre: string, usuario: string, password: string, url: string) {
  return `Hola ${nombre}, ya puedes ver el avance de tu obra en ${url}\nEntra con tu cuenta de Google o, si no puedes, con:\nUsuario: ${usuario}\nContraseña: ${password}\n\nSoluciones en arquitectura e inmobiliaria`;
}

/* ---------------- Oficiales de obra ---------------- */

export interface OficialForm { name: string; phone: string; email: string; notes: string; active: boolean; obraIds: string[] }

export const oficialVacio = (): OficialForm => ({ name: "Arq. ", phone: "", email: "", notes: "", active: true, obraIds: [] });

export const oficialAForm = (o: Oficial): OficialForm => ({
  name: o.name ?? "", phone: o.phone ?? "", email: o.email ?? "", notes: o.notes ?? "", active: o.active !== false, obraIds: o.obraIds ?? [],
});

export function validarOficial(f: OficialForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const name = texto(f.name);
  const email = texto(f.email).toLowerCase();
  if (name.length < 2 || /^arq\.?$/i.test(name)) errores.push("Escribe el nombre del residente.");
  if (email && !CORREO_OK.test(email)) errores.push("El correo no es válido.");
  const obraIds = [...new Set(f.obraIds.filter((id) => /^[a-f0-9]{24}$/i.test(id)))];
  if (errores.length) return { errores };
  return { errores, datos: { name, phone: texto(f.phone), email, notes: texto(f.notes), active: !!f.active, obraIds } };
}

/** Mensaje para mandarle al oficial sus datos de acceso. */
export function mensajeAccesoOficial(nombre: string, usuario: string, password: string, url: string) {
  return `Hola ${nombre}, este es tu acceso para subir las fotos de avance de tus obras desde el celular: ${url}\nEntra con tu cuenta de Google o, si no puedes, con:\nUsuario: ${usuario}\nContraseña: ${password}\n\nElige la obra, toma las fotos y súbelas. El cliente las ve al momento.\n\nSoluciones en arquitectura e inmobiliaria`;
}

/** Mensaje para un administrador con su usuario de respaldo. */
export function mensajeAccesoAdmin(nombre: string, usuario: string, password: string, url: string) {
  return `Hola ${nombre}, ya tienes acceso al panel de Soluciones en arquitectura e inmobiliaria: ${url}\nEntra con tu cuenta de Google o, si no puedes, con:\nUsuario: ${usuario}\nContraseña: ${password}`;
}
