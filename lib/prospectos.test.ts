import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/prospectos/route";
import { API_URL } from "./api";
import { TIPOS, aProspecto, mensajeDeContacto } from "./prospectos";

const CLAVE = "0b6f2f0e-3c1a-4c57-9d0e-1f2a3b4c5d6e";
const datos = { nombre: " Ana López ", tipo: "Construir casa nueva", telefono: "312 123 4567", mensaje: "Dos niveles", clave: CLAVE };

describe("aProspecto", () => {
  it("convierte lo del formulario a lo que acepta el backend", () => {
    expect(aProspecto(datos)).toEqual({ nombre: "Ana López", busca: "construir", origen: "web", telefono: "3121234567", mensaje: "Dos niveles", clave: CLAVE });
  });
  it("teléfono y mensaje son opcionales; uno a medias no estorba", () => {
    expect(aProspecto({ ...datos, telefono: "312", mensaje: " ", clave: "x" })).toEqual({ nombre: "Ana López", busca: "construir", origen: "web" });
  });
  it("todos los tipos tienen su clave", () => {
    expect(TIPOS.map(([tipo]) => aProspecto({ ...datos, tipo })?.busca)).toEqual(["comprar", "construir", "remodelar", "renders", "interiorismo"]);
  });
  it.each([[null], ["x"], [{ ...datos, nombre: "" }], [{ ...datos, nombre: { $ne: 1 } }], [{ ...datos, tipo: "otro" }]])("rechaza %j", (d) => {
    expect(aProspecto(d)).toBeNull();
  });
  it("el mensaje de WhatsApp queda como estaba", () => {
    expect(mensajeDeContacto(datos)).toBe("Hola, soy Ana López. Me interesa: Construir casa nueva.\nDos niveles");
    expect(mensajeDeContacto({ ...datos, mensaje: "" })).toBe("Hola, soy Ana López. Me interesa: Construir casa nueva.");
  });
});

describe("POST /api/prospectos", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
  });
  const mandar = (body: unknown) => POST(new Request("https://x.test/api/prospectos", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

  it("lo reenvía al backend", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 201 }));
    expect((await mandar(datos)).status).toBe(201);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_URL}/prospectos`);
    expect(JSON.parse(init.body)).toMatchObject({ nombre: "Ana López", origen: "web" });
  });
  it("lo que no sirve no llega al backend", async () => {
    expect((await mandar("no es json")).status).toBe(400);
    expect((await mandar({ nombre: "A" })).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("si el backend falla o no contesta, responde 502 sin tirar la página", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 500 }));
    expect((await mandar(datos)).status).toBe(502);
    fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));
    expect((await mandar(datos)).status).toBe(502);
  });
});
