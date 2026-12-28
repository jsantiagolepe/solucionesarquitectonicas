import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { getPanelToken } from "@/lib/panel/session";

// Muebles virtuales: reenvía al backend con el token del panel. Con `photos`
// revisa qué fotos se prestan; con `photo` le pone los muebles a esa. El backend
// valida, decide si se puede (admin) y guarda la imagen en Cloudinary.
export const maxDuration = 120; // la IA tarda de 10 a 60 segundos por foto

export async function POST(request: Request) {
  const token = await getPanelToken();
  if (!token) return NextResponse.json({ message: "Inicia sesión en el panel." }, { status: 401 });
  const pedido = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!pedido) return NextResponse.json({ message: "No llegó la foto." }, { status: 400 });

  try {
    const res = await fetch(`${API_URL}/amueblado${"photos" in pedido ? "/revisar" : ""}`, {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(pedido),
      cache: "no-store",
      signal: AbortSignal.timeout(115_000),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok) return NextResponse.json(body);
    const message = Array.isArray(body.message) ? body.message.join(" ") : body.message;
    return NextResponse.json({ message: message || "No se pudieron poner los muebles." }, { status: res.status });
  } catch {
    return NextResponse.json({ message: "El servidor tardó demasiado. Intenta otra vez." }, { status: 502 });
  }
}
