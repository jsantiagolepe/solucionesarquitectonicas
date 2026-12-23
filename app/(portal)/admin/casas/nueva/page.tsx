import CasaForm from "@/components/panel/CasaForm";
import { ErrorBand, PageHead } from "@/components/panel/ui";
import { siguienteCodigo } from "@/lib/panel/forms";
import { getLogos } from "@/lib/panel/logos-servidor";
import { panelLista } from "@/lib/panel/session";
import type { Casa, Colonia } from "@/lib/panel/tipos";

export const metadata = { title: "Nueva casa" };

export default async function Page() {
  const [casas, colonias, logos] = await Promise.all([panelLista<Casa>("/todas"), panelLista<Colonia>("/colonias"), getLogos()]);
  return (
    <section className="view">
      <PageHead kicker="Casas en venta" title="Nueva casa" serif="en venta." sub="Sus datos y sus fotos. Al publicarla aparece en la página y en /casas." />
      <ErrorBand error={casas.error} />
      <CasaForm casa={null} codigo={siguienteCodigo(casas.datos.map((c) => c.code))} orden={casas.datos.length + 1} colonias={colonias.datos} logos={logos} />
    </section>
  );
}
