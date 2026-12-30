import { describe, expect, it } from "vitest";
import { casaVacia, validarCasa } from "./forms";
import { aplicarFicha, buscarFraccionamiento, leerFicha, SIN_MARCAS } from "./ficha";

const respuesta = {
  typeHouse: "Casa", city: "Colima", colony: "Residencial Albaterra", price: 3780000, rooms: 3, toilets: 2.5, m2build: 186.28, m2terrain: 144,
  lotFront: 8, lotDepth: 18, levels: 2, parking: 2, features: ["cocina integral", "Roof garden", "Estudio"], extras: ["Cisterna de 2,800 L", "Vista a los volcanes."],
};
const colonias = [{ city: "Colima", colony: "Albaterra" }, { city: "Villa de Álvarez", colony: "Punto Rioja" }];
const nada = { aMano: new Set<string>(), antes: SIN_MARCAS, colonias };

describe("leerFicha", () => {
  it("deja cada dato como se escribe en el formulario", () => {
    const f = leerFicha(respuesta);
    expect(f.campos).toEqual({
      levels: "2", price: "3780000", m2build: "186.28", m2terrain: "144", lotSize: "8 × 18", rooms: "3", toilets: "2.5", parking: "2",
      resume: "Cisterna de 2,800 L. Vista a los volcanes.",
    });
    expect(f.caracteristicas).toEqual(["Cocina integral", "Roof garden", "Estudio"]);
  });

  it("una respuesta rara no llena nada", () => {
    expect(Object.values(leerFicha(null).campos).every((v) => v === "")).toBe(true);
    expect(leerFicha({ lotFront: 8 }).campos.lotSize).toBe("");
  });

  it("el resumen no pasa del máximo del backend", () => {
    expect(leerFicha({ extras: Array.from({ length: 30 }, () => "a".repeat(290)) }).campos.resume.length).toBeLessThanOrEqual(3000);
  });
});

describe("aplicarFicha", () => {
  it("llena el formulario, marca lo que llenó y queda listo para publicar", () => {
    const { form, marcas, nuevo } = aplicarFicha(casaVacia(1), leerFicha(respuesta), nada);
    expect(form).toMatchObject({ city: "Colima", colony: "Albaterra", levels: "2", price: "3780000", lotSize: "8 × 18" });
    expect(marcas.campos.has("price") && marcas.campos.has("colony")).toBe(true);
    expect(nuevo).toBeNull();
    expect(validarCasa({ ...form, title: "Albaterra", code: "ALBA01", slug: "albaterra01", photos: ["https://x/a.jpg"] }).errores).toEqual([]);
  });

  it("respeta lo escrito a mano y cambia lo de la ficha anterior", () => {
    const uno = aplicarFicha({ ...casaVacia(1), rooms: "5", details: ["Alberca"] }, leerFicha(respuesta), { ...nada, aMano: new Set(["rooms"]) });
    expect(uno.form.rooms).toBe("5");
    expect(uno.marcas.campos.has("rooms")).toBe(false);
    const dos = aplicarFicha(uno.form, leerFicha({ price: 900000, features: ["Jardín"], city: "Colima", colony: "Fracc. Lomas Nuevas" }), { aMano: new Set(["rooms"]), antes: uno.marcas, colonias });
    expect(dos.form).toMatchObject({ rooms: "5", price: "900000", toilets: "", levels: "1", colony: "", details: ["Alberca", "Jardín"] });
    expect(dos.nuevo).toEqual({ city: "Colima", colony: "Lomas Nuevas" });
  });
});

it("reconoce el fraccionamiento solo si es claro", () => {
  expect(buscarFraccionamiento({ city: "", colony: "fracc. punto rioja" }, colonias)?.city).toBe("Villa de Álvarez");
  expect(buscarFraccionamiento({ city: "Colima", colony: "Punto Rioja" }, colonias)).toBeNull();
  expect(buscarFraccionamiento({ city: "", colony: "Rioja" }, colonias)).toBeNull();
});
