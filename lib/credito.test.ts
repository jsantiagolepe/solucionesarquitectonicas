import { describe, expect, it } from "vitest";
import { mensualidad } from "./credito";

describe("mensualidad", () => {
  it("calcula enganche, crédito y pago fijo", () => {
    // 2,000,000 con 20% de enganche a 20 años al 10.5% anual
    const r = mensualidad(2_000_000, 20, 20);
    expect(r.enganche).toBe(400_000);
    expect(r.credito).toBe(1_600_000);
    expect(r.mensual).toBe(15_974);
  });

  it("más plazo, menor mensualidad", () => {
    expect(mensualidad(3_000_000, 20, 20).mensual).toBeLessThan(mensualidad(3_000_000, 20, 10).mensual);
  });

  it("tasa cero reparte el crédito en partes iguales", () => {
    expect(mensualidad(1_200_000, 0, 10, 0).mensual).toBe(10_000);
  });
});
