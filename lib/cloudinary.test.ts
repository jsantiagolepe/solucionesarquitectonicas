import { describe, expect, it } from "vitest";
import { cld } from "./cloudinary";

describe("cld", () => {
  const base = "https://res.cloudinary.com/demo/image/upload";

  it("agrega formato, calidad y ancho a una foto de Cloudinary", () => {
    expect(cld(`${base}/v1/solucionesarquitectonicas/fotos/obra-1.webp`, 1200)).toBe(
      `${base}/f_auto,q_auto,c_limit,w_1200/v1/solucionesarquitectonicas/fotos/obra-1.webp`,
    );
  });

  it("no duplica si ya trae transformación", () => {
    const url = `${base}/w_300/v1/a.webp`;
    expect(cld(url, 1200)).toBe(url);
  });

  it("deja igual las locales y las de otros sitios", () => {
    expect(cld("/img/obra-1.webp", 1200)).toBe("/img/obra-1.webp");
    expect(cld("https://example.com/image/upload/a.jpg", 1200)).toBe("https://example.com/image/upload/a.jpg");
  });
});
