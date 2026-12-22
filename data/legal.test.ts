import { describe, expect, it } from "vitest";
import { LEGAL, SITE, TELEFONO, waLink } from "./site";

describe("contacto", () => {
  it("el WhatsApp es un número real de México y abre el chat", () => {
    expect(SITE.whatsapp).toMatch(/^52[1-9]\d{9}$/);
    expect(TELEFONO).toMatch(/^\d{3} \d{3} \d{4}$/);
    expect(waLink("Hola, ¿qué tal?")).toBe(`https://wa.me/${SITE.whatsapp}?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F`);
  });
});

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
