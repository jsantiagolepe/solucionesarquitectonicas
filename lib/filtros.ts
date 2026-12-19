import type { Casa } from "@/data/casas";

export const FILTROS = [
  ["all", "Todas"],
  ["disp", "Disponibles"],
  ["pre", "Preventa"],
  ["sold", "Vendidas"],
] as const;

export type Filtro = (typeof FILTROS)[number][0];

/** "Vendidas" incluye las apartadas: ya no están a la venta. */
export const pasaFiltro = (c: Casa, f: Filtro) => f === "all" || c.st === f || (f === "sold" && c.st === "res");

export const aLaVenta = (casas: Casa[]) => casas.filter((c) => c.st === "disp" || c.st === "pre");
