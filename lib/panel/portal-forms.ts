/* Formularios de las piezas del portal del cliente: etapas con actividades,
   avance por partida, pagos y documentos. */

import { numero } from "./forms";
import type { DocTono, Documento, Etapa, EtapaEstado, Pago, PagoEstado, Partida } from "./tipos";

export interface PartidaForm { name: string; progress: string }
export interface PagoForm { concept: string; date: string; amount: string; status: PagoEstado }
export type EtapaForm = Etapa;
export type DocumentoForm = Documento;

const t = (v: unknown) => (typeof v === "string" ? v.trim() : "");
export const FECHA_OK = /^\d{4}-\d{2}-\d{2}$/;
const URL_OK = /^https:\/\/\S+$/;

export const partidaAForm = (p: Partida): PartidaForm => ({ name: p.name, progress: String(p.progress ?? 0) });
export const pagoAForm = (p: Pago): PagoForm => ({ concept: p.concept, date: p.date ?? "", amount: p.amount ? String(p.amount) : "", status: p.status });

/** Etapas típicas de una obra del estudio, para no empezar en blanco. */
export const PLANTILLA_ETAPAS: { name: string; description: string; tasks: string[] }[] = [
  { name: "Anteproyecto", description: "Programa arquitectónico, zonificación y propuestas de fachada hasta aprobar el concepto.", tasks: ["Levantamiento del terreno", "Programa de necesidades", "Propuesta de distribución", "Concepto aprobado"] },
  { name: "Proyecto ejecutivo", description: "Planos arquitectónicos, estructurales e instalaciones; renders y presupuesto cerrado.", tasks: ["Planos arquitectónicos", "Cálculo estructural", "Instalaciones", "Renders finales"] },
  { name: "Licencias y permisos", description: "Alineamiento y número oficial, factibilidades y licencia de construcción.", tasks: ["Alineamiento y número oficial", "Factibilidad de agua", "Licencia de construcción"] },
  { name: "Cimentación", description: "Trazo, excavación, zapatas y cadenas de desplante.", tasks: ["Trazo y nivelación", "Excavación", "Zapatas y contratrabes"] },
  { name: "Obra negra", description: "Muros, castillos, cadenas y losas de entrepiso y azotea.", tasks: ["Muros planta baja", "Losa de entrepiso", "Muros planta alta", "Losa de azotea"] },
  { name: "Obra gris", description: "Aplanados e instalaciones eléctricas, hidráulicas y sanitarias.", tasks: ["Aplanados", "Instalación eléctrica", "Hidrosanitaria", "Impermeabilizante"] },
  { name: "Acabados", description: "Pisos, recubrimientos, plafones, carpintería y pintura.", tasks: ["Pisos", "Recubrimientos", "Plafones", "Carpintería", "Pintura"] },
  { name: "Exteriores", description: "Fachada, cancelería, iluminación exterior y jardín.", tasks: ["Cancelería y vidrios", "Iluminación exterior", "Jardín"] },
  { name: "Entrega", description: "Limpieza fina, recorrido de revisión y entrega de llaves, manuales y garantías.", tasks: ["Recorrido de revisión", "Atención de detalles", "Entrega de llaves"] },
];

/** La plantilla, marcando como terminadas las etapas anteriores a `actual`. */
export function plantillaEtapas(actual = 0): EtapaForm[] {
  return PLANTILLA_ETAPAS.map((e, i) => {
    const status: EtapaEstado = i < actual ? "done" : i === actual ? "now" : "todo";
    return { name: e.name, dates: "", status, description: e.description, photo: "", tasks: e.tasks.map((n) => ({ name: n, done: status === "done" })) };
  });
}

export const PLANTILLA_PARTIDAS = ["Cimentación y estructura", "Albañilería", "Instalación hidrosanitaria", "Instalación eléctrica", "Aplanados y yesos", "Pisos y recubrimientos", "Carpintería", "Pintura", "Cancelería", "Jardinería"];

export function validarEtapas(etapas: EtapaForm[], errores: string[]): Etapa[] {
  const limpias = etapas
    .map((e) => ({ ...e, name: t(e.name), dates: t(e.dates), description: t(e.description), photo: t(e.photo), tasks: e.tasks.map((x) => ({ name: t(x.name), done: !!x.done })).filter((x) => x.name) }))
    .filter((e) => e.name || e.description || e.tasks.length);
  if (limpias.some((e) => !e.name)) errores.push("Cada etapa necesita nombre.");
  if (limpias.some((e) => e.photo && !URL_OK.test(e.photo))) errores.push("La foto de una etapa debe ser un enlace https.");
  if (limpias.filter((e) => e.status === "now").length > 1) errores.push("Solo una etapa puede estar en curso.");
  if (limpias.length > 15) errores.push("Máximo 15 etapas.");
  return limpias;
}

export function validarPartidas(partidas: PartidaForm[], errores: string[]): Partida[] {
  const limpias = partidas.map((p) => ({ name: t(p.name), progress: Math.round(numero(p.progress) ?? 0) })).filter((p) => p.name);
  if (limpias.some((p) => p.progress < 0 || p.progress > 100)) errores.push("El avance de cada partida va de 0 a 100 %.");
  return limpias;
}

export function validarPagos(pagos: PagoForm[], errores: string[]): Pago[] {
  const limpios = pagos
    .map((p) => ({ concept: t(p.concept), date: t(p.date), amount: numero(p.amount) ?? 0, status: p.status }))
    .filter((p) => p.concept || p.amount);
  if (limpios.some((p) => !p.concept)) errores.push("Cada pago necesita concepto.");
  if (limpios.some((p) => p.date && !FECHA_OK.test(p.date))) errores.push("Revisa las fechas de los pagos.");
  if (limpios.some((p) => p.amount < 0)) errores.push("Los pagos no pueden ser negativos.");
  return limpios;
}

export function validarDocumentos(docs: DocumentoForm[], errores: string[]): Documento[] {
  const limpios = docs.map((d) => ({ name: t(d.name), detail: t(d.detail), status: t(d.status), tone: d.tone as DocTono, url: t(d.url) })).filter((d) => d.name || d.url);
  if (limpios.some((d) => !d.name)) errores.push("Cada documento necesita nombre.");
  if (limpios.some((d) => d.url && !URL_OK.test(d.url))) errores.push("El enlace de un documento debe empezar con https:// (Google Drive, Dropbox…).");
  return limpios;
}

export const sumaPagado = (pagos: { amount: number; status: string }[]) => pagos.filter((p) => p.status === "pagado").reduce((s, p) => s + (p.amount || 0), 0);
