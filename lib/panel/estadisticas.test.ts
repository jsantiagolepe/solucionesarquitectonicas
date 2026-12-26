import { describe, expect, it } from "vitest";
import { cambio, duracion, enlaceDe, etiqueta, fechaCorta, lugarDe, nombreDe, nombreDePublicacion, periodoDe, porciento, separarAcciones, topeDe } from "./estadisticas";

it("el periodo sale de la dirección; si no existe, 30 días", () => {
  expect(periodoDe("7")[0]).toBe(7);
  for (const raro of [undefined, "", "5000", ["7", "1"]]) expect(periodoDe(raro)[0]).toBe(30);
});

describe("nombres", () => {
  it("lo que se mide se lee en español", () => {
    expect(nombreDe("whatsapp")).toBe("WhatsApp");
    expect(nombreDe("menu_proyectos")).toBe("Proyectos");
    expect(nombreDe("menu_venta")).toBe("En venta");
    expect(nombreDe("/casas/*")).toBe("Fichas de casas");
    expect(nombreDe("/pagina-nueva")).toBe("/pagina-nueva");
    expect(nombreDe("ver_plano")).toBe("Ver plano");
  });

  it("ciudades: el estado si es de México, el país si no", () => {
    expect(lugarDe({ ciudad: "Manzanillo", estado: "COL", pais: "MX" })).toBe("Manzanillo, COL");
    expect(lugarDe({ ciudad: "Los Ángeles", estado: "CA", pais: "US" })).toBe("Los Ángeles, Estados Unidos");
    expect(lugarDe({ ciudad: "Colima", estado: null, pais: null })).toBe("Colima");
  });
});

it("menú aparte de los demás botones, de más a menos clics", () => {
  const f = (nombre: string, veces: number) => ({ nombre, veces, personas: 1 });
  const { menu, botones } = separarAcciones([f("menu_estudio", 1), f("whatsapp", 2), f("menu_venta", 5), f("proyecto", 9)]);
  expect(menu.map((a) => a.nombre)).toEqual(["menu_venta", "menu_estudio"]);
  expect(botones.map((a) => a.nombre)).toEqual(["proyecto", "whatsapp"]);
});

describe("enlaces de publicaciones", () => {
  it("lleva la red y el nombre, sin acentos ni espacios", () => {
    expect(enlaceDe("/", "facebook", "Punto Rioja Navidad")).toBe("https://www.solucionesenarquitectura.com/?utm_source=facebook&utm_campaign=punto-rioja-navidad");
    expect(enlaceDe("/casas/puntorioja01", "volante", " Señorío #2 ")).toBe("https://www.solucionesenarquitectura.com/casas/puntorioja01?utm_source=volante&utm_campaign=senorio-2");
    for (const vacio of ["", "  ", "¡!"]) expect(enlaceDe("/", "facebook", vacio)).toBeNull();
  });

  it("cabe en lo que acepta el backend (60) y se vuelve a leer bien", () => {
    const campana = new URL(enlaceDe("/", "facebook", "casa ".repeat(12))!).searchParams.get("utm_campaign")!;
    expect(campana.length).toBeLessThanOrEqual(60);
    expect(campana).not.toMatch(/-$/);
    expect(nombreDePublicacion("punto-rioja-navidad")).toBe("Punto rioja navidad");
  });

  it("la fecha es la de Colima", () => expect(fechaCorta("2026-12-26T05:00:00.000Z")).toBe("25 dic"));
});

describe("números", () => {
  it("cambio contra el periodo anterior", () => {
    expect(cambio(15, 10)).toEqual({ texto: "▲ 50%", tono: "up" });
    expect(cambio(5, 10)).toEqual({ texto: "▼ 50%", tono: "down" });
    expect(cambio(10, 10)).toEqual({ texto: "Igual", tono: "igual" });
    expect(cambio(10, 0)).toBeNull();
  });

  it("duración y porcentaje", () => {
    expect([0, 45, 60, 95].map(duracion)).toEqual(["—", "45 s", "1 min", "1 min 35 s"]);
    expect(porciento(1, 3)).toBe("33%");
    expect(porciento(1, 0)).toBe("0%");
  });

  it("el eje termina en un número redondo cuya mitad es entera", () => {
    expect([0, 1, 3, 5, 9, 12, 22, 45, 100, 130].map(topeDe)).toEqual([2, 2, 4, 6, 10, 20, 30, 50, 100, 200]);
  });

  it("fechas del eje sin brincarse un día", () => {
    expect(etiqueta("2026-12-26", "dia")).toBe("26 dic");
    expect(etiqueta("2026-12-26", "dia", true)).toBe("sábado, 26 de diciembre");
    expect(etiqueta("2026-12", "mes", true)).toBe("diciembre de 2026");
    expect(etiqueta("09", "hora", true)).toBe("De 9:00 a 10:00");
  });
});
