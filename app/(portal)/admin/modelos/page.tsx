import ModelosBoard from "@/components/panel/ModelosBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista } from "@/lib/panel/session";
import type { Modelo } from "@/lib/panel/tipos";

export const metadata = { title: "Modelos" };

export default async function Page({ searchParams }: { searchParams: Promise<{ nuevo?: string }> }) {
  const [{ datos, error }, sp] = await Promise.all([panelLista<Modelo>("/modelos"), searchParams]);
  return (
    <section className="view">
      <ErrorBand error={error} />
      <ModelosBoard modelos={datos} nuevo={sp.nuevo === "1"} />
    </section>
  );
}
