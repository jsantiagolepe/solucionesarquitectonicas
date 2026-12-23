/* Operación de las obras: personal, proveedores y compras de material.
   Lógica pura de los formularios y los totales (operacion.test.ts). */

import { numero, type Validacion } from "./forms";
import type { Compra, Obra, Oficial, Proveedor, Trabajador } from "./tipos";

export const OFICIOS = ["Albañil", "Ayudante general", "Pintor", "Electricista", "Plomero", "Herrero", "Carpintero", "Impermeabilizador", "Yesero / tablaroquero", "Azulejero", "Cantero", "Jardinero"];
export const GIROS = ["Cementos y agregados", "Acero", "Block y tabique", "Pintura e impermeabilizantes", "Material eléctrico", "Plomería", "Cancelería y vidrio", "Madera", "Piedra y mármol", "Pisos y azulejos", "Ferretería"];
export const UNIDADES = ["Bulto", "Pieza", "m³", "m²", "Metro", "Kilo", "Tonelada", "Litro", "Cubeta", "Rollo", "Viaje", "Lote"];

const texto = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---- personal ---- */
export interface TrabajadorForm { name: string; oficio: string; phone: string; pago: string; notes: string; active: boolean; obraIds: string[] }
export const trabajadorVacio = (): TrabajadorForm => ({ name: "", oficio: "", phone: "", pago: "", notes: "", active: true, obraIds: [] });
/** Solo las obras que todavía existen: con una ya eliminada el backend rechazaría el cambio. */
export const trabajadorAForm = (t: Trabajador, obras: Obra[]): TrabajadorForm => ({
  name: t.name, oficio: t.oficio, phone: t.phone ?? "", pago: t.pago ?? "", notes: t.notes ?? "", active: t.active !== false,
  obraIds: (t.obraIds ?? []).filter((id) => obras.some((o) => o._id === id)),
});
export function validarTrabajador(f: TrabajadorForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  if (texto(f.name).length < 2) errores.push("Escribe el nombre.");
  if (texto(f.oficio).length < 2) errores.push("Elige el oficio.");
  if (errores.length) return { errores };
  return { errores, datos: { name: texto(f.name), oficio: texto(f.oficio), phone: texto(f.phone), pago: texto(f.pago), notes: f.notes.trim(), active: !!f.active, obraIds: [...new Set(f.obraIds)] } };
}
export const personalDe = (obraId: string, personal: Trabajador[]) => personal.filter((t) => t.active !== false && t.obraIds.includes(obraId));

/* ---- proveedores ---- */
export interface ProveedorForm { name: string; category: string; contact: string; phone: string; email: string; credit: string; delivery: string; notes: string; active: boolean }
export const proveedorVacio = (): ProveedorForm => ({ name: "", category: "", contact: "", phone: "", email: "", credit: "", delivery: "", notes: "", active: true });
export const proveedorAForm = (p: Proveedor): ProveedorForm => ({
  name: p.name, category: p.category ?? "", contact: p.contact ?? "", phone: p.phone ?? "", email: p.email ?? "", credit: p.credit ?? "", delivery: p.delivery ?? "", notes: p.notes ?? "", active: p.active !== false,
});
export function validarProveedor(f: ProveedorForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const email = texto(f.email).toLowerCase();
  if (texto(f.name).length < 2) errores.push("Escribe el nombre del proveedor.");
  if (email && !CORREO.test(email)) errores.push("El correo no es válido.");
  if (errores.length) return { errores };
  return { errores, datos: { name: texto(f.name), category: texto(f.category), contact: texto(f.contact), phone: texto(f.phone), email, credit: texto(f.credit), delivery: texto(f.delivery), notes: f.notes.trim(), active: !!f.active } };
}

