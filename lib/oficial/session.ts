/* Sesión del portal de oficiales, del lado del servidor de Next. Igual que el
   panel y el portal del cliente: la cookie httpOnly guarda el token que dio el
   backend y Next solo lo reenvía. Qué obras puede ver y subir lo decide el
   backend (SolucionesOficialGuard + obras asignadas). */

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";
import type { Avance } from "@/lib/panel/tipos";

export const OFICIAL_COOKIE = "ap_oficial";
export const OFICIAL_MAX_SEGUNDOS = 60 * 60 * 24 * 30;

export interface ObraDeOficial {
  _id: string;
  title: string;
  slug: string;
  client: string;
  stage: string;
  progress: number;
  location: string;
  resident: string;
  photo: string | null;
  ultimaSubida?: string | null;
  fotosSemana?: number;
  startDate?: string;
  partidas?: string[];
}

export interface MiPortalOficial {
  oficial: { name: string; username: string };
  obras: ObraDeOficial[];
}

export type AvanceOficial = Avance & { mio?: boolean };

export async function getOficialToken(): Promise<string | null> {
  return (await cookies()).get(OFICIAL_COOKIE)?.value ?? null;
}

/** GET al backend con la sesión del oficial. 401 → fuera; 403/404 → a sus obras. */
export async function oficialJson<T>(path: string): Promise<T> {
  const token = await getOficialToken();
  if (!token) redirect("/login");
  const res = await fetch(`${API_URL}/oficial${path}`, {
    cache: "no-store",
    headers: { accept: "application/json", Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(25_000),
  });
  if (res.status === 401) redirect("/api/oficial/logout?e=sesion");
  if (res.status === 403 || res.status === 404 || res.status === 400) redirect("/oficial");
  if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
  return (await res.json()) as T;
}
