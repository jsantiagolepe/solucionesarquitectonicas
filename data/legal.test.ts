import { describe, expect, it } from "vitest";
import { LEGAL, SITE, TELEFONO, waLink } from "./site";
import { orgJsonLd } from "@/lib/seo";

it("el nombre del negocio va completo y sin el aP", () => {
  expect(SITE.name).toBe("Soluciones en arquitectura e inmobiliaria");
});

describe("contacto", () => {
  it("Facebook lleva a su página y Google recibe el horario", () => {
    expect(SITE.facebook).toMatch(/^https:\/\/www\.facebook\.com\/[\w.]+$/);
    const [semana, sabado] = orgJsonLd().openingHoursSpecification;
    expect(semana).toMatchObject({ opens: "09:00", closes: "18:00" });
    expect(semana.dayOfWeek).toHaveLength(5);
    expect(sabado).toMatchObject({ dayOfWeek: ["Saturday"], opens: "09:00", closes: "14:00" });
  });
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
