import { NextResponse } from "next/server";
import { entrar } from "@/lib/sesion";

// POST { identityToken, nombre? }: lo que da el botón de Apple. Igual que con
// Google: se pasa al backend, que lo verifica y decide a dónde entra la cuenta.
const MAX_TOKEN = 4096;

export async function POST(request: Request) {
  let cuerpo: { identityToken?: unknown; nombre?: unknown };
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Solicitud no válida." }, { status: 400 });
  }
  const { identityToken, nombre } = cuerpo ?? {};
  if (typeof identityToken !== "string" || !identityToken || identityToken.length > MAX_TOKEN) {
    return NextResponse.json({ ok: false, message: "Solicitud no válida." }, { status: 400 });
  }
  const limpio = typeof nombre === "string" ? nombre.trim().slice(0, 80) : "";
  return entrar("/auth/apple", { identityToken, ...(limpio ? { nombre: limpio } : {}) });
}
