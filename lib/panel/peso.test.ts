import { describe, expect, it } from "vitest";
import { ahorro, enMB, yaEsLigera } from "./peso";

const MB = 1024 * 1024;
describe("peso de las fotos", () => {
  it("solo pasa tal cual la que cabe en peso Y en tamaño", () => {
    expect(yaEsLigera(0.8 * MB, 2048, 1365)).toBe(true);
    expect(yaEsLigera(15 * MB, 2048, 1365)).toBe(false);
    expect(yaEsLigera(0.8 * MB, 8256, 5504)).toBe(false);
    expect(yaEsLigera(0.8 * MB, 1707, 2560)).toBe(true);
  });
  it("textos", () => {
    expect(enMB(18.4 * MB)).toBe("18.4 MB");
    expect(enMB(40 * 1024)).toBe("40 KB");
    expect(ahorro({ fotos: 3, antes: 45 * MB, ahora: 2.9 * MB })).toBe("3 fotos subidas: de 45.0 MB a 2.9 MB. Falta guardar la casa.");
    expect(ahorro({ fotos: 1, antes: 1000, ahora: 200000 })).toMatch(/^1 foto subida \(/);
  });
});
