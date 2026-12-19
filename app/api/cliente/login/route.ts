import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { CLIENTE_COOKIE, CLIENTE_MAX_SEGUNDOS } from "@/lib/portal/session";

// POST { username, password } del formulario "Soy cliente". Se reenvía al
// backend, que compara con el hash (bcrypt) y emite el token del cliente.
// Aquí solo se guarda ese token en una cookie httpOnly.
const fallo = (message: string, status: number) => NextResponse.json({ ok: false, message }, { status });

export async function POST(request: Request) {
  let username: unknown, password: unknown;
  try {
    ({ username, password } = await request.json());
  } catch {
    return fallo("Solicitud no válida.", 400);
  }
  if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
    return fallo("Escribe tu usuario y tu contraseña.", 400);
  }
  if (username.length > 60 || password.length > 72) return fallo("Usuario o contraseña incorrectos.", 401);

  let res: Response;
  try {
    res = await fetch(`${API_URL}/cliente/login`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ username: username.trim().toLowerCase(), password }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return fallo("No se pudo conectar con el servidor. Inténtalo en un momento.", 502);
  }

  const body = (await res.json().catch(() => ({}))) as { token?: string; expiresAt?: string; message?: string | string[] };
  if (!res.ok || typeof body.token !== "string") {
    if (res.status === 429) return fallo("Demasiados intentos. Espera un minuto e inténtalo de nuevo.", 429);
    if (res.status === 400 || res.status === 401) return fallo("Usuario o contraseña incorrectos.", 401);
    return fallo("No se pudo iniciar sesión. Inténtalo en un momento.", 502);
  }

  const vence = body.expiresAt ? new Date(body.expiresAt).getTime() : NaN;
  const segundos = Number.isFinite(vence) ? Math.floor((vence - Date.now()) / 1000) : CLIENTE_MAX_SEGUNDOS;
  const out = NextResponse.json({ ok: true });
  out.cookies.set(CLIENTE_COOKIE, body.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(60, Math.min(segundos, CLIENTE_MAX_SEGUNDOS)),
  });
  return out;
}
