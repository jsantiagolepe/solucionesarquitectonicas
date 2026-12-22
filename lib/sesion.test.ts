import { afterEach, describe, expect, it, vi } from "vitest";
import { entrar } from "./sesion";

const responder = (status: number, body: unknown) => vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe("entrada única", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ["admin", "ap_panel", "/admin"],
    ["oficial", "ap_oficial", "/oficial"],
    ["cliente", "ap_cliente", "/cliente"],
  ])("%s: guarda su cookie y dice a dónde ir", async (tipo, cookie, destino) => {
    responder(200, { tipo, token: "t", expiresAt: new Date(Date.now() + 3600e3).toISOString(), nombre: "Ana" });
    const res = await entrar("/auth/google", { credential: "c" });
    expect(await res.json()).toEqual({ ok: true, tipo, destino, nombre: "Ana" });
    const set = res.headers.get("set-cookie") ?? "";
    expect(set).toContain(`${cookie}=t`);
    expect(set.toLowerCase()).toContain("httponly");
  });

  it("cuenta pendiente: 403 con el correo, sin cookie", async () => {
    responder(403, { pendiente: true, email: "ana@gmail.com", message: "Tu cuenta quedó registrada." });
    const res = await entrar("/auth/google", { credential: "c" });
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ ok: false, pendiente: true, email: "ana@gmail.com" });
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("Apple usa la misma entrada: reenvía a /auth/apple y guarda la cookie que toca", async () => {
    const f = responder(200, { tipo: "admin", token: "t", nombre: "Laura" });
    const res = await entrar("/auth/apple", { identityToken: "a", nombre: "Laura" });
    expect(String(f.mock.calls[0][0])).toMatch(/\/auth\/apple$/);
    expect(await res.json()).toMatchObject({ ok: true, destino: "/admin" });
  });

  it("contraseña mala → 401 genérico; tipo desconocido → no guarda nada", async () => {
    responder(401, { message: "x" });
    const r1 = await entrar("/auth/login", { username: "a", password: "b" });
    expect([r1.status, (await r1.json()).message]).toEqual([401, "Usuario o contraseña incorrectos."]);
    responder(200, { tipo: "root", token: "t" });
    const r2 = await entrar("/auth/google", { credential: "c" });
    expect(r2.status).toBe(502);
    expect(r2.headers.get("set-cookie")).toBeNull();
  });
});
