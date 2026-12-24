import { describe, expect, it } from "vitest";
import type { Avance } from "@/lib/panel/tipos";
import { brecha, dondeSeTomo, fechaHora, fotosDe, fotosRecientes, relativo, semanaDeObra } from "./bitacora";
import { fotosPorPartida, partidaDe, partidasDeObra } from "./bitacora";
import { antiguedad, subirAvance, tomaDe } from "./subida";

const ahora = new Date("2026-12-19T18:00:00Z").getTime();
const foto = (tomadaEn: string | null, subidaEn: string) => ({ url: "u", tomadaEn, origen: "exif" as const, subidaEn });

describe("bitácora", () => {
  it("fecha y hora en hora de Colima", () => {
    expect(fechaHora("2026-12-18T16:42:00Z")).toBe("18 dic, 10:42");
    expect(fechaHora(null)).toBe("—");
  });

  it("tiempo relativo", () => {
    expect(relativo("2026-12-19T17:55:00Z", ahora)).toBe("hace 5 min");
    expect(relativo("2026-12-19T15:00:00Z", ahora)).toBe("hace 3 h");
    expect(relativo("2026-12-18T10:00:00Z", ahora)).toBe("ayer");
    expect(relativo("2026-12-15T10:00:00Z", ahora)).toBe("hace 4 días");
    expect(relativo(null, ahora)).toBe("nunca");
  });

  it("dónde se tomó", () => {
    const lugar = { lat: 19.26, lng: -103.7, precision: 10 };
    expect(dondeSeTomo({})).toEqual({ texto: "Sin ubicación", alerta: false });
    expect(dondeSeTomo({ lugar, metros: 40, enObra: true }).texto).toBe("En la obra");
    expect(dondeSeTomo({ lugar, metros: 1240, enObra: false })).toEqual({ texto: "A 1.2 km de la obra", alerta: true });
    expect(dondeSeTomo({ lugar, metros: null, enObra: null }).texto).toBe("Con ubicación");
    expect(dondeSeTomo({ lugar: { ...lugar, precision: 5000 }, metros: null }).texto).toBe("Ubicación aproximada");
  });

  it("brecha entre la toma y la subida", () => {
    expect(brecha(foto("2026-12-18T16:42:00Z", "2026-12-18T16:51:00Z"))).toEqual({ texto: "Subida 9 min después", alerta: false });
    expect(brecha(foto("2026-12-18T16:42:00Z", "2026-12-18T16:42:20Z")).texto).toBe("Subida al momento");
    expect(brecha(foto("2026-12-15T16:00:00Z", "2026-12-18T16:00:00Z"))).toEqual({ texto: "Tomada 3 días antes de subirla", alerta: true });
    expect(brecha(foto(null, "2026-12-18T16:00:00Z"))).toEqual({ texto: "Sin fecha de toma", alerta: true });
  });

  it("semana de obra", () => {
    expect(semanaDeObra("2026-12-18T16:42:00Z", "2026-05-04")).toBe(33);
    expect(semanaDeObra("2026-05-04T12:00:00Z", "2026-05-04")).toBe(1);
    expect(semanaDeObra("2026-01-01T00:00:00Z", "2026-05-04")).toBeNull();
    expect(semanaDeObra("2026-12-18T16:42:00Z", "")).toBeNull();
  });

  it("fotos recientes y en orden", () => {
    const avances = [
      { _id: "a", autor: { tipo: "oficial", nombre: "X" }, comentario: "", createdAt: null, fotos: [foto("2026-12-18T16:00:00Z", "2026-12-18T16:05:00Z")] },
      { _id: "b", autor: { tipo: "oficial", nombre: "X" }, comentario: "", createdAt: null, fotos: [foto("2026-12-01T16:00:00Z", "2026-12-01T16:05:00Z"), foto(null, "2026-12-19T10:00:00Z")] },
    ] as Avance[];
    expect(fotosRecientes(avances, ahora)).toBe(2);
    expect(fotosDe(avances).map((x) => x.avance._id)).toEqual(["b", "a", "b"]);
  });
});

describe("subida de fotos", () => {
  it("sin EXIF usa la fecha del archivo; futura o vieja de más → desconocida", async () => {
    const f = new File([new Uint8Array([1, 2, 3])], "a.jpg", { type: "image/jpeg", lastModified: ahora - 60000 });
    expect(await tomaDe(f, ahora)).toEqual({ tomadaEn: new Date(ahora - 60000), origen: "archivo" });
    const futura = new File([new Uint8Array([1])], "b.jpg", { lastModified: ahora + 3600e3 });
    expect((await tomaDe(futura, ahora)).origen).toBe("desconocido");
  });

  it("avisa cuando la foto no se tomó al momento", () => {
    expect(antiguedad(new Date(ahora - 10 * 60000), ahora)).toBeNull();
    expect(antiguedad(new Date(ahora - 5 * 3600e3), ahora)).toBe("hace 5 h");
    expect(antiguedad(new Date(ahora - 2 * 864e5), ahora)).toBe("hace 2 días");
    expect(antiguedad(null, ahora)).toBeNull();
  });

  it("solo comentario: abre el avance sin subir fotos; si no se puede abrir, no sube nada", async () => {
    const enviar = async () => new Response("{}");
    let r = await subirAvance({ obraId: "o", comentario: "Nota", fotos: [], crearAvance: async () => ({ ok: true, message: "", id: "av" }), rutaFoto: "/x", enviar: enviar as typeof fetch });
    expect(r).toEqual({ ok: true, avanceId: "av", subidas: 0, errores: [] });
    r = await subirAvance({ obraId: "o", comentario: "", fotos: [], crearAvance: async () => ({ ok: false, message: "Esta obra no está asignada a tu cuenta." }), rutaFoto: "/x", enviar: enviar as typeof fetch });
    expect(r).toEqual({ ok: false, subidas: 0, errores: ["Esta obra no está asignada a tu cuenta."] });
  });
});

describe("partidas de la bitácora", () => {
  const av = (partida: string | undefined, n: number) => ({ _id: Math.random().toString(), obraId: "o", comentario: "", partida, fotos: Array.from({ length: n }, (_, i) => ({ url: `u${i}`, tomadaEn: null, origen: "desconocido", subidaEn: null })), createdAt: null, autor: { tipo: "oficial", id: "x", nombre: "" } }) as never;
  it("sin partida cuenta como General", () => {
    expect(partidaDe({})).toBe("General");
    expect(partidaDe({ partida: "Carpintería" })).toBe("Carpintería");
  });
  it("una obra sin partidas usa las de siempre", () => {
    expect(partidasDeObra({ partidas: [] })).toContain("Albañilería");
    expect(partidasDeObra({ partidas: [{ name: "Alberca" }] })).toEqual(["Alberca"]);
  });
  it("cuenta fotos por partida e ignora comentarios sin fotos", () => {
    const m = fotosPorPartida([av("Albañilería", 2), av(undefined, 1), av("Albañilería", 1), av("Pintura", 0)]);
    expect(m.get("Albañilería")).toBe(3);
    expect(m.get("General")).toBe(1);
    expect(m.has("Pintura")).toBe(false);
  });
});
