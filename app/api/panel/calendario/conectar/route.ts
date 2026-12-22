import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { CAL_COOKIE, CAL_RUTA, regresoUri } from "@/lib/panel/calendario";
import { panelFetch } from "@/lib/panel/session";

// GET: manda a Google a dar permiso del calendario. `state` se guarda en una
// cookie de 10 minutos para comprobar al regreso que lo empezó este navegador.
export async function GET(request: Request) {
  const state = randomBytes(24).toString("base64url");
  const q = new URLSearchParams({ redirectUri: regresoUri(request), state });
  const res = await panelFetch(`/tablero/calendario/url?${q}`);
  const { url } = (await res.json().catch(() => ({}))) as { url?: string };
  if (!res.ok || !url?.startsWith("https://accounts.google.com/")) return NextResponse.redirect(new URL("/admin?cal=error", request.url), 303);
  const out = NextResponse.redirect(url, 303);
  out.cookies.set(CAL_COOKIE, state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: CAL_RUTA, maxAge: 600 });
  return out;
}
