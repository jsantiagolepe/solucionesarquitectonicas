import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AMUEBLADO } from "./amueblado";
import { CASAS } from "./casas";
import { HERO, PROYECTOS } from "./proyectos";

// Los datos locales son el respaldo de la web: deben estar completos.
describe("datos locales de respaldo", () => {
  const publico = join(__dirname, "..", "public");
  const unicos = (xs: string[]) => new Set(xs).size === xs.length;

  it("slugs y códigos únicos", () => {
    expect(unicos(CASAS.map((c) => c.slug))).toBe(true);
    expect(unicos(CASAS.map((c) => c.code))).toBe(true);
    expect(unicos(PROYECTOS.map((p) => p.slug))).toBe(true);
  });

  it("toda foto referida existe en public/img", () => {
    const fotos = [...CASAS.flatMap((c) => c.images), ...PROYECTOS.flatMap((p) => p.images), ...HERO.map((h) => h.img), ...AMUEBLADO.flatMap((f) => [f.minimalista, f.contemporaneo]).filter((f) => f !== undefined)];
    expect(fotos.filter((f) => !existsSync(join(publico, f)))).toEqual([]);
  });

  it("slugs válidos para URL", () => {
    for (const slug of [...CASAS, ...PROYECTOS].map((x) => x.slug)) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });
});
