import CasasBoard from "@/components/panel/CasasBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista } from "@/lib/panel/session";
import type { Casa } from "@/lib/panel/tipos";

export const metadata = { title: "Inventario" };

export default async function Page() {
  const { datos, error } = await panelLista<Casa>("/todas");
  return (
    <section className="view">
      <ErrorBand error={error} />
      <CasasBoard casas={datos} />
    </section>
  );
}
