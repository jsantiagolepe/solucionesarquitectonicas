/* Datos de EJEMPLO de las secciones que todavía no tienen backend (las que
   venían en la demo del CRM). Cada pantalla que los usa lo dice con la
   etiqueta "Datos de ejemplo". Ver PENDIENTES.md: clientes de obra, embudo,
   cuadrillas, proveedores, materiales, comisiones y agenda. */

export interface ClienteObra {
  nombre: string; contrato: string; modelo: string; etapa: string; avance: number;
  contratoMonto: number; saldo: number; vendedor: string; estado: "En obra" | "Atrasado" | "Entregado";
}

export const CLIENTES: ClienteObra[] = [
  ["Familia Ramírez", "AP-2026-014", "Residencia Blanca", "Acabados", 72, 4150000, 1245000, "Karla M.", "En obra"],
  ["Sofía Delgado", "AP-2026-009", "Modelo Patio", "Acabados", 88, 1980000, 198000, "Diego R.", "En obra"],
  ["Héctor y Ana Ruiz", "AP-2026-021", "Modelo Volado", "Obra gris", 54, 3600000, 1440000, "Karla M.", "En obra"],
  ["Grupo Ferrer", "AP-2026-025", "Modelo Esquina", "Obra negra", 31, 5200000, 3380000, "Andrea V.", "Atrasado"],
  ["Daniel Castañeda", "AP-2026-030", "Modelo Muro", "Obra negra", 22, 3300000, 2310000, "Diego R.", "En obra"],
  ["Mariana López", "AP-2026-018", "Modelo Patio", "Obra gris", 61, 2450000, 735000, "Andrea V.", "Atrasado"],
  ["Jorge Villaseñor", "AP-2026-011", "Interiorismo", "Acabados", 93, 1350000, 135000, "Karla M.", "En obra"],
  ["Patricia Núñez", "AP-2025-031", "Modelo Celosía", "Entregada", 100, 2800000, 0, "Diego R.", "Entregado"],
  ["Luis y Carmen Ortiz", "AP-2025-027", "Modelo Terracota", "Entregada", 100, 1590000, 0, "Andrea V.", "Entregado"],
  ["Roberto Alcaraz", "AP-2025-019", "Remodelación", "Entregada", 100, 860000, 0, "Karla M.", "Entregado"],
  ["Elena Fuentes", "AP-2025-022", "Modelo Patio", "Entregada", 100, 2300000, 0, "Diego R.", "Entregado"],
  ["Miguel Ángel Rosas", "AP-2025-015", "Modelo Volado", "Entregada", 100, 3450000, 0, "Andrea V.", "Entregado"],
].map(([nombre, contrato, modelo, etapa, avance, contratoMonto, saldo, vendedor, estado]) => ({
  nombre, contrato, modelo, etapa, avance, contratoMonto, saldo, vendedor, estado,
})) as ClienteObra[];

export type EtapaEmbudo = "Prospecto" | "Cotización" | "Apartado" | "En obra" | "Entregado";
export interface Prospecto { id: string; nombre: string; interes: string; valor: number; }

export const EMBUDO: Record<EtapaEmbudo, Prospecto[]> = {
  Prospecto: [
    { id: "p1", nombre: "Ana Beltrán", interes: "Compra · Casa Marco Verde", valor: 1980000 },
    { id: "p2", nombre: "Ricardo Pineda", interes: "Terreno 10×30 · Modelo Volado", valor: 3600000 },
    { id: "p3", nombre: "Laura Chávez", interes: "Remodelación de fachada", valor: 650000 },
    { id: "p4", nombre: "Fam. Contreras", interes: "Casa a medida · 300 m²", valor: 5800000 },
  ],
  Cotización: [
    { id: "p5", nombre: "Ivonne Salas", interes: "Modelo Celosía", valor: 2950000 },
    { id: "p6", nombre: "Óscar Mendoza", interes: "Compra · Residencia Volados · crédito bancario", valor: 4850000 },
    { id: "p7", nombre: "Constructora Real", interes: "4 casas Modelo Patio", valor: 9800000 },
  ],
  Apartado: [
    { id: "p8", nombre: "Tomás Herrera", interes: "Modelo Muro · anticipo 10%", valor: 3300000 },
    { id: "p9", nombre: "Grupo Ferrer", interes: "Compra · Casa Esquina · apartado", valor: 5200000 },
  ],
  "En obra": [
    { id: "p10", nombre: "Familia Ramírez", interes: "Residencia Blanca", valor: 4150000 },
    { id: "p11", nombre: "Grupo Ferrer", interes: "Modelo Esquina", valor: 5200000 },
  ],
  Entregado: [{ id: "p12", nombre: "Patricia Núñez", interes: "Modelo Celosía", valor: 2800000 }],
};

