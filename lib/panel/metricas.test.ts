import { describe, expect, it } from "vitest";
import { alertas, corto, enVenta, iniciales, margen, obrasActivas, sobreEjercida } from "./metricas";
import type { Casa, Modelo, Obra } from "./tipos";

const obra = (o: Partial<Obra>): Obra => ({ _id: "o", slug: "o", title: "Obra", stage: "Obra gris", progress: 50, budget: 1000, spent: 400, ...o });
const casa = (c: Partial<Casa>): Casa => ({ _id: "c", code: "AP-V-01", slug: "c", title: "Casa", saleStatus: "disponible", price: 1, photos: ["a", "b", "c"], ...c });

describe("métricas del tablero", () => {
  it("separa obras activas y casas a la venta", () => {
    expect(obrasActivas([obra({}), obra({ stage: "Entregada" })])).toHaveLength(1);
    expect(enVenta([casa({}), casa({ saleStatus: "preventa" }), casa({ saleStatus: "vendida" }), casa({ saleStatus: "apartada" })])).toHaveLength(2);
  });

  it("sobre-ejercida: gasta más de 5 puntos sobre su avance", () => {
    expect(sobreEjercida(obra({ progress: 50, spent: 560 }))).toBe(true);
    expect(sobreEjercida(obra({ progress: 50, spent: 540 }))).toBe(false);
    expect(sobreEjercida(obra({ budget: 0, spent: 10 }))).toBe(false);
  });

  it("margen", () => {
    expect(margen(100, 75)).toBe(0.25);
    expect(margen(0, 10)).toBe(0);
  });

  it("los avisos salen de los datos reales", () => {
    const a = alertas(
      [obra({ title: "Casa Esquina", progress: 30, spent: 500 }), obra({ title: "Interior Piedra", progress: 93, spent: 870 }), obra({ title: "Vieja", stage: "Entregada", progress: 100 })],
      [casa({ title: "Casa Esquina", saleStatus: "apartada" }), casa({ _id: "c2", title: "Casa Patio", photos: ["a"] })],
      [{ _id: "m", slug: "m", title: "Modelo Caro", price: 100, cost: 90 } as Modelo],
    );
    const textos = a.map((x) => x.texto).join(" | ");
    expect(textos).toContain("Casa Esquina lleva 50% del presupuesto");
    expect(textos).toContain("Interior Piedra está al 93%");
    expect(textos).toContain("apartada");
    expect(textos).toContain("Casa Patio tiene 1 foto(s)");
    expect(textos).toContain("Modelo Caro deja 10% de margen");
    expect(textos).not.toContain("Vieja");
    expect(a.find((x) => x.texto.includes("Casa Patio"))?.href).toBe("/admin/casas/c2");
  });

  it("formatos", () => {
    expect(corto(4850000)).toBe("$4.9 M");
    expect(corto(724000)).toBe("$724 k");
    expect(iniciales("Familia Ramírez")).toBe("FR");
    expect(iniciales("Julio Alberto Santiago")).toBe("JA");
  });
});
