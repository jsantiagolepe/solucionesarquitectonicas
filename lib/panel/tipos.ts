/* Lo que el panel recibe del backend (backColimaApp · /api/solucionesarquitectonicas). */

import type { FotoAmueblada } from "@/lib/amueblado";

export type SaleStatus = "disponible" | "preventa" | "apartada" | "vendida";
export const SALE_STATUSES: SaleStatus[] = ["disponible", "preventa", "apartada", "vendida"];
export const ESTADO_CASA: Record<SaleStatus, { label: string; pill: string }> = {
  disponible: { label: "Disponible", pill: "ok" },
  preventa: { label: "Preventa", pill: "warn" },
  apartada: { label: "Apartada", pill: "ink" },
  vendida: { label: "Vendida", pill: "bad" },
};

export interface PanelUser {
  id: string;
  email: string;
  name: string;
  img: string | null;
  role: "admin" | "user";
  superadmin?: boolean;
}

export type EstadoCuenta = "superadmin" | "admin" | "oficial" | "cliente" | "pendiente";

/** Cuenta de Google en Panel > Usuarios, con lo que es (admin, oficial, cliente o pendiente). */
export interface UsuarioPanel extends PanelUser {
  estado: EstadoCuenta;
  oficial: { id: string; name: string; active: boolean } | null;
  cliente: { id: string; name: string; contract: string } | null;
  username: string | null;
  accessEnabled: boolean;
  status: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
}

export interface Casa {
  _id: string;
  code: string;
  slug: string;
  title: string;
  saleStatus: SaleStatus;
  city?: string;
  colony?: string;
  zone?: string;
  levels?: number;
  delivery?: string;
  price: number;
  oldPrice?: number;
  m2build?: number;
  m2terrain?: number;
  lotSize?: string;
  rooms?: number;
  toilets?: number;
  parking?: number;
  top?: boolean;
  status?: boolean;
  order?: number;
  resume?: string;
  details?: string[];
  photos?: string[];
  amueblado?: FotoAmueblada[];
  createdAt?: string;
  updatedAt?: string;
}

export const OBRA_ETAPAS = ["Proyecto", "Obra negra", "Obra gris", "Acabados", "Entregada"] as const;
export type ObraEtapa = (typeof OBRA_ETAPAS)[number];

export interface Obra {
  _id: string;
  slug: string;
  title: string;
  client?: string;
  contract?: string;
  stage: ObraEtapa;
  progress: number;
  budget: number;
  spent: number;
  resident?: string;
  delivery?: string;
  location?: string;
  lat?: number | null; // punto en el mapa, para comparar con las fotos
  lng?: number | null;
  notes?: string;
  photos?: string[];
  order?: number;
  startDate?: string;
  endDate?: string;
  etapas?: Etapa[];
  partidas?: Partida[];
}

/* ---- Portal del cliente (lo edita el panel, lo ve el cliente) ---- */
export const ETAPA_ESTADOS = [["done", "Terminada"], ["now", "En curso"], ["todo", "Por venir"]] as const;
export type EtapaEstado = (typeof ETAPA_ESTADOS)[number][0];
export interface Tarea { name: string; done: boolean }
export interface Etapa { name: string; dates: string; status: EtapaEstado; description: string; photo: string; tasks: Tarea[] }
export interface Partida { name: string; progress: number }
export const PAGO_ESTADOS = [["pagado", "Pagado"], ["proximo", "Próximo"], ["programado", "Programado"]] as const;
export type PagoEstado = (typeof PAGO_ESTADOS)[number][0];
export interface Pago { concept: string; date: string; amount: number; status: PagoEstado }
export const DOC_TONOS = [["ok", "Verde (listo)"], ["warn", "Ámbar (en proceso)"], ["ink", "Neutro (pendiente)"]] as const;
export type DocTono = (typeof DOC_TONOS)[number][0];
export interface Documento { name: string; detail: string; status: string; tone: DocTono; url: string }

export interface Modelo {
  _id: string;
  slug: string;
  title: string;
  m2build?: number;
  lotSize?: string;
  levels?: number;
  rooms?: number;
  toilets?: number;
  price: number;
  cost: number;
  description?: string;
  photos?: string[];
  status?: boolean;
  order?: number;
}

export interface Proyecto {
  _id: string;
  slug: string;
  title: string;
  category: "render" | "obra" | "interior";
  tag?: string;
  description?: string;
  tall?: boolean;
  hero?: boolean;
  status?: boolean;
  order?: number;
  photos?: string[];
}

export interface PuntoGeo { lat: number; lng: number }
export interface Colonia {
  city: string;
  colony: string;
  municipality?: string;
  latitude?: number | null;
  longitude?: number | null;
  radius?: number | null; // metros
  boundary?: PuntoGeo[]; // contorno; vacío = círculo
  geoSource?: string;
  geoVerified?: boolean;
}

