/* Sesión del panel, del lado del servidor de Next.
   La web NO decide permisos: guarda en una cookie httpOnly el token que le dio
   el backend al iniciar sesión con Google y lo reenvía en cada petición. Quién
   es admin, cuánto dura la sesión y qué puede hacer lo decide el backend
   (SolucionesAdminGuard). Si el backend dice 401/403, se sale del panel. */

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";
import type { PanelUser } from "./tipos";

export const PANEL_COOKIE = "ap_panel";
const TIMEOUT_MS = 25_000;

export async function getPanelToken(): Promise<string | null> {
  return (await cookies()).get(PANEL_COOKIE)?.value ?? null;
}

/** Fetch al backend con el token del panel. Sin sesión → /login. */
export async function panelFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getPanelToken();
  if (!token) redirect("/login");
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: { accept: "application/json", ...init.headers, Authorization: `Bearer ${token}` },
    signal: init.signal ?? AbortSignal.timeout(TIMEOUT_MS),
  });
  // La cookie solo se puede borrar en una ruta o acción: la ruta de salida lo hace.
  if (res.status === 401) redirect("/api/auth/logout?e=sesion");
  if (res.status === 403) redirect("/api/auth/logout?e=acceso");
  return res;
}

export async function panelJson<T>(path: string): Promise<T> {
  const res = await panelFetch(path);
  if (!res.ok) throw new Error(`El backend respondió ${res.status} en ${path}`);
  return (await res.json()) as T;
}

/** Lista del backend; si falla, lista vacía y el error para mostrarlo (el panel no se cae).
    `cache`: el layout y la página comparten la misma lectura en cada petición. */
export const panelLista = cache(async <T,>(path: string): Promise<{ datos: T[]; error: string | null }> => {
  try {
    const datos = await panelJson<T[]>(path);
    return { datos: Array.isArray(datos) ? datos : [], error: null };
  } catch (error) {
    if (isRedirect(error)) throw error;
    return { datos: [], error: (error as Error).message };
  }
}) as <T>(path: string) => Promise<{ datos: T[]; error: string | null }>;

// redirect() lanza un error especial que no se debe tragar.
export const isRedirect = (error: unknown) =>
  typeof error === "object" && error !== null && "digest" in error && String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT");

/** La cuenta del panel; el backend la valida en cada visita. Sin sesión válida → /login. */
export const requireAdmin = cache(async (): Promise<PanelUser> => panelJson<PanelUser>("/auth/me"));
