import MultimediaBoard from "@/components/panel/MultimediaBoard";
import { ErrorBand, PageHead } from "@/components/panel/ui";
import type { DatosMultimedia } from "@/lib/panel/multimedia";
import { isRedirect, panelFetch, requireAdmin } from "@/lib/panel/session";

export const metadata = { title: "Multimedia" };

async function leer(): Promise<{ datos: DatosMultimedia | null; error: string | null }> {
  try {
    const res = await panelFetch("/multimedia");
    const datos = res.ok ? ((await res.json().catch(() => null)) as DatosMultimedia | null) : null;
    // Para un backend sin esta parte, "multimedia" es una casa que no existe.
    if (res.status === 404 || (res.ok && !Array.isArray(datos?.lista))) return { datos: null, error: "falta publicar el backend" };
    return datos ? { datos, error: null } : { datos: null, error: `el servidor respondió ${res.status}` };
  } catch (error) {
    if (isRedirect(error)) throw error;
    return { datos: null, error: (error as Error).message };
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ drive?: string }> }) {
  const [yo, { datos, error }, q] = await Promise.all([requireAdmin(), leer(), searchParams]);
  return (
    <section className="view">
      {datos ? <MultimediaBoard datos={datos} superadmin={yo.superadmin === true} aviso={typeof q.drive === "string" ? q.drive : null} /> : (
        <>
          <PageHead title="Multimedia" serif="para redes." sub="Tus reels e imágenes, con su texto y lo que ya se publicó." />
          <ErrorBand error={error} />
        </>
      )}
    </section>
  );
}