export const CLIENTE_ESTADOS = ["En obra", "Atrasado", "Entregado"] as const;
export type ClienteEstado = (typeof CLIENTE_ESTADOS)[number];

export interface Cliente {
  _id: string;
  name: string;
  contract: string;
  email: string;
  phone: string;
  address: string;
  rfc: string;
  obraId: string | null;
  modelo: string;
  contractAmount: number;
  paid: number;
  balance: number;
  seller: string;
  status: ClienteEstado;
  notes: string;
  payments: Pago[];
  documents: Documento[];
  userId?: string | null;
  username: string | null;
  accessEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
}

/* ---- Oficiales de obra y bitácora de fotos ---- */
export type OrigenToma = "exif" | "archivo" | "desconocido";
export interface FotoAvance {
  url: string; tomadaEn: string | null; origen: OrigenToma; subidaEn: string;
  // Solo llega al panel: dónde se tomó (app de residentes) y a cuántos metros de la obra.
  lugar?: (PuntoGeo & { precision: number | null }) | null; metros?: number | null; enObra?: boolean | null;
}
/** Avance de obra (una subida a la bitácora). En el panel trae la obra y el id del autor. */
export interface Avance {
  _id: string;
  autor: { tipo: "oficial" | "admin"; nombre: string; id?: string };
  comentario: string;
  partida?: string; // partida de la obra ("Albañilería"…) o "General"
  fotos: FotoAvance[];
  createdAt: string | null;
  obraId?: string;
  obra?: { title: string; slug: string; client: string } | null;
  visible?: boolean;
}

export interface Oficial {
  _id: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  active: boolean;
  obraIds: string[];
  userId?: string | null;
  username: string | null;
  accessEnabled: boolean;
  lastLoginAt: string | null;
  ultimaSubida: string | null;
  fotosTotal: number;
  fotosSemana: number;
}

/* ---- Tablero del equipo ---- */
// Puesto y nombre de quien lo ocupa: en pantalla se lee el nombre. Si cambia la
// persona, cambia aquí el nombre y en Tablero > Equipo su cuenta.
// El backend también conoce "obra" (Residente de obra): se muestra agregándolo.
export const PUESTOS = [["desarrollo", "Julio Santiago"], ["arquitectura", "Arturo Palacios"], ["ventas", "Saul Navarro"]] as const;
export type Puesto = (typeof PUESTOS)[number][0];
export const ROL: Record<Puesto, string> = { desarrollo: "Desarrollo", arquitectura: "Arquitectura", ventas: "Ventas" };
export const TAREA_ESTADOS = [["pendiente", "Por hacer"], ["proceso", "En proceso"], ["hecha", "Hecho"]] as const;
export type TareaEstado = (typeof TAREA_ESTADOS)[number][0];
export interface TareaTablero {
  _id: string;
  titulo: string;
  nota: string;
  puesto: Puesto;
  estado: TareaEstado;
  fecha: string; // "2026-12-28" o vacío
  hora: string; // "10:30" o vacío
  creadaPor: { id: string; nombre: string };
  hechaEn: string | null;
  createdAt: string | null;
  enCalendario: boolean; // ya está en el Google Calendar de quien la hace
}
export interface PersonaTablero { id: string; name: string; email: string; img: string | null; calendario?: boolean }
/** Todo lo que pinta /admin (GET /tablero). */
export interface DatosTablero {
  equipo: { puesto: Puesto; label: string; persona: PersonaTablero | null }[];
  miPuesto: Puesto | null;
  cuentas: PersonaTablero[]; // solo llega al superadministrador
  calendario: { disponible: boolean; conectado: boolean; reconectar: boolean; email: string | null }; // el Google Calendar de quien mira
  iphone?: { url: string } | null; // su enlace privado para el calendario del iPhone (null = apagado)
  tareas: TareaTablero[];
}

/** Respuesta de las mutaciones del backend y de las acciones del panel. */
export interface Resultado {
  ok: boolean;
  message: string;
  id?: string;
}

/** Las acciones del tablero regresan también cómo quedó, para pintarlo sin recargar. */
export interface ResultadoTablero extends Resultado {
  tablero?: DatosTablero;
}

/* ---- Operación de las obras ---- */
export interface Trabajador { _id: string; name: string; oficio: string; phone: string; pago: string; notes: string; active: boolean; obraIds: string[] }
export interface Proveedor { _id: string; name: string; category: string; contact: string; phone: string; email: string; credit: string; delivery: string; notes: string; active: boolean }
/** Un material comprado para una obra; el total lo calcula el backend. */
export interface Compra { _id: string; obraId: string; proveedorId: string | null; date: string; material: string; unit: string; quantity: number; unitPrice: number; total: number; folio: string; notes: string }
