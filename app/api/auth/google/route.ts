import { NextResponse } from "next/server";
import { entrar } from "@/lib/sesion";

// POST { credential }: el id_token del botón de Google. Se pasa TAL CUAL al
// backend, que verifica con Google, registra la cuenta y dice si es admin,
// oficial o cliente (o si todavía no tiene acceso). Aquí solo se guarda la
// sesión en su cookie httpOnly (el JavaScript de la página nunca ve el token).
const MAX_TOKEN = 4096;

export async function POST(request: Request) {
  let credential: unknown;
  try {
    ({ credential } = await request.json());
  } catch {
    return NextResponse.json({ ok: false, message: "Solicitud no válida." }, { status: 400 });
  }
  if (typeof credential !== "string" || !credential || credential.length > MAX_TOKEN) {
    return NextResponse.json({ ok: false, message: "Solicitud no válida." }, { status: 400 });
  }
  return entrar("/auth/google", { credential });
}
