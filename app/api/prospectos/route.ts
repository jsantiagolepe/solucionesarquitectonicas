import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { aProspecto } from "@/lib/prospectos";

// POST del formulario de contacto: guarda a la persona interesada en el backend.
// El navegador no espera la respuesta (ya abrió WhatsApp).
export async function POST(request: Request) {
  const prospecto = aProspecto(await request.json().catch(() => null));
  if (!prospecto) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const res = await fetch(`${API_URL}/prospectos`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(prospecto),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Backend ${res.status}`);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    // Sin datos personales en el registro.
    console.error(`[prospectos] no se guardó: ${(error as Error).message}`);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
