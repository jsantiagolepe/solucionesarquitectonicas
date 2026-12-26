import { API_URL } from "@/lib/api";
import { getPanelToken } from "@/lib/panel/session";

// La miniatura y el archivo de Multimedia. Están en el Google Drive del negocio, que
// es privado: esta ruta los pide al backend con el token del panel y los va pasando.
const PASAN = ["content-type", "content-length", "content-range", "accept-ranges", "cache-control", "content-disposition"];

export async function GET(request: Request, { params }: { params: Promise<{ id: string; que: string }> }) {
  const { id, que } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id) || !["mini", "archivo"].includes(que)) return new Response(null, { status: 404 });
  const token = await getPanelToken();
  if (!token) return new Response(null, { status: 401 });
  const range = request.headers.get("range");
  try {
    const res = await fetch(`${API_URL}/multimedia/${id}/${que}`, {
      headers: { Authorization: `Bearer ${token}`, "accept-encoding": "identity", ...(range ? { range } : {}) },
      cache: "no-store",
      signal: request.signal, // si cierran el video, también se deja de bajar
    });
    if (!res.ok) return new Response(null, { status: res.status });
    const headers = new Headers({ "x-content-type-options": "nosniff" });
    for (const h of PASAN) if (res.headers.get(h)) headers.set(h, res.headers.get(h)!);
    if (new URL(request.url).searchParams.has("descargar")) headers.set("content-disposition", (headers.get("content-disposition") ?? "").replace(/^inline/, "attachment") || "attachment");
    return new Response(res.body, { status: res.status, headers });
  } catch {
    return new Response(null, { status: 502 });
  }
}
