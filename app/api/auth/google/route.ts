import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { PANEL_COOKIE } from "@/lib/panel/session";

// POST { credential }: el id_token del botón de Google. Se lo pasa TAL CUAL al
// backend, que verifica con Google, revisa que la cuenta sea admin en
// solucionesarquitectonicas.users y emite su token. Aquí solo se guarda ese
// token en una cookie httpOnly (el JavaScript de la página nunca lo ve).
const MAX_TOKEN = 4096;

const fallo = (message: string, status: number) => NextResponse.json({ ok: false, message }, { status });

export async function POST(request: Request) {
  let credential: unknown;
  try {
    ({ credential } = await request.json());
  } catch {
    return fallo("Solicitud no válida.", 400);
  }
  if (typeof credential !== "string" || !credential || credential.length > MAX_TOKEN) {
    return fallo("Solicitud no válida.", 400);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}/auth/google`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ credential }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return fallo("No se pudo conectar con el servidor. Inténtalo en un momento.", 502);
  }

  const body = (await res.json().catch(() => ({}))) as { token?: string; expiresAt?: string; message?: string | string[] };
  if (!res.ok || typeof body.token !== "string") {
    const message = Array.isArray(body.message) ? body.message.join(" ") : body.message;
    const status = res.status === 401 || res.status === 403 || res.status === 429 ? res.status : 502;
    return fallo(message || "No se pudo iniciar sesión.", status);
  }

  const vence = body.expiresAt ? new Date(body.expiresAt) : null;
  const segundos = vence ? Math.floor((vence.getTime() - Date.now()) / 1000) : 60 * 60 * 24 * 7;
  const out = NextResponse.json({ ok: true });
  out.cookies.set(PANEL_COOKIE, body.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(60, Math.min(segundos, 60 * 60 * 24 * 7)),
  });
  return out;
}
