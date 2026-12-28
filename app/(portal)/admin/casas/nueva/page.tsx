import CasaForm from "@/components/panel/CasaForm";
import { ErrorBand, PageHead } from "@/components/panel/ui";
import { getIaMuebles } from "@/lib/panel/amueblado-servidor";
import { getLogos } from "@/lib/panel/logos-servidor";
import { panelLista } from "@/lib/panel/session";
import type { Casa, Colonia } from "@/lib/panel/tipos";

export const metadata = { title: "Nueva casa" };

export default async function Page() {
  const [casas, colonias, logos, ia] = await Promise.all([panelLista<Casa>("/todas"), panelLista<Colonia>("/colonias"), getLogos(), getIaMuebles()]);
  return (
    <section className="view">
      <PageHead kicker="Casas en venta" title="Nueva casa" />
      <ErrorBand error={casas.error} />
      <CasaForm casa={null} existentes={casas.datos.map(({ code, slug }) => ({ code, slug }))} orden={casas.datos.length + 1} colonias={colonias.datos} logos={logos} ia={ia} />
    </section>
  );
}
