import type { Metadata } from "next";
import { cookies } from "next/headers";
import LoginView from "@/components/portal/LoginView";
import { API_URL } from "@/lib/api";
import { OFICIAL_COOKIE } from "@/lib/oficial/session";
import { PANEL_COOKIE } from "@/lib/panel/session";
import { CLIENTE_COOKIE } from "@/lib/portal/session";
import "./login.css";

export const metadata: Metadata = { title: "Acceso · aP Soluciones en arquitectura e inmobiliaria" };

// Los ID de Google y Apple los da el backend (la web no guarda configuración de
// acceso). Si el backend no responde, queda el usuario y contraseña.
async function accesos(): Promise<{ google: string | null; apple: string | null }> {
  try {
    const res = await fetch(`${API_URL}/auth/config`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return { google: null, apple: null };
    const { googleClientId: g, appleClientId: a } = (await res.json()) as { googleClientId?: unknown; appleClientId?: unknown };
    return {
      google: typeof g === "string" && g.endsWith(".apps.googleusercontent.com") ? g : null,
      apple: typeof a === "string" && /^[\w.-]{3,120}$/.test(a) ? a : null,
    };
  } catch {
    return { google: null, apple: null };
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const [ids, sp, jar] = await Promise.all([accesos(), searchParams, cookies()]);
  return <LoginView googleClientId={ids.google} appleClientId={ids.apple} sesiones={{ admin: jar.has(PANEL_COOKIE), oficial: jar.has(OFICIAL_COOKIE), cliente: jar.has(CLIENTE_COOKIE) }} error={sp.e ?? null} />;
}
