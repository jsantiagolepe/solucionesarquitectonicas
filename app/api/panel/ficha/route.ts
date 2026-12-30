import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { docTextUrl, fileUrl, isDriveId, type TextKind } from "@/lib/panel/carpeta-drive";
import { docxText } from "@/lib/panel/docx";
import { leerFicha, SUGERIDAS } from "@/lib/panel/ficha";
import { getPanelToken } from "@/lib/panel/session";

// La ficha de una casa (los archivos de texto de su carpeta de Drive) → los campos
// de "Nueva casa". El texto se baja aquí y va directo al backend, que se lo da a
// Claude y quita lo que no es para el comprador: nunca llega al navegador.
export const maxDuration = 60;

const MAX_ARCHIVOS = 3;
const MAX_BYTES = 10_000_000;
const MAX_TEXTO = 20_000;
const TIPOS: TextKind[] = ["text", "gdoc", "docx"];
const error = (message: string, status: number) => NextResponse.json({ message }, { status });

async function leerArchivo(id: string, kind: TextKind): Promise<string> {
  try {
    const res = await fetch(kind === "gdoc" ? docTextUrl(id) : fileUrl(id), { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    // Si no se puede bajar, Google contesta con una página en vez del archivo.
    if (!res.ok || res.headers.get("content-type")?.includes("text/html")) return "";
    if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) return "";
    if (kind === "docx") return docxText(new Uint8Array(await res.arrayBuffer()));
    return (await res.text()).replace(/^\uFEFF/, "").trim();
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  const token = await getPanelToken();
  if (!token) return error("Inicia sesión en el panel.", 401);
  const body = (await request.json().catch(() => null)) as { archivos?: unknown } | null;
  const archivos = (Array.isArray(body?.archivos) ? body.archivos : [])
    .slice(0, MAX_ARCHIVOS)
    .filter((a): a is { id: string; kind: TextKind } => isDriveId(a?.id) && TIPOS.includes(a?.kind));
  if (!archivos.length) return error("No hay ficha para leer.", 400);
  const text = (await Promise.all(archivos.map((a) => leerArchivo(a.id, a.kind)))).filter(Boolean).join("\n\n").slice(0, MAX_TEXTO);
  if (!text) return error("No se pudo abrir la ficha en Drive. Llena los datos a mano.", 422);
  try {
    const res = await fetch(`${API_URL}/ficha`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text, options: SUGERIDAS }),
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
    });
    if (res.status === 404) return error("Falta publicar la versión nueva del backend para leer la ficha.", 503);
    if (res.status === 429) return error("Ya se leyeron muchas fichas en esta hora. Espera un poco.", 429);
    if (res.status === 401 || res.status === 403) return error("Tu sesión terminó. Vuelve a entrar al panel.", 401);
    if (!res.ok) {
      const { message } = (await res.json().catch(() => ({}))) as { message?: string | string[] };
      return error((Array.isArray(message) ? message.join(" ") : message) || "No se pudo leer la ficha. Llena los datos a mano.", 502);
    }
    return NextResponse.json(leerFicha(await res.json()));
  } catch {
    return error("No se pudo leer la ficha. Inténtalo de nuevo o llena los datos a mano.", 502);
  }
}
