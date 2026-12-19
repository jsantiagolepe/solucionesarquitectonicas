import ObrasBoard from "@/components/panel/ObrasBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista } from "@/lib/panel/session";
import type { Obra } from "@/lib/panel/tipos";

export const metadata = { title: "Obras" };

export default async function Page({ searchParams }: { searchParams: Promise<{ nueva?: string }> }) {
  const [{ datos, error }, sp] = await Promise.all([panelLista<Obra>("/obras"), searchParams]);
  return (
    <section className="view">
      <ErrorBand error={error} />
      <ObrasBoard obras={datos} nueva={sp.nueva === "1"} />
    </section>
  );
}
