import { describe, expect, it } from "vitest";
import {
  casaAForm, casaVacia, mover, numero, obraAForm, obraVacia, slugify,
  validarCasa, validarModelo, validarObra, validarProyecto, modeloVacio, proyectoVacio,
} from "./forms";
import type { Casa } from "./tipos";

describe("ayudas de formularios", () => {
  it("slugify quita acentos, ñ y símbolos", () => {
    expect(slugify("Casa Marco Verde")).toBe("casa-marco-verde");
    expect(slugify("  Cocina · Comedor  ")).toBe("cocina-comedor");
    expect(slugify("Señorío de Álamos #2")).toBe("senorio-de-alamos-2");
    expect(slugify("x".repeat(100))).toHaveLength(80);
  });

  it("numero entiende pesos con comas y signos", () => {
    expect(numero("$4,850,000")).toBe(4850000);
    expect(numero(" 2.5 ")).toBe(2.5);
    expect(numero("")).toBeUndefined();
    expect(numero("abc")).toBeUndefined();
  });

  it("mover reordena sin mutar", () => {
    const a = ["a", "b", "c"];
    expect(mover(a, 2, 0)).toEqual(["c", "a", "b"]);
    expect(a).toEqual(["a", "b", "c"]);
    expect(mover(a, 0, 9)).toBe(a);
  });
});

describe("validarCasa", () => {
  const llena = () => ({
    ...casaVacia(7),
    code: "AP-V-07",
    title: "Casa Nueva",
    price: "2,500,000",
    rooms: "3",
    toilets: "2.5",
    photos: ["https://res.cloudinary.com/x/image/upload/a.jpg"],
  });

  it("arma el cuerpo para la API con números", () => {
    const { datos, errores } = validarCasa(llena());
    expect(errores).toEqual([]);
    expect(datos).toMatchObject({ title: "Casa Nueva", slug: "casa-nueva", code: "AP-V-07", price: 2500000, rooms: 3, toilets: 2.5, levels: 1, oldPrice: 0, delivery: "", status: true, order: 7 });
  });

  it("precio anterior y entrega solo en preventa", () => {
    const f = { ...llena(), saleStatus: "preventa" as const, oldPrice: "2700000", delivery: "dic 2027" };
    expect(validarCasa(f).datos).toMatchObject({ oldPrice: 2700000, delivery: "dic 2027" });
    expect(validarCasa({ ...f, saleStatus: "disponible" }).datos).toMatchObject({ oldPrice: 0, delivery: "" });
    expect(validarCasa({ ...f, oldPrice: "2000000" }).errores).toContain("El precio anterior debe ser mayor que el actual.");
  });

  it("explica qué falta", () => {
    const { datos, errores } = validarCasa(casaVacia(1));
    expect(datos).toBeUndefined();
    expect(errores).toEqual(expect.arrayContaining(["Escribe el nombre de la casa.", "Falta el código.", "Agrega al menos una foto."]));
    expect(validarCasa({ ...llena(), price: "2500000.50" }).errores).toContain("Escribe el precio en pesos, sin centavos.");
    expect(validarCasa({ ...llena(), slug: "Mal Slug" }).errores[0]).toMatch(/slug/);
  });

  it("con fraccionamiento ya no manda el texto de la zona; sin él lo conserva", () => {
    expect(validarCasa({ ...llena(), zone: "Zona norte", colony: "Punto Rioja", city: "Colima" }).datos).toMatchObject({ zone: "", colony: "Punto Rioja", city: "Colima" });
    const vieja = validarCasa({ ...llena(), zone: "Zona norte" }).datos;
    expect(vieja).toMatchObject({ zone: "Zona norte", colony: "" });
    expect(vieja).not.toHaveProperty("city");
  });

  it("muebles virtuales: solo viajan si hay, o para borrar los que ya estaban", () => {
    const foto = llena().photos[0];
    const muebles = [{ photo: foto, espacio: "sala" as const, minimalista: "https://res.cloudinary.com/x/image/upload/m.jpg" }];
    expect(validarCasa({ ...llena(), amueblado: muebles }).datos).toMatchObject({ amueblado: muebles });
    expect(validarCasa({ ...llena(), amueblado: [{ photo: foto, espacio: "sala" }] }).datos).not.toHaveProperty("amueblado");
    expect(validarCasa({ ...llena(), teniaMuebles: true }).datos).toMatchObject({ amueblado: [] });
  });

  it("terreno: frente y fondo juntos", () => {
    expect(validarCasa({ ...llena(), lotSize: "12 × 25" }).datos).toMatchObject({ lotSize: "12 × 25" });
    expect(validarCasa({ ...llena(), lotSize: "12 ×" }).errores).toHaveLength(1);
  });

  it("ida y vuelta desde una casa del backend", () => {
    const casa: Casa = { _id: "x", code: "AP-V-03", slug: "casa-volado", title: "Casa Volado", saleStatus: "preventa", price: 3420000, oldPrice: 3600000, delivery: "dic 2027", rooms: 3, toilets: 3.5, photos: ["https://x/a.jpg"], details: ["Terraza"], levels: 2 };
    expect(validarCasa(casaAForm(casa)).datos).toMatchObject({ code: "AP-V-03", slug: "casa-volado", price: 3420000, oldPrice: 3600000, levels: 2, details: ["Terraza"] });
  });
});

describe("obras, modelos y proyectos", () => {
  it("obra: avance 0-100 y montos", () => {
    const f = { ...obraVacia(1), title: "Residencia Blanca", progress: "72", budget: "4,150,000", spent: "2780000", contract: "ap-2026-014" };
    expect(validarObra(f).datos).toMatchObject({ slug: "residencia-blanca", progress: 72, budget: 4150000, spent: 2780000, contract: "AP-2026-014", stage: "Proyecto" });
    expect(validarObra({ ...f, progress: "120" }).errores).toContain("El avance va de 0 a 100 %.");
    expect(validarObra({ ...f, title: "" }).errores).toContain("Escribe el nombre de la obra.");
  });

  it("obra: su punto en el mapa se pone, se quita y se revisa", () => {
    const f = { ...obraVacia(1), title: "Casa Alba" };
    expect(validarObra(f).datos).toMatchObject({ lat: null, lng: null });
    expect(validarObra({ ...f, punto: "19.264293, -103.702488" }).datos).toMatchObject({ lat: 19.264293, lng: -103.702488 });
    expect(validarObra({ ...f, punto: "por el parque" }).errores[0]).toContain("Google Maps");
    expect(obraAForm({ _id: "x", slug: "a", title: "A", stage: "Proyecto", progress: 0, budget: 0, spent: 0, lat: 19.26, lng: -103.7 }).punto).toBe("19.26, -103.7");
  });

  it("modelo: precio y costo", () => {
    const f = { ...modeloVacio(1), title: "Modelo Volado", price: "3600000", cost: "2700000", toilets: "3.5" };
    expect(validarModelo(f).datos).toMatchObject({ slug: "modelo-volado", price: 3600000, cost: 2700000, toilets: 3.5 });
    expect(validarModelo({ ...f, cost: "-1" }).errores).toContain("Los montos no pueden ser negativos.");
  });

  it("proyecto: necesita foto", () => {
    const f = { ...proyectoVacio(1), title: "Casa Jardín" };
    expect(validarProyecto(f).errores).toContain("Agrega al menos una foto.");
    expect(validarProyecto({ ...f, photos: ["https://x/a.jpg"], hero: true }).datos).toMatchObject({ slug: "casa-jardin", hero: true, category: "render" });
  });
});
