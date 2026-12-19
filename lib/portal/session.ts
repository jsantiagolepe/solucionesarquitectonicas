/* Sesión del portal de clientes, del lado del servidor de Next.
   Igual que el panel: la cookie httpOnly guarda el token que dio el backend
   (POST /cliente/login) y Next solo lo reenvía. Qué ve cada cliente lo decide
   el backend (SolucionesClienteGuard → solo su contrato y su obra). */

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";

export const CLIENTE_COOKIE = "ap_cliente";
export const CLIENTE_MAX_SEGUNDOS = 60 * 60 * 24 * 30;

export interface MiObra {
  cliente: { name: string; contract: string; modelo: string; contractAmount: number; paid: number; balance: number; seller: string; status: string };
  obra: { title: string; stage: string; progress: number; delivery: string; resident: string; location: string; photos: string[]; updatedAt: string | null } | null;
}

/** Lo que el backend deja ver al cliente. Sin sesión o sesión vencida → /login. */
export async function requireCliente(): Promise<MiObra> {
  const token = (await cookies()).get(CLIENTE_COOKIE)?.value;
  if (!token) redirect("/login");
  const res = await fetch(`${API_URL}/cliente/me`, {
    cache: "no-store",
    headers: { accept: "application/json", Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(25_000),
  });
  if (res.status === 401 || res.status === 403 || res.status === 404) redirect("/api/cliente/logout?e=sesion");
  if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
  return (await res.json()) as MiObra;
}
