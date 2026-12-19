/* Del lado del servidor de Next: reenvía al backend una foto de avance que
   mandó el navegador (ya aligerada). El token lo pone quien llama (panel u
   oficial); el backend revisa permisos, la sube a Cloudinary y la registra. */

import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel no acepta cuerpos de más de 4.5 MB
const ID_OK = /^[a-f0-9]{24}$/i;
const ORIGENES = new Set(["exif", "archivo", "desconocido"]);

export async function reenviarFotoAvance(request: Request, token: string | null, ruta: (avanceId: string) => string) {
  if (!token) return NextResponse.json({ message: "Tu sesión terminó. Vuelve a entrar." }, { status: 401 });
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ message: "No llegó la foto." }, { status: 400 });
  }
  const avanceId = String(form.get("avanceId") ?? "");
  const image = form.get("image");
  const tomadaEn = form.get("tomadaEn");
  const origen = String(form.get("origen") ?? "desconocido");
  if (!ID_OK.test(avanceId)) return NextResponse.json({ message: "Avance no válido." }, { status: 400 });
  if (!(image instanceof Blob) || image.size === 0) return NextResponse.json({ message: "No llegó la foto." }, { status: 400 });
  if (image.size > MAX_BYTES) return NextResponse.json({ message: "La foto pesa demasiado." }, { status: 413 });

  const envio = new FormData();
  envio.append("image", image, image instanceof File ? image.name : "foto.jpg");
  if (typeof tomadaEn === "string" && !Number.isNaN(Date.parse(tomadaEn))) envio.append("tomadaEn", new Date(tomadaEn).toISOString());
  if (ORIGENES.has(origen)) envio.append("origen", origen);

  try {
    const res = await fetch(`${API_URL}${ruta(avanceId)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: envio,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
    const body = (await res.json().catch(() => ({}))) as { message?: string | string[]; foto?: unknown };
    if (!res.ok) {
      const message = Array.isArray(body.message) ? body.message.join(" ") : body.message;
      return NextResponse.json({ message: message || "No se pudo subir la foto." }, { status: res.status });
    }
    return NextResponse.json({ ok: true, foto: body.foto ?? null });
  } catch {
    return NextResponse.json({ message: "No se pudo conectar con el servidor." }, { status: 502 });
  }
}