/* ---- compras ---- */
export interface CompraForm { obraId: string; proveedorId: string; date: string; material: string; unit: string; quantity: string; unitPrice: string; folio: string; notes: string }
export const compraVacia = (date: string, obraId = ""): CompraForm => ({ obraId, proveedorId: "", date, material: "", unit: "", quantity: "", unitPrice: "", folio: "", notes: "" });
export const compraAForm = (c: Compra): CompraForm => ({
  obraId: c.obraId, proveedorId: c.proveedorId ?? "", date: c.date, material: c.material, unit: c.unit ?? "", quantity: String(c.quantity), unitPrice: String(c.unitPrice), folio: c.folio ?? "", notes: c.notes ?? "",
});
export const totalCompra = (cantidad: number, precio: number) => Math.round((cantidad * precio + Number.EPSILON) * 100) / 100;
export function validarCompra(f: CompraForm): Validacion<Record<string, unknown>> {
  const errores: string[] = [];
  const quantity = numero(f.quantity), unitPrice = numero(f.unitPrice);
  if (!f.obraId) errores.push("Elige la obra.");
  if (texto(f.material).length < 2) errores.push("Escribe el material.");
  if (quantity === undefined || quantity <= 0) errores.push("Escribe la cantidad.");
  if (unitPrice === undefined || unitPrice < 0) errores.push("Escribe el precio unitario.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) errores.push("Elige la fecha de compra.");
  if (errores.length) return { errores };
  return { errores, datos: { obraId: f.obraId, proveedorId: f.proveedorId || null, date: f.date, material: texto(f.material), unit: texto(f.unit), quantity, unitPrice, folio: texto(f.folio), notes: f.notes.trim() } };
}

export const sumaCompras = (cs: Compra[]) => Math.round(cs.reduce((a, c) => a + (c.total || 0), 0) * 100) / 100;

/** Cuánto se ha comprado por obra (o por proveedor), de mayor a menor. */
export function comprasPor(cs: Compra[], clave: "obraId" | "proveedorId"): { id: string; total: number; n: number }[] {
  const m = new Map<string, Compra[]>();
  for (const c of cs) m.set(c[clave] ?? "", [...(m.get(c[clave] ?? "") ?? []), c]);
  return [...m].map(([id, xs]) => ({ id, total: sumaCompras(xs), n: xs.length })).sort((a, b) => b.total - a.total);
}

/** Lo que ya se ha comprado, una vez cada uno, con sus últimos datos (para no volver a escribirlo). Espera las más nuevas primero. */
export function materialesConocidos(cs: Compra[]): Compra[] {
  const vistos = new Map<string, Compra>();
  for (const c of cs) { const k = c.material.toLowerCase(); if (!vistos.has(k)) vistos.set(k, c); }
  return [...vistos.values()].sort((a, b) => a.material.localeCompare(b.material, "es"));
}

/** "$1,234.50"; sin centavos si son cero. */
export const pesos = (n: number) => "$" + n.toLocaleString("es-MX", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

/** Muro de block 15×20×40: piezas, cemento y arena, con 5 % de desperdicio. */
export function calcularMuro(m2: number) {
  const area = Math.max(0, m2 || 0);
  const mortero = area * 0.022;
  return { piezas: Math.ceil(area * 12.5 * 1.05), cemento: Math.ceil(mortero * 7.5), arena: Number((mortero * 1.1).toFixed(1)) };
}

/* ---- residente de obra ----
   Manda la lista de obras asignadas del residente (da el acceso para subir
   fotos). El nombre también se guarda en la obra: es el que ve el cliente. */
export const nombreEnObra = (n: string) => n.trim().slice(0, 80); // tope del backend

export function residenteDe(obra: Pick<Obra, "_id" | "resident">, oficiales: Oficial[]): Oficial | null {
  const asignados = oficiales.filter((o) => o.obraIds.includes(obra._id));
  return asignados.find((o) => nombreEnObra(o.name) === obra.resident) ?? asignados.find((o) => o.active) ?? null;
}

/** Al elegir residente en la obra: a quién se le agrega o se le quita. */
export function cambiosResidente(obraId: string, nuevoId: string | null, anteriorId: string | null, oficiales: Oficial[]): { id: string; obraIds: string[] }[] {
  const cambios: { id: string; obraIds: string[] }[] = [];
  for (const o of oficiales) {
    if (o._id === nuevoId && !o.obraIds.includes(obraId)) cambios.push({ id: o._id, obraIds: [...o.obraIds, obraId] });
    if (o._id === anteriorId && anteriorId !== nuevoId && o.obraIds.includes(obraId)) cambios.push({ id: o._id, obraIds: o.obraIds.filter((x) => x !== obraId) });
  }
  return cambios;
}

/** Al guardar o borrar un residente: qué nombre debe quedar en cada obra. */
export function cambiosObras(antes: Pick<Oficial, "name" | "obraIds"> | null, despues: Pick<Oficial, "name" | "obraIds"> | null, obras: Obra[]): { id: string; resident: string }[] {
  const viejo = antes ? nombreEnObra(antes.name) : null;
  const nuevo = despues ? nombreEnObra(despues.name) : "";
  return obras.flatMap((o) => {
    const actual = o.resident ?? "";
    const era = !!viejo && actual === viejo && !!antes?.obraIds.includes(o._id);
    const es = !!despues?.obraIds.includes(o._id);
    const queda = es ? (era || !actual ? nuevo : actual) : era ? "" : actual;
    return queda === actual ? [] : [{ id: o._id, resident: queda }];
  });
}
