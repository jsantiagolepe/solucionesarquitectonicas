import { redirect } from "next/navigation";
import Tablero from "@/components/panel/Tablero";
import { ErrorBand } from "@/components/panel/ui";
import { isRedirect, panelFetch, requireAdmin } from "@/lib/panel/session";
import { hoyColima } from "@/lib/panel/tablero";
import type { DatosTablero } from "@/lib/panel/tipos";

export const metadata = { title: "Tablero" };

async function leer(): Promise<{ datos: DatosTablero | null; error: string | null }> {
  try {
    const res = await panelFetch("/tablero");
    const datos = res.ok ? ((await res.json().catch(() => null)) as DatosTablero | null) : null;
    // El backend publicado todavía no tiene el tablero: para él "tablero" es una
    // casa que no existe. Mientras se publica, se abre el Resumen de siempre.
    if (res.status === 404 || (res.ok && !Array.isArray(datos?.equipo))) redirect("/admin/resumen");
    if (!datos) return { datos: null, error: `el servidor respondió ${res.status}` };
    return { datos, error: null };
  } catch (error) {
    if (isRedirect(error)) throw error;
    return { datos: null, error: (error as Error).message };
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ cal?: string; nueva?: string }> }) {
  const [yo, { datos, error }, q] = await Promise.all([requireAdmin(), leer(), searchParams]);
  return (
    <section className="view">
      <ErrorBand error={error} />
      {datos && <Tablero inicial={datos} yo={{ id: yo.id }} hoy={hoyColima()} cal={typeof q.cal === "string" ? q.cal : null} nueva={q.nueva === "1"} />}
    </section>
  );
}
