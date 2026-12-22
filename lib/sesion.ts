/* Entrada única: el backend dice qué es la cuenta (admin, oficial o cliente)
   y aquí solo se guarda su token en la cookie httpOnly que le toca. */

import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { OFICIAL_COOKIE } from "@/lib/oficial/session";
import { PANEL_COOKIE } from "@/lib/panel/session";
import { CLIENTE_COOKIE } from "@/lib/portal/session";

export type TipoCuenta = "admin" | "oficial" | "cliente";

const COOKIES: Record<TipoCuenta, { nombre: string; max: number; destino: string }> = {
  admin: { nombre: PANEL_COOKIE, max: 60 * 60 * 24 * 7, destino: "/admin" },
  oficial: { nombre: OFICIAL_COOKIE, max: 60 * 60 * 24 * 30, destino: "/oficial" },
  cliente: { nombre: CLIENTE_COOKIE, max: 60 * 60 * 24 * 30, destino: "/cliente" },
};

const fallo = (body: Record<string, unknown>, status: number) => NextResponse.json({ ok: false, ...body }, { status });

/** Reenvía el login al backend (Google, Apple o contraseña) y guarda la sesión que corresponda. */
export async function entrar(ruta: "/auth/google" | "/auth/apple" | "/auth/login", cuerpo: Record<string, string>) {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(cuerpo),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return fallo({ message: "No se pudo conectar con el servidor. Inténtalo en un momento." }, 502);
  }
  const body = (await res.json().catch(() => ({}))) as { tipo?: string; token?: string; expiresAt?: string; nombre?: string; message?: string | string[]; pendiente?: boolean; email?: string };
  const tipo = body.tipo as TipoCuenta | undefined;
  if (!res.ok || typeof body.token !== "string" || !tipo || !COOKIES[tipo]) {
    const message = Array.isArray(body.message) ? body.message.join(" ") : body.message;
    if (res.status === 403 && body.pendiente) return fallo({ pendiente: true, email: body.email ?? null, message }, 403);
    if (res.status === 429) return fallo({ message: "Demasiados intentos. Espera un minuto e inténtalo de nuevo." }, 429);
    if (ruta === "/auth/login" && (res.status === 400 || res.status === 401)) return fallo({ message: "Usuario o contraseña incorrectos." }, 401);
    const status = res.status === 401 || res.status === 403 ? res.status : 502;
    return fallo({ message: message || "No se pudo iniciar sesión." }, status);
  }
  const c = COOKIES[tipo];
  const vence = body.expiresAt ? new Date(body.expiresAt).getTime() : NaN;
  const segundos = Number.isFinite(vence) ? Math.floor((vence - Date.now()) / 1000) : c.max;
  const out = NextResponse.json({ ok: true, tipo, destino: c.destino, nombre: body.nombre ?? "" });
  out.cookies.set(c.nombre, body.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(60, Math.min(segundos, c.max)),
  });
  return out;
}
