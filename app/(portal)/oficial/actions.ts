"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";
import { getOficialToken } from "@/lib/oficial/session";
import type { Resultado } from "@/lib/panel/tipos";

const idOk = (id: string) => /^[a-f0-9]{24}$/i.test(id);

async function llamar(path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown): Promise<Resultado> {
  const token = await getOficialToken();
  if (!token) redirect("/login");
  let res: Response;
  try {
    res = await fetch(`${API_URL}/oficial${path}`, {
      method,
      headers: { accept: "application/json", Authorization: `Bearer ${token}`, ...(body !== undefined ? { "content-type": "application/json" } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    return { ok: false, message: "No se pudo conectar con el servidor. Revisa tu señal e inténtalo de nuevo." };
  }
  if (res.status === 401) redirect("/api/oficial/logout?e=sesion");
  const data = (await res.json().catch(() => ({}))) as { message?: string | string[]; id?: string };
  const message = Array.isArray(data.message) ? data.message.join(" ") : data.message;
  if (!res.ok) return { ok: false, message: message || `El servidor respondió ${res.status}.` };
  return { ok: true, message: message || "Listo.", id: data.id };
}

/** Abre un avance (las fotos se suben después por /api/oficial/foto). */
export async function crearAvanceOficial(obraId: string, comentario: string, partida = "General"): Promise<Resultado> {
  if (!idOk(obraId)) return { ok: false, message: "Obra no válida." };
  return llamar("/avances", "POST", { obraId, comentario: comentario.slice(0, 1000), partida: partida.slice(0, 80) });
}

/** Corregir de qué partida son las fotos (mismo plazo que el comentario). */
export async function cambiarPartidaOficial(id: string, partida: string): Promise<Resultado> {
  if (!idOk(id)) return { ok: false, message: "Registro no válido." };
  const r = await llamar(`/avances/${id}`, "PATCH", { partida: partida.slice(0, 80) });
  if (r.ok) revalidatePath("/oficial", "layout");
  return r;
}

export async function editarComentarioOficial(id: string, comentario: string): Promise<Resultado> {
  if (!idOk(id)) return { ok: false, message: "Registro no válido." };
  const r = await llamar(`/avances/${id}`, "PATCH", { comentario: comentario.slice(0, 1000) });
  if (r.ok) revalidatePath("/oficial", "layout");
  return r;
}

export async function borrarAvanceOficial(id: string): Promise<Resultado> {
  if (!idOk(id)) return { ok: false, message: "Registro no válido." };
  const r = await llamar(`/avances/${id}`, "DELETE");
  if (r.ok) revalidatePath("/oficial", "layout");
  return r;
}
