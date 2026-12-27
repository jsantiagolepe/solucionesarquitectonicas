import { describe, expect, it } from "vitest";
import { cuantas, filtrarPalabras, leerPalabras, listaComoTexto, pedirReel } from "./palabras";

const indice = {
  revisado: "2026-12-27",
  temas: [
    { id: "cocinas", tema: "Cocinas", nivel: "medio", nota: "Nota", hashtag: "#CocinasIntegrales", ideas: ["¿Con isla o con barra?"], palabras: [
      { frase: "cocinas integrales colima", en: ["Google", "YouTube"], posts: [5, 30] }, { frase: "cocinas modernas con isla", en: ["YouTube"] }, { frase: "cocinas pequeñas", en: ["Google"] },
    ] },
    { id: "banos", tema: "Baños", nivel: "enorme", palabras: [{ frase: "remodelar baño", posts: [16] }, null, { frase: " " }] },
    null, { nota: "sin nombre" },
  ],
};
const reels = [{ clave: "reel-05", post: 5 }, { clave: "reel-10", palabras: ["Cocinas pequenas"] }, null];

describe("palabras clave", () => {
  it("marca en qué posts y reels ya se usó cada frase, e ignora lo mal escrito", () => {
    const { revisado, temas } = leerPalabras(indice, reels);
    expect(revisado).toBe("2026-12-27");
    expect(temas.map((t) => [t.tema, t.nivel])).toEqual([["Cocinas", "medio"], ["Baños", "bajo"]]);
    expect(temas[0].palabras.map((p) => [p.usos, p.youtube])).toEqual([[["Post 5, 30", "Reel 5"], true], [[], true], [["Reel 10"], false]]);
    expect(temas[1].palabras).toHaveLength(1);
    expect(leerPalabras({ error: "x" }, "x")).toEqual({ revisado: "", temas: [] });
    expect(leerPalabras(null, undefined).temas).toEqual([]);
  });

  it("busca sin acentos ni orden, también por tema, y separa las que faltan", () => {
    const { temas } = leerPalabras(indice, reels);
    const ve = (q: string, sin = false) => filtrarPalabras(temas, q, sin).flatMap((t) => t.palabras.map((p) => p.frase));
    expect(ve("PEQUENAS cocina")).toEqual(["cocinas pequeñas"]);
    expect(ve("banos")).toEqual(["remodelar baño"]);
    expect(ve("", true)).toEqual(["cocinas modernas con isla"]);
    expect(ve("alberca")).toEqual([]);
    expect(cuantas(temas)).toBe(4);
  });

  it("arma el encargo del reel con las frases sin usar primero", () => {
    const { temas } = leerPalabras(indice, reels);
    const t = pedirReel(temas[0], temas[0].ideas[0]);
    expect(t).toContain("Tema: Cocinas\nIdea: ¿Con isla o con barra?");
    expect(t.indexOf("con isla\n")).toBeLessThan(t.indexOf("integrales colima"));
    expect(t).toContain("#CocinasIntegrales");
    expect(t).toContain("rama posts-facebook");
  });

  it("copia toda la lista", () => {
    expect(listaComoTexto(leerPalabras(indice, []).temas)).toBe("COCINAS (se busca)\n- cocinas integrales colima [Post 5, 30]\n- cocinas modernas con isla\n- cocinas pequeñas\n\nBAÑOS (poco en colima)\n- remodelar baño [Post 16]");
  });
});
