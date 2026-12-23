import { describe, expect, it } from "vitest";
import * as op from "./operacion";
import type { Compra, Obra, Oficial, Trabajador } from "./tipos";

const compra = (x: Partial<Compra>): Compra => ({ _id: "c", obraId: "A", proveedorId: null, date: "2026-12-23", material: "Cemento", unit: "Bulto", quantity: 1, unitPrice: 1, total: 1, folio: "", notes: "", ...x });
const ofi = (id: string, name: string, obraIds: string[], active = true) => ({ _id: id, name, obraIds, active }) as Oficial;
const obra = (id: string, resident = "") => ({ _id: id, resident }) as Obra;

describe("personal", () => {
  it("una persona en varias obras; las obras ya eliminadas no se mandan", () => {
    const t = { _id: "t", name: "Ramón", oficio: "Albañil", obraIds: ["A", "B", "Z"], active: true } as Trabajador;
    expect(op.trabajadorAForm(t, [obra("A"), obra("B")]).obraIds).toEqual(["A", "B"]);
    expect(op.personalDe("B", [t, { ...t, active: false }])).toHaveLength(1);
    expect(op.validarTrabajador(op.trabajadorVacio()).errores).toHaveLength(2);
  });
});

describe("compras", () => {
  it("valida y convierte", () => {
    const f = { ...op.compraVacia("2026-12-23", "A"), material: " Cemento  gris ", quantity: "10", unitPrice: "289.5" };
    expect(op.validarCompra(f).datos).toMatchObject({ obraId: "A", proveedorId: null, material: "Cemento gris", quantity: 10, unitPrice: 289.5 });
    expect(op.validarCompra(op.compraVacia("")).errores).toHaveLength(5);
    expect(op.validarCompra({ ...f, quantity: "0" }).errores).toHaveLength(1);
  });
  it("totales por obra y materiales conocidos con su último precio", () => {
    const cs = [compra({ total: 0.1, unitPrice: 300 }), compra({ total: 0.2, unitPrice: 280, material: "cemento" }), compra({ obraId: "B", total: 50, material: "Arena" })];
    expect(op.sumaCompras(cs)).toBe(50.3);
    expect(op.comprasPor(cs, "obraId")).toEqual([{ id: "B", total: 50, n: 1 }, { id: "A", total: 0.3, n: 2 }]);
    expect(op.materialesConocidos(cs).map((c) => [c.material, c.unitPrice])).toEqual([["Arena", 1], ["Cemento", 300]]);
    expect(op.totalCompra(3, 289.35)).toBe(868.05);
    expect(op.pesos(1234.5)).toBe("$1,234.50");
  });
  it("calculadora de muro", () => {
    expect(op.calcularMuro(120)).toMatchObject({ piezas: 1575, cemento: 20 });
    expect(op.calcularMuro(-5).piezas).toBe(0);
  });
});

describe("residente de obra", () => {
  const ana = ofi("1", "Arq. Ana", ["A"]), leo = ofi("2", "Arq. Leo", ["A", "B"]);
  it("reconoce al de la obra", () => {
    expect(op.residenteDe(obra("A", "Arq. Leo"), [ana, leo])?._id).toBe("2");
    expect(op.residenteDe(obra("A", "Otro nombre"), [ana, leo])?._id).toBe("1");
    expect(op.residenteDe(obra("C", "Arq. Ana"), [ana, leo])).toBeNull();
  });
  it("al cambiarlo, al nuevo se le agrega la obra y al anterior se le quita", () => {
    expect(op.cambiosResidente("B", "1", "2", [ana, leo])).toEqual([{ id: "1", obraIds: ["A", "B"] }, { id: "2", obraIds: ["A"] }]);
    expect(op.cambiosResidente("A", "1", "1", [ana, leo])).toEqual([]);
    expect(op.cambiosResidente("A", null, "1", [ana, leo])).toEqual([{ id: "1", obraIds: [] }]);
  });
  it("al guardar al residente, sus obras llevan su nombre sin pisar a otro", () => {
    const obras = [obra("A", "Arq. Ana"), obra("B", "Arq. Leo"), obra("C")];
    expect(op.cambiosObras(ana, { name: "Arq. Ana Ruiz", obraIds: ["A", "B", "C"] }, obras)).toEqual([{ id: "A", resident: "Arq. Ana Ruiz" }, { id: "C", resident: "Arq. Ana Ruiz" }]);
    expect(op.cambiosObras(ana, null, obras)).toEqual([{ id: "A", resident: "" }]);
    expect(op.cambiosObras(null, { name: "Arq. Eva", obraIds: ["C"] }, obras)).toEqual([{ id: "C", resident: "Arq. Eva" }]);
  });
});
