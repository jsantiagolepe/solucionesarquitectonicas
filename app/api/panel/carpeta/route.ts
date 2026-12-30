import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { folderIdFrom, folderListUrl, parseFolder } from "@/lib/panel/carpeta-drive";
import { getPanelToken } from "@/lib/panel/session";

// Qué trae una carpeta compartida de Google Drive (Nueva casa): la lista de sus
// fotos y de sus archivos de texto. Las fotos las baja el navegador directo de
// Google, ya reducidas; por aquí no pasan.
export const maxDuration = 30;

const PRIVADA = "No se pudo abrir la carpeta. En Drive, compártela como «Cualquier persona con el enlace» y vuelve a intentarlo.";
const error = (message: string, status: number) => NextResponse.json({ message }, { status });

export async function POST(request: Request) {
  const token = await getPanelToken();
  if (!token) return error("Inicia sesión en el panel.", 401);
  const body = (await request.json().catch(() => null)) as { enlace?: unknown } | null;
  const id = typeof body?.enlace === "string" ? folderIdFrom(body.enlace) : null;
  if (!id) return error("Pega el enlace de una carpeta de Google Drive.", 400);
  try {
    // Quién es admin lo dice el backend.
    const yo = await fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!yo.ok) return error(yo.status === 401 || yo.status === 403 ? "Tu sesión terminó. Vuelve a entrar al panel." : "No se pudo conectar con el servidor.", yo.status);
    const res = await fetch(folderListUrl(id), { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    const carpeta = res.ok ? parseFolder(await res.text()) : null;
    return carpeta ? NextResponse.json(carpeta) : error(PRIVADA, 404);
  } catch {
    return error("Google Drive no respondió. Inténtalo de nuevo.", 502);
  }
}
