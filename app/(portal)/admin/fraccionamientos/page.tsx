import ColoniasBoard from "@/components/panel/ColoniasBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista } from "@/lib/panel/session";
import type { Casa, Colonia } from "@/lib/panel/tipos";

export const metadata = { title: "Fraccionamientos" };

export default async function Page() {
  const [colonias, casas] = await Promise.all([panelLista<Colonia>("/colonias"), panelLista<Casa>("/todas")]);
  return (
    <section className="view">
      <ErrorBand error={colonias.error} />
      <ColoniasBoard colonias={colonias.datos} casas={casas.datos} />
    </section>
  );
}
