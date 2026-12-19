import { describe, expect, it } from "vitest";
import { CASAS } from "@/data/casas";
import { aLaVenta, pasaFiltro } from "./filtros";

describe("filtros de casas", () => {
  const de = (st: string) => CASAS.find((c) => c.st === st)!;

  it("Todas muestra todo", () => {
    expect(CASAS.every((c) => pasaFiltro(c, "all"))).toBe(true);
  });

  it("Vendidas incluye las apartadas", () => {
    expect(pasaFiltro(de("sold"), "sold")).toBe(true);
    expect(pasaFiltro(de("res"), "sold")).toBe(true);
    expect(pasaFiltro(de("disp"), "sold")).toBe(false);
  });

  it("a la venta = disponibles + preventa", () => {
    expect(aLaVenta(CASAS).map((c) => c.st).sort()).toEqual(["disp", "disp", "pre", "pre"]);
  });
});
