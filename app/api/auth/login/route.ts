import { NextResponse } from "next/server";
import { entrar } from "@/lib/sesion";

// POST { username, password }: respaldo para quien no puede entrar con Google.
// El backend busca entre admins, oficiales y clientes y dice a dónde entra.
export async function POST(request: Request) {
  let username: unknown, password: unknown;
  try {
    ({ username, password } = await request.json());
  } catch {
    return NextResponse.json({ ok: false, message: "Solicitud no válida." }, { status: 400 });
  }
  if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
    return NextResponse.json({ ok: false, message: "Escribe tu usuario y tu contraseña." }, { status: 400 });
  }
  if (username.length > 60 || password.length > 72) return NextResponse.json({ ok: false, message: "Usuario o contraseña incorrectos." }, { status: 401 });
  return entrar("/auth/login", { username: username.trim().toLowerCase(), password });
}
