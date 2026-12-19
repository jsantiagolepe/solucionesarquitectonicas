import { describe, expect, it } from "vitest";
import { CASAS, type Casa } from "@/data/casas";
import { SITE } from "@/data/site";
import { abs, casaJsonLd, itemListJsonLd } from "./seo";

describe("SEO", () => {
  it("abs no toca URLs absolutas (fotos de Cloudinary)", () => {
    expect(abs("/casas")).toBe(`${SITE.url}/casas`);
    expect(abs("https://res.cloudinary.com/x/image/upload/a.webp")).toBe("https://res.cloudinary.com/x/image/upload/a.webp");
  });

  it.each([
    ["disp", "https://schema.org/InStock"],
    ["pre", "https://schema.org/PreOrder"],
    ["sold", "https://schema.org/SoldOut"],
  ] as const)("disponibilidad de una casa %s", (st, availability) => {
    const casa: Casa = { ...CASAS[0], st };
    expect(JSON.stringify(casaJsonLd(casa))).toContain(availability);
  });

  it("las fotos de la casa quedan como URLs absolutas", () => {
    const casa: Casa = { ...CASAS[0], images: ["/img/obra-1.webp", "https://res.cloudinary.com/x/image/upload/a.webp"] };
    const json = JSON.stringify(casaJsonLd(casa));
    expect(json).toContain(`${SITE.url}/img/obra-1.webp`);
    expect(json).toContain("https://res.cloudinary.com/x/image/upload/a.webp");
  });

  it("lista de casas con posiciones", () => {
    const lista = itemListJsonLd(CASAS.slice(0, 2)) as { itemListElement: { position: number }[] };
    expect(lista.itemListElement.map((i) => i.position)).toEqual([1, 2]);
  });
});
