import { describe, expect, it } from "vitest";
import { LEGAL } from "./site";

// La ley y Google piden datos reales en /privacidad: que no se publique a medias.
describe("datos legales", () => {
  it("el responsable, el domicilio y el correo son reales", () => {
    for (const dato of [LEGAL.responsable, LEGAL.domicilio, LEGAL.email]) {
      expect(dato).not.toMatch(/pendiente|ejemplo/i);
      expect(dato.length).toBeGreaterThan(5);
    }
    expect(LEGAL.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });
});
