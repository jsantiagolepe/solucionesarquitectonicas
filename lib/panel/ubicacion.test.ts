import { describe, expect, it } from "vitest";
import { esLinkCorto, leerCoordenadas, ubicacionAForm, validarUbicacion } from "./ubicacion";

const base = { latitude: "19.2845", longitude: "-103.7012", radius: "", boundary: "", geoVerified: true };

describe("ubicación de fraccionamientos", () => {
  it("lee el par que copia Google Maps y los links largos", () => {
    expect(leerCoordenadas("19.2433, -103.7250")).toEqual(["19.2433", "-103.7250"]);
    expect(leerCoordenadas("https://www.google.com/maps/place/X/@19.1,-103.1,15z/data=!3d19.2715084!4d-103.7146078")).toEqual(["19.2715084", "-103.7146078"]);
    expect(leerCoordenadas("https://www.google.com/maps/search/?api=1&query=19.24%2C-103.72")).toEqual(["19.24", "-103.72"]);
    expect(leerCoordenadas("https://www.google.com/maps/@19.24,-103.72,15z")).toEqual(["19.24", "-103.72"]);
    expect(leerCoordenadas("19.2433")).toBeNull();
    expect(leerCoordenadas("https://www.google.com/maps/place/Punto+Rioja")).toBeNull();
  });

  it("solo reconoce links cortos de Google", () => {
    expect(esLinkCorto("https://maps.app.goo.gl/AbC123?g_st=ic")).toBe(true);
    expect(esLinkCorto("https://maps.app.goo.gl.malo.com/x")).toBe(false);
  });

  it("valida y pone el radio de siempre", () => {
    expect(validarUbicacion(base).datos).toEqual({ latitude: 19.2845, longitude: -103.7012, radius: 300, boundary: [], geoSource: "manual", geoVerified: true });
    expect(validarUbicacion({ ...base, longitude: "" }).errores).toHaveLength(1);
    expect(validarUbicacion({ ...base, latitude: "120" }).errores).toHaveLength(1);
    expect(validarUbicacion({ ...base, latitude: "abc" }).errores).toHaveLength(1);
    expect(validarUbicacion({ ...base, radius: "0" }).errores).toHaveLength(1);
  });

  it("todo vacío quita la ubicación", () => {
    expect(validarUbicacion({ ...base, latitude: "", longitude: "" }).datos).toMatchObject({ latitude: null, longitude: null, radius: null, geoVerified: false });
  });

  it("contorno: mínimo 3 puntos; sin centro, lo calcula", () => {
    expect(validarUbicacion({ ...base, boundary: "19.1, -103.1\n19.2, -103.2" }).errores).toHaveLength(1);
    expect(validarUbicacion({ ...base, boundary: "hola" }).errores.length).toBeGreaterThan(0);
    const { datos } = validarUbicacion({ ...base, latitude: "", longitude: "", boundary: "19.0, -103.0\n19.2, -103.0\n19.2, -103.2" });
    expect(datos).toMatchObject({ latitude: 19.1, longitude: -103.1, radius: 300 });
    expect(ubicacionAForm({ city: "Colima", colony: "X", ...datos }).boundary).toBe("19, -103\n19.2, -103\n19.2, -103.2");
  });
});
