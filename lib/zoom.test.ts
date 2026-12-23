import { describe, expect, it } from "vitest";
import { acercar, acotar, INICIO, ZOOM_MAX } from "./zoom";

const m = { foto: { w: 1000, h: 600 }, caja: { w: 1000, h: 800 } };
describe("zoom de la foto", () => {
  it("el punto tocado se queda en su lugar", () => {
    const p = { x: 200, y: 50 };
    const v = acercar(INICIO, 2, p, m);
    expect((p.x - v.x) / v.k).toBeCloseTo(200);
    expect((p.y - v.y) / v.k).toBeCloseTo(50);
  });
  it("no pasa de los límites ni se sale de la orilla", () => {
    expect(acercar(INICIO, 50, { x: 0, y: 0 }, m).k).toBe(ZOOM_MAX);
    expect(acotar({ k: 2, x: 9999, y: -9999 }, m)).toEqual({ k: 2, x: 500, y: -200 });
  });
  it("al alejar por completo vuelve al centro", () => {
    expect(acercar({ k: 3, x: 400, y: 100 }, 0.5, { x: 300, y: 20 }, m)).toEqual(INICIO);
  });
});
