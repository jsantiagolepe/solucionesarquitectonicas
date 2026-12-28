import { describe, expect, it } from "vitest";
import { amuebladoListo, faltantes, ponerEn, seguirFotos, type FotoAmueblada } from "./amueblado";

const sala: FotoAmueblada = { photo: "a", espacio: "sala", minimalista: "a-min", contemporaneo: "a-con" };

describe("muebles virtuales", () => {
  it("la página solo enseña fotos que la casa tiene y con algún estilo", () => {
    expect(amuebladoListo([sala, { photo: "borrada", espacio: "sala", minimalista: "x" }, { photo: "b", espacio: "cocina" }], ["a", "b"])).toEqual([sala]);
    expect(amuebladoListo([{ photo: "a", espacio: "alberca" as never, minimalista: "x" }], ["a"])).toEqual([]);
    expect(amuebladoListo(undefined, ["a"])).toEqual([]);
  });

  it("descarta imágenes que la página no puede mostrar", () => {
    expect(amuebladoListo([sala], ["a"], (s) => s === "a-min")).toEqual([{ photo: "a", espacio: "sala", minimalista: "a-min" }]);
  });

  it("al ponerle logo a la foto, sus muebles la siguen; al ordenar o quitar, no cambia nada", () => {
    expect(seguirFotos(["a", "b"], ["a2", "b"], [sala])[0].photo).toBe("a2");
    expect(seguirFotos(["a", "b"], ["b", "a"], [sala])).toEqual([sala]);
    expect(seguirFotos(["a", "b"], ["b"], [sala])).toEqual([sala]);
  });

  it("agrega o cambia una foto", () => {
    expect(ponerEn([], "b", { espacio: "cocina" })).toEqual([{ photo: "b", espacio: "cocina" }]);
    expect(ponerEn([sala], "a", { minimalista: undefined })[0]).toMatchObject({ contemporaneo: "a-con", minimalista: undefined });
  });

  it("faltantes: solo los estilos que no están, de fotos que siguen en la casa", () => {
    const cocina: FotoAmueblada = { photo: "b", espacio: "cocina", minimalista: "b-min" };
    expect(faltantes([sala, cocina, { photo: "z", espacio: "sala" }], ["a", "b"])).toEqual([{ photo: "b", espacio: "cocina", estilo: "contemporaneo" }]);
  });
});
