import { describe, expect, it } from "vitest";
import { altaDeCasa, identidadCasa, limpiarNumero, mostrarNumero, partirLote, prefijoCodigo, unirLote } from "./alta-casa";
import { SLUG_OK } from "./forms";

describe("nombre, código y dirección automáticos", () => {
  it("la primera de Punto Rioja", () => {
    expect(identidadCasa("Punto Rioja", [{ code: "AP-V-01", slug: "residencia-volados" }])).toEqual({ title: "Punto Rioja", code: "PURI01", slug: "puntorioja01" });
  });
  it("sigue el número más alto de los dos", () => {
    expect(identidadCasa("Punto Rioja", [{ code: "PURI01", slug: "puntorioja01" }, { code: "PURI03", slug: "puntorioja03" }])).toMatchObject({ code: "PURI04", slug: "puntorioja04" });
    // Otro fraccionamiento con las mismas iniciales no repite código.
    expect(identidadCasa("Puerta Rivera", [{ code: "PURI01", slug: "puntorioja01" }])).toMatchObject({ code: "PURI02", slug: "puertarivera02" });
  });
  it("acentos, palabras chicas y vacío", () => {
    expect(prefijoCodigo("Lomas de la Higuera")).toBe("LOHI");
    expect(prefijoCodigo("Altozano")).toBe("ALTO");
    const x = identidadCasa("Señorío de Álamos", []);
    expect(x?.slug).toBe("senoriodealamos01");
    expect(SLUG_OK.test(x!.slug)).toBe(true);
    expect(identidadCasa("  ", [])).toBeNull();
  });
  it("el alta viaja sin ellos: los pone el backend", () => {
    expect(altaDeCasa({ title: "Punto Rioja", code: "PURI01", slug: "puntorioja01", colony: "Punto Rioja", price: 1 })).toEqual({ colony: "Punto Rioja", price: 1 });
  });
});

describe("campos de números", () => {
  it("pesos: sin letras y con comas al mostrar", () => {
    expect(limpiarNumero("$4,850,000.00", "pesos")).toBe("4850000");
    expect(limpiarNumero("4.850.000", "pesos")).toBe("4850000");
    expect(limpiarNumero("abc", "pesos")).toBe("");
    expect(mostrarNumero("4850000", "pesos")).toBe("4,850,000");
    expect(mostrarNumero("850", "pesos")).toBe("850");
  });
  it("decimales y enteros", () => {
    expect(limpiarNumero("3,5", "decimal")).toBe("3.5");
    expect(limpiarNumero("3.", "decimal")).toBe("3.");
    expect(limpiarNumero("1,250.5 m²", "decimal")).toBe("1250.5");
    expect(limpiarNumero("1.2.3", "decimal")).toBe("1.23");
    expect(limpiarNumero("3a", "entero")).toBe("3");
  });
  it("frente y fondo", () => {
    expect(partirLote("12 × 25")).toEqual(["12", "25"]);
    expect(partirLote("7.5x20")).toEqual(["7.5", "20"]);
    expect(unirLote("12", "25")).toBe("12 × 25");
    expect(partirLote(unirLote("12", ""))).toEqual(["12", ""]);
    expect(partirLote(unirLote("", "25"))).toEqual(["", "25"]);
    expect(unirLote("", "")).toBe("");
  });
});
