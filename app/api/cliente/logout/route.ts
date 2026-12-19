import { NextResponse } from "next/server";
import { CLIENTE_COOKIE } from "@/lib/portal/session";

// Cierra la sesión del cliente en este navegador. GET: sesión vencida o acceso
// desactivado (?e=sesion); POST: botón "Salir".
function salir(request: Request) {
  const url = new URL(request.url);
  const destino = new URL("/login", url);
  if (url.searchParams.get("e") === "sesion") destino.searchParams.set("e", "cliente");
  const res = NextResponse.redirect(destino, 303);
  res.cookies.delete(CLIENTE_COOKIE);
  return res;
}

export const GET = salir;
export const POST = salir;
