import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { CAL_COOKIE, CAL_RUTA, ESTADO_DRIVE, regresoUri } from "@/lib/panel/calendario";
import { panelFetch } from "@/lib/panel/session";

// GET: manda a Google a dar permiso del Drive del negocio (solo el superadministrador;
// lo revisa el backend). Regresa por /api/panel/calendario/regreso.
export async function GET(request: Request) {
  const state = ESTADO_DRIVE + randomBytes(24).toString("base64url");
  const q = new URLSearchParams({ redirectUri: regresoUri(request), state });
  const res = await panelFetch(`/multimedia/drive/url?${q}`);
  const { url } = (await res.json().catch(() => ({}))) as { url?: string };
  if (!res.ok || !url?.startsWith("https://accounts.google.com/")) return NextResponse.redirect(new URL("/admin/multimedia?drive=error", request.url), 303);
  const out = NextResponse.redirect(url, 303);
  out.cookies.set(CAL_COOKIE, state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: CAL_RUTA, maxAge: 600 });
  return out;
}
