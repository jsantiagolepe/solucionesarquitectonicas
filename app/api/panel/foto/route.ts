import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { getPanelToken } from "@/lib/panel/session";

// Sube una foto del panel: el navegador la manda aquí (ya aligerada, ver
// lib/panel/foto.ts) y esta ruta la reenvía al backend con el token del panel.
// El backend decide si se puede (admin), la revisa y la sube a Cloudinary.
const CARPETAS = new Set(["casas", "obras", "modelos", "proyectos", "logos"]);
const MAX_BYTES = 4 * 1024 * 1024; // Vercel no acepta cuerpos de más de 4.5 MB

export async function POST(request: Request) {
  const token = await getPanelToken();
  if (!token) return NextResponse.json({ message: "Inicia sesión en el panel." }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ message: "No llegó la foto." }, { status: 400 });
  }
  const image = form.get("image");
  const carpeta = String(form.get("folder") ?? "casas");
  if (!(image instanceof Blob) || image.size === 0) return NextResponse.json({ message: "No llegó la foto." }, { status: 400 });
  if (image.size > MAX_BYTES) return NextResponse.json({ message: "La foto pesa demasiado." }, { status: 413 });
  if (!CARPETAS.has(carpeta)) return NextResponse.json({ message: "Carpeta no válida." }, { status: 400 });

  const envio = new FormData();
  envio.append("folder", carpeta);
  envio.append("image", image, image instanceof File ? image.name : "foto.jpg");

  try {
    const res = await fetch(`${API_URL}/images`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: envio,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
    const body = (await res.json().catch(() => ({}))) as { url?: string; message?: string | string[] };
    if (!res.ok || typeof body.url !== "string") {
      const message = Array.isArray(body.message) ? body.message.join(" ") : body.message;
      return NextResponse.json({ message: message || "No se pudo subir la foto." }, { status: res.status >= 400 ? res.status : 502 });
    }
    return NextResponse.json({ url: body.url });
  } catch {
    return NextResponse.json({ message: "No se pudo conectar con el servidor." }, { status: 502 });
  }
}
