/* Personas interesadas: lo que manda el formulario de contacto al backend
   (POST /prospectos, prospectos.dto.ts). Ahí se guarda y Ventas recibe la tarea
   de llamarle; WhatsApp se abre igual, pase lo que pase aquí. */

/** [lo que se manda por WhatsApp, lo que dice el botón, clave del backend] */
export const TIPOS = [
  ["Comprar una casa", "Comprar casa", "comprar"],
  ["Construir casa nueva", "Construir", "construir"],
  ["Remodelación", "Remodelación", "remodelar"],
  ["Renders 3D", "Renders 3D", "renders"],
  ["Interiorismo", "Interiorismo", "interiorismo"],
] as const;

export type DatosContacto = { nombre: string; tipo: string; telefono: string; mensaje: string; clave: string };

export type Prospecto = { nombre: string; busca: string; origen: "web"; telefono?: string; mensaje?: string; clave?: string };

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Datos del navegador → cuerpo para el backend. `null` si no sirven. */
export function aProspecto(d: unknown): Prospecto | null {
  if (!d || typeof d !== "object") return null;
  const { nombre: n, tipo, telefono: t, mensaje: m, clave: c } = d as Record<string, unknown>;
  const nombre = texto(n, 80);
  const busca = TIPOS.find(([v]) => v === tipo)?.[2];
  if (nombre.length < 2 || !busca) return null;
  // Un teléfono a medias no detiene nada: la plática sigue por WhatsApp.
  const digitos = texto(t, 40).replace(/\D/g, "");
  const mensaje = texto(m, 1000);
  const clave = texto(c, 64);
  return {
    nombre,
    busca,
    origen: "web",
    ...(digitos.length >= 10 && digitos.length <= 15 ? { telefono: digitos } : {}),
    ...(mensaje ? { mensaje } : {}),
    ...(/^[A-Za-z0-9-]{16,64}$/.test(clave) ? { clave } : {}),
  };
}

export const mensajeDeContacto = (d: Pick<DatosContacto, "nombre" | "tipo" | "mensaje">) =>
  `Hola, soy ${d.nombre.trim()}. Me interesa: ${d.tipo}.${d.mensaje.trim() ? "\n" + d.mensaje.trim() : ""}`;
