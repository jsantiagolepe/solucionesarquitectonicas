import { NextResponse } from "next/server";
import { OFICIAL_COOKIE } from "@/lib/oficial/session";

// Cierra la sesión del oficial. GET: sesión vencida o acceso quitado (?e=sesion); POST: botón "Salir".
function salir(request: Request) {
  const url = new URL(request.url);
  const destino = new URL("/login", url);
  destino.hash = "oficial";
  if (url.searchParams.get("e") === "sesion") destino.searchParams.set("e", "oficial");
  const res = NextResponse.redirect(destino, 303);
  res.cookies.delete(OFICIAL_COOKIE);
  return res;
}

export const GET = salir;
export const POST = salir;
