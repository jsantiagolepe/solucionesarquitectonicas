import { NextResponse } from "next/server";
import { PANEL_COOKIE } from "@/lib/panel/session";

// Cierra la sesión del panel en este navegador (borra la cookie) y vuelve al
// login. GET lo usa el panel cuando el backend dice que la sesión ya no vale
// (?e=sesion | acceso); POST, el botón "Cerrar sesión".
const MOTIVOS = new Set(["sesion", "acceso"]);

function salir(request: Request) {
  const url = new URL(request.url);
  const e = url.searchParams.get("e");
  const destino = new URL("/login", url);
  destino.hash = "admin";
  if (e && MOTIVOS.has(e)) destino.searchParams.set("e", e);
  const res = NextResponse.redirect(destino, 303);
  res.cookies.delete(PANEL_COOKIE);
  return res;
}

export const GET = salir;
export const POST = salir;
