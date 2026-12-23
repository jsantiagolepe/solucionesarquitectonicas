import ObrasBoard from "@/components/panel/ObrasBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista } from "@/lib/panel/session";
import type { Compra, Obra, Oficial, Trabajador } from "@/lib/panel/tipos";

export const metadata = { title: "Obras" };

export default async function Page({ searchParams }: { searchParams: Promise<{ nueva?: string }> }) {
  // Personal y compras son un extra: si fallan, las obras se ven igual.
  const [{ datos, error }, oficiales, personal, compras, sp] = await Promise.all([
    panelLista<Obra>("/obras"), panelLista<Oficial>("/oficiales"), panelLista<Trabajador>("/personal"), panelLista<Compra>("/compras"), searchParams,
  ]);
  return (
    <section className="view">
      <ErrorBand error={error} />
      <ObrasBoard obras={datos} oficiales={oficiales.error ? null : oficiales.datos} personal={personal.datos} compras={compras.datos} nueva={sp.nueva === "1"} />
    </section>
  );
}
