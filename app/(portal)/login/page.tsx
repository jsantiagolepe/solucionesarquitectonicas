import type { Metadata } from "next";
import { cookies } from "next/headers";
import LoginView from "@/components/portal/LoginView";
import { API_URL } from "@/lib/api";
import { OFICIAL_COOKIE } from "@/lib/oficial/session";
import { PANEL_COOKIE } from "@/lib/panel/session";
import { CLIENTE_COOKIE } from "@/lib/portal/session";
import "./login.css";

export const metadata: Metadata = { title: "Acceso · aP Soluciones en arquitectura e inmobiliaria" };

// El ID de cliente de Google lo da el backend (la web no guarda configuración
// de acceso). Si el backend no responde, queda el usuario y contraseña.
async function googleClientId(): Promise<string | null> {
  try {
    const res = await fetch(`${API_URL}/auth/config`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const body = (await res.json()) as { googleClientId?: string };
    return typeof body.googleClientId === "string" && body.googleClientId.endsWith(".apps.googleusercontent.com") ? body.googleClientId : null;
  } catch {
    return null;
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const [clientId, sp, jar] = await Promise.all([googleClientId(), searchParams, cookies()]);
  return <LoginView googleClientId={clientId} sesiones={{ admin: jar.has(PANEL_COOKIE), oficial: jar.has(OFICIAL_COOKIE), cliente: jar.has(CLIENTE_COOKIE) }} error={sp.e ?? null} />;
}
