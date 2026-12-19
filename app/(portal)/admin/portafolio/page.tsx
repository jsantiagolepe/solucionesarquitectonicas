import PortafolioBoard from "@/components/panel/PortafolioBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista } from "@/lib/panel/session";
import type { Proyecto } from "@/lib/panel/tipos";

export const metadata = { title: "Página web" };

export default async function Page({ searchParams }: { searchParams: Promise<{ nuevo?: string }> }) {
  const [{ datos, error }, sp] = await Promise.all([panelLista<Proyecto>("/proyectos/todos"), searchParams]);
  return (
    <section className="view">
      <ErrorBand error={error} />
      <PortafolioBoard proyectos={datos} nuevo={sp.nuevo === "1"} />
    </section>
  );
}
