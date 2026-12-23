import { describe, expect, it } from "vitest";
import { ANCHO_LOGO, dentro, leerLogos, LOGOS_FABRICA, medidaLogo, POSICIONES, puntoDe } from "./logos";

describe("logos para las fotos", () => {
  it("sin backend usa los dos de fábrica", () => {
    const c = leerLogos(null);
    expect(c.conectado).toBe(false);
    expect(c.porDefecto).toBe(1);
    expect(c.logos.map((l) => l.url)).toEqual([LOGOS_FABRICA[1].url, LOGOS_FABRICA[2].url]);
  });

  it("el guardado gana; lo vacío vuelve al de fábrica", () => {
    const c = leerLogos({ porDefecto: 2, logos: [{ slot: 1, label: "", url: "" }, { slot: 2, label: "Blanco", url: "https://x/a.png" }] });
    expect(c).toMatchObject({ conectado: true, porDefecto: 2 });
    expect(c.logos[0]).toMatchObject({ label: LOGOS_FABRICA[1].label, propio: false });
    expect(c.logos[1]).toEqual({ slot: 2, label: "Blanco", url: "https://x/a.png", propio: true });
  });

  it("en cualquier posición y proporción el logo queda completo dentro de la foto", () => {
    for (const foto of [16 / 9, 4 / 3, 1, 3 / 4, 9 / 16]) for (const logo of [3, 1, 0.5]) for (const ancho of [0, ANCHO_LOGO, 2]) for (const [pos] of POSICIONES) {
      const m = medidaLogo(ancho, foto, logo);
      const p = puntoDe(pos, "foto-1", m, foto);
      expect(p.x - m.w / 2).toBeGreaterThanOrEqual(-1e-9);
      expect(p.x + m.w / 2).toBeLessThanOrEqual(1 + 1e-9);
      expect(p.y - m.h / 2).toBeGreaterThanOrEqual(-1e-9);
      expect(p.y + m.h / 2).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it("al arrastrar fuera se detiene en el borde", () => {
    const p = dentro({ x: 5, y: -5 }, { w: 0.2, h: 0.1 });
    expect(p.x).toBeCloseTo(0.9);
    expect(p.y).toBeCloseTo(0.05);
  });

  it("al azar: la misma foto siempre cae en el mismo lugar", () => {
    const m = medidaLogo(ANCHO_LOGO, 1.5, 3);
    expect(puntoDe("azar", "a", m, 1.5)).toEqual(puntoDe("azar", "a", m, 1.5));
  });
});
