import { describe, expect, it } from "vitest";
import { cuando, deTipo, dia, diaDe, ordenar, peso, postsQueFaltan, reelsQueFaltan, textoCompleto, textoRepetido, type Multimedia } from "./multimedia";

const HOY = "2026-12-26";
const m = (x: Partial<Multimedia>): Multimedia => ({
  _id: "1", tipo: "reel", titulo: "Reel", texto: "Hola", hashtags: "#a", estado: "listo", fecha: "", nombre: "r.mp4", mime: "video/mp4", bytes: 1,
  ancho: 0, alto: 0, segundos: 0, publicaciones: [], enviado: null, error: "", subidoPor: "", createdAt: "2026-12-20T00:00:00Z", ...x,
});
const pub = (fecha: string, red: "facebook" | "instagram" = "facebook") => ({ _id: fecha, red, fecha, enlace: "", por: "" });

describe("multimedia", () => {
  it("los días se dicen como en Colima", () => {
    expect(dia("2026-12-28", HOY)).toBe("lun 28 dic");
    expect(dia("2027-01-02", HOY)).toBe("sáb 2 ene 2027");
    expect(diaDe("2026-12-27T03:00:00Z", HOY)).toBe("sáb 26 dic");
  });

  it("cada tarjeta dice en qué va", () => {
    expect(cuando(m({}), HOY, "1")).toBe("Es el que sigue");
    expect(cuando(m({}), HOY, "2")).toBe("En la fila");
    expect(cuando(m({ fecha: HOY }), HOY, null)).toBe("Programado para hoy");
    expect(cuando(m({ fecha: "2026-12-28" }), HOY, null)).toBe("Programado: lun 28 dic");
    expect(cuando(m({ estado: "borrador" }), HOY, null)).toBe("Falta tu visto bueno");
    expect(cuando(m({ estado: "enviado", enviado: "2026-12-26T14:00:00Z" }), HOY, null)).toBe("Te llegó el sáb 26 dic. Falta publicarlo");
    expect(cuando(m({ estado: "error", error: "Facebook no aceptó el video" }), HOY, null)).toBe("Facebook no aceptó el video");
    expect(cuando(m({ estado: "publicado", publicaciones: [pub("2026-12-24T18:00:00Z"), pub("2026-12-25T18:00:00Z", "instagram")] }), HOY, null)).toBe("Facebook + Instagram · vie 25 dic");
  });

  it("orden: lo que falló y lo enviado arriba, luego la fila, y lo publicado al final", () => {
    const lista = [
      m({ _id: "pub-viejo", estado: "publicado", publicaciones: [pub("2026-12-01T00:00:00Z")] }),
      m({ _id: "pub-nuevo", estado: "publicado", publicaciones: [pub("2026-12-20T00:00:00Z")] }),
      m({ _id: "fila-2", createdAt: "2026-12-21T00:00:00Z" }),
      m({ _id: "fila-1" }),
      m({ _id: "con-fecha", fecha: "2026-12-30", createdAt: "2026-12-25T00:00:00Z" }),
      m({ _id: "borrador", estado: "borrador" }),
      m({ _id: "enviado", estado: "enviado" }),
      m({ _id: "falló", estado: "error" }),
    ];
    expect(ordenar(lista).map((x) => x._id)).toEqual(["falló", "enviado", "con-fecha", "fila-1", "fila-2", "borrador", "pub-nuevo", "pub-viejo"]);
  });

  it("trae los posts en orden, sigue donde se quedó y no regresa los borrados", () => {
    const post = (numero: number) => ({ numero, titulo: "", texto: "", hashtags: "", imagen: "" });
    const todos = [post(3), post(1), post(2)];
    expect(postsQueFaltan(todos, [m({})]).map((p) => p.numero)).toEqual([1, 2, 3]);
    expect(postsQueFaltan(todos, [m({ clave: "post-02" })]).map((p) => p.numero)).toEqual([3]);
    expect(postsQueFaltan(todos, [m({ clave: "post-03" })])).toEqual([]);
  });

  it("reels: ofrece los que no están ni se descartaron, e ignora lo mal escrito", () => {
    const r = (clave: string, x = {}) => ({ clave, archivo: `reels/${clave}.mp4`, titulo: "Reel", texto: "Hola", hashtags: "", fecha: "2026-12-30", ...x });
    const indice = [r("reel-02"), r("reel-03"), r("reel-04"), r("reel-05", { fecha: "mañana" }), r("post-01"), r("reel-06", { archivo: "https://malo.com/x.mp4" }), r("reel-07", { archivo: "reels/../../x.mp4" }), null];
    const faltan = reelsQueFaltan(indice, [m({ clave: "reel-02" })], ["reel-03"]);
    expect(faltan.map((x) => [x.clave, x.fecha])).toEqual([["reel-04", "2026-12-30"], ["reel-05", ""]]);
    expect(faltan[0].url).toMatch(/^https:\/\/raw\.githubusercontent\.com\/.+\/reels\/reel-04\.mp4$/);
    expect(reelsQueFaltan({ error: "x" }, [])).toEqual([]);
  });

  it("avisa si el texto es el mismo que el de otro", () => {
    const lista = [m({ _id: "1", texto: "¿Tienes terreno? 📐" }), m({ _id: "2", texto: "" })];
    expect(textoRepetido("tienes  TERRENO", lista)?._id).toBe("1");
    expect(textoRepetido("tienes terreno", lista, "1")).toBeUndefined(); // es él mismo
    expect(textoRepetido("¿Ya tienes terreno?", lista)).toBeUndefined();
    expect(textoRepetido("", lista)).toBeUndefined();
  });

  it("separa posts y reels", () => {
    const lista = [m({ _id: "1" }), m({ _id: "2", tipo: "imagen" }), m({ _id: "3" })];
    expect(deTipo(lista, "reel").map((x) => x._id)).toEqual(["1", "3"]);
    expect(deTipo(lista, "imagen").map((x) => x._id)).toEqual(["2"]);
    expect(deTipo(lista, "todo")).toHaveLength(3);
  });

  it("texto y peso", () => {
    expect(textoCompleto({ texto: "Hola ", hashtags: "" })).toBe("Hola");
    expect(textoCompleto({ texto: "Hola", hashtags: "#a" }, "📲 WhatsApp")).toBe("Hola\n\n📲 WhatsApp\n\n#a");
    expect(textoCompleto({ texto: "Escribe al 312 138 8912", hashtags: "#a" }, "📲 WhatsApp")).toBe("Escribe al 312 138 8912\n\n#a");
    expect(textoCompleto({ texto: "", hashtags: "" }, "📲 WhatsApp")).toBe(""); // sin texto no hay nada que copiar
    expect(peso(5_410_373)).toBe("5.2 MB");
    expect(peso(250_000)).toBe("244 KB");
    expect(peso(16_106_127_360)).toBe("15.0 GB");
  });
});
