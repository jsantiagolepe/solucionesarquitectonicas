import OficialesBoard from "@/components/panel/OficialesBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista, requireAdmin } from "@/lib/panel/session";
import type { Avance, Obra, Oficial, UsuarioPanel } from "@/lib/panel/tipos";

export const metadata = { title: "Residente de obra" };

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const [oficiales, obras, avances, sp] = await Promise.all([
    panelLista<Oficial>("/oficiales"),
    panelLista<Obra>("/obras"),
    panelLista<Avance>("/avances?limit=150"),
    searchParams,
  ]);
  const [usuarios, yo] = await Promise.all([panelLista<UsuarioPanel>("/auth/users"), requireAdmin()]);
  return (
    <section className="view">
      <ErrorBand error={oficiales.error ?? avances.error} />
      <OficialesBoard oficiales={oficiales.datos} obras={obras.datos} avances={avances.datos} vistaInicial={sp.v === "bitacora" ? "bitacora" : "oficiales"} usuarios={usuarios.datos} superadmin={!!yo.superadmin} />
    </section>
  );
}