export interface Cuadrilla { oficio: string; nombre: string; personas: number; pago: string; obra: string; estado: "En obra" | "Disponible"; calif: number; icono: string; }

const ALB = '<path d="M3 20h18M5 20v-6h14v6M8 14V9h8v5"/><path d="m14 4 4 3-2 2"/>';
export const CUADRILLAS: Cuadrilla[] = [
  { oficio: "Albañilería", nombre: "Mtro. Ramón Ortega", personas: 8, pago: "$28,500 / semana", obra: "Casa Esquina", estado: "En obra", calif: 5, icono: ALB },
  { oficio: "Albañilería", nombre: "Mtro. Felipe Cárdenas", personas: 6, pago: "$21,000 / semana", obra: "Casa Muro", estado: "En obra", calif: 4, icono: ALB },
  { oficio: "Pintura", nombre: "Pinturas Ávalos", personas: 4, pago: "$48 / m² mano de obra", obra: "Disponible desde 05 ene", estado: "Disponible", calif: 5, icono: '<rect x="4" y="3" width="14" height="6" rx="1"/><path d="M18 6h2v5h-8v3"/><rect x="10" y="14" width="4" height="7"/>' },
  { oficio: "Impermeabilización", nombre: "Impercasa Colima", personas: 3, pago: "$95 / m² sistema 5 años", obra: "Casa Volado", estado: "En obra", calif: 5, icono: '<path d="M2 12 12 4l10 8"/><path d="M12 13c-2 3-3 4.2-3 5.5a3 3 0 0 0 6 0c0-1.3-1-2.5-3-5.5z"/>' },
  { oficio: "Cantería · piedra", nombre: "Canteros Hnos. Silva", personas: 3, pago: "$380 / m² colocación", obra: "Residencia Blanca", estado: "En obra", calif: 5, icono: '<path d="M3 20 7 9l5 3 4-7 5 15z"/><path d="M7 9l3 11M16 5l-2 15"/>' },
  { oficio: "Electricidad", nombre: "Ing. Víctor Pérez", personas: 2, pago: "$9,800 / semana", obra: "Casa Patio", estado: "En obra", calif: 4, icono: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>' },
  { oficio: "Plomería", nombre: "Hidráulica Medina", personas: 2, pago: "Por salida · $1,150", obra: "Disponible", estado: "Disponible", calif: 4, icono: '<path d="M4 4v6h10v10"/><path d="M14 20h6M10 4h-6"/><circle cx="14" cy="14" r="1"/>' },
  { oficio: "Herrería y cancelería", nombre: "Aluminios del Pacífico", personas: 3, pago: "Por proyecto", obra: "Casa Marco Verde", estado: "En obra", calif: 4, icono: '<rect x="4" y="3" width="16" height="18"/><path d="M12 3v18M4 12h16"/>' },
  { oficio: "Carpintería", nombre: "Taller Tzalam", personas: 4, pago: "Por proyecto", obra: "Disponible desde 15 ene", estado: "Disponible", calif: 5, icono: '<path d="M3 21 14 10M14 10l3-3 4 4-3 3zM6 18l-3-3"/>' },
];

export interface Proveedor { nombre: string; categoria: string; credito: string; entrega: string; compras: number; calif: number; }
export const PROVEEDORES: Proveedor[] = [
  ["Materiales del Valle", "Agregados y cementos", "30 días", "24 h", 2860000, 5],
  ["Aceros de Occidente", "Acero de refuerzo", "15 días", "48 h", 1940000, 4],
  ["Blockera La Joya", "Block y adocreto", "Contado", "24 h", 860000, 4],
  ["Piedras y Mármoles del Sur", "Piedra, mármol, cantera", "50% anticipo", "10 días", 1320000, 5],
  ["Pinturas y Recubrimientos Colima", "Pintura e impermeabilizantes", "30 días", "24 h", 740000, 5],
  ["Aluminios del Pacífico", "Cancelería y vidrio", "50% anticipo", "15 días", 1180000, 4],
  ["Eléctrica Industrial", "Material eléctrico", "30 días", "24 h", 630000, 4],
  ["Maderas Finas Tzalam", "Madera y tableros", "Contado", "7 días", 510000, 5],
].map(([nombre, categoria, credito, entrega, compras, calif]) => ({ nombre, categoria, credito, entrega, compras, calif })) as Proveedor[];

export interface Material { nombre: string; unidad: string; precio: number; variacion: number; proveedor: string; categoria: string; color: string; bodega: number; }
export const MATERIALES: Material[] = [
  ["Cemento gris CPC 30R", "Bulto 50 kg", 289, 2.1, "Materiales del Valle", "Obra negra", "#9A9A96", 180],
  ['Varilla corrugada 3/8"', "Pieza 12 m", 198, -1.4, "Aceros de Occidente", "Obra negra", "#6E6255", 420],
  ["Block hueco 15×20×40", "Pieza", 18.5, 0, "Blockera La Joya", "Obra negra", "#B9B6AF", 3200],
  ["Arena de río", "m³", 620, 3.0, "Materiales del Valle", "Obra negra", "#C9B48C", 12],
  ['Grava 3/4"', "m³", 680, 1.2, "Materiales del Valle", "Obra negra", "#8F8A80", 9],
  ["Concreto premezclado f'c 250", "m³", 2950, 1.8, "Materiales del Valle", "Obra negra", "#A7A6A1", 0],
  ["Piedra laja negra", "m²", 540, 0, "Piedras y Mármoles del Sur", "Acabados", "#2B2724", 36],
  ["Mármol travertino 60×120", "m²", 1180, 4.5, "Piedras y Mármoles del Sur", "Acabados", "#D9CDB8", 64],
  ["Pintura vinílica premium", "Cubeta 19 L", 2390, -2.0, "Pinturas y Recubrimientos Colima", "Acabados", "#F1EFEA", 22],
  ["Impermeabilizante acrílico 5 años", "Cubeta 19 L", 1890, 1.5, "Pinturas y Recubrimientos Colima", "Obra gris", "#C9463D", 15],
  ['Tablaroca 1/2"', "Hoja 1.22×2.44", 235, 0.8, "Materiales del Valle", "Obra gris", "#E9E6DF", 140],
  ["Cable THW cal. 12", "Rollo 100 m", 1450, -0.6, "Eléctrica Industrial", "Obra gris", "#C2483B", 18],
].map(([nombre, unidad, precio, variacion, proveedor, categoria, color, bodega]) => ({
  nombre, unidad, precio, variacion, proveedor, categoria, color, bodega,
})) as Material[];

export interface Comision { venta: string; asesor: string; valor: number; pct: number; estado: "Pagada" | "Pendiente" | "Anticipo"; }
export const COMISIONES: Comision[] = [
  ["Familia Ramírez", "Karla M.", 4150000, 3, "Pagada"],
  ["Grupo Ferrer", "Andrea V.", 5200000, 3, "Pagada"],
  ["Héctor y Ana Ruiz", "Karla M.", 3600000, 3, "Pendiente"],
  ["Daniel Castañeda", "Diego R.", 3300000, 3, "Pendiente"],
  ["Mariana López", "Andrea V.", 2450000, 3, "Pagada"],
  ["Sofía Delgado", "Diego R.", 1980000, 3, "Pagada"],
  ["Jorge Villaseñor", "Karla M.", 1350000, 4, "Pendiente"],
  ["Tomás Herrera", "Diego R.", 3300000, 1.5, "Anticipo"],
].map(([venta, asesor, valor, pct, estado]) => ({ venta, asesor, valor, pct, estado })) as Comision[];

export const AGENDA: [string, string, string][] = [
  ["09:00", "Visita de obra", "Casa Esquina · colado de losa"],
  ["11:30", "Visita a casa en venta", "Ana Beltrán · Casa Marco Verde"],
  ["13:00", "Proveedor", "Piedras y Mármoles · muestras de travertino"],
  ["17:00", "Recorrido de entrega", "Interior Piedra · Jorge Villaseñor"],
];

/** Calculadora de muro de block (materiales): piezas, cemento, arena y costo. */
export function calcularMuro(m2: number) {
  const area = Math.max(0, m2 || 0);
  const piezas = area * 12.5 * 1.05;
  const mortero = area * 0.022;
  const cemento = mortero * 7.5;
  const arena = mortero * 1.1;
  const precio = (n: string) => MATERIALES.find((m) => m.nombre.startsWith(n))?.precio ?? 0;
  const costo = piezas * precio("Block") + cemento * precio("Cemento") + arena * precio("Arena");
  return { piezas: Math.ceil(piezas), cemento: Math.ceil(cemento), arena: Number(arena.toFixed(1)), costo };
}
