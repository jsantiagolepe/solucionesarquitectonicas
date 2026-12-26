import { describe, expect, it } from "vitest";
import { NAV, navActivo } from "./nav";

describe("menú del panel", () => {
  it("primero el estudio, luego operación, casas en venta y configuración", () => {
    expect(NAV.map((g) => g.label)).toEqual(["Estudio", "Operación", "Casas en venta", "Configuración"]);
  });

  it("obras (estudio) y casas en venta están separadas", () => {
    const grupo = (href: string) => NAV.find((g) => g.items.some((i) => i.href === href))?.label;
    expect(grupo("/admin/obras")).toBe("Estudio");
    expect(grupo("/admin/casas")).toBe("Casas en venta");
  });

  it("marca la ruta más específica", () => {
    expect(navActivo("/admin")).toBe("/admin");
    expect(navActivo("/admin/resumen")).toBeNull(); // sigue abriendo, pero ya no está en el menú
    expect(navActivo("/admin/casas")).toBe("/admin/casas");
    expect(navActivo("/admin/casas/nueva")).toBe("/admin/casas/nueva");
    expect(navActivo("/admin/casas/6ad03583e0b2b55e60e8184d")).toBe("/admin/casas");
    expect(navActivo("/admin/buscar")).toBeNull();
  });

  it("casas en venta: sin embudo ni comisiones, y con la configuración de logos", () => {
    const hrefs = NAV.find((g) => g.label === "Casas en venta")?.items.map((i) => i.href);
    expect(hrefs).not.toContain("/admin/embudo");
    expect(hrefs).not.toContain("/admin/comisiones");
    expect(hrefs).toContain("/admin/casas/configuracion");
    expect(navActivo("/admin/casas/configuracion")).toBe("/admin/casas/configuracion");
  });

  it("lo primero es el tablero de tareas; Resumen ya no está en el menú", () => {
    expect(NAV[0].items.slice(0, 2).map((i) => i.label)).toEqual(["Tablero", "Obras"]);
  });

  it("Estadísticas está en Estudio", () => {
    expect(NAV[0].items.map((i) => i.href)).toContain("/admin/estadisticas");
    expect(navActivo("/admin/estadisticas")).toBe("/admin/estadisticas");
  });

  it("Multimedia está en Estudio", () => {
    expect(NAV[0].items.map((i) => i.href)).toContain("/admin/multimedia");
    expect(navActivo("/admin/multimedia")).toBe("/admin/multimedia");
  });

  it("hrefs únicos", () => {
    const hrefs = NAV.flatMap((g) => g.items.map((i) => i.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

});
