import { EmbudoDemo } from "@/components/panel/Demos";
import { DemoBand } from "@/components/panel/ui";

export const metadata = { title: "Embudo de ventas" };

export default function Page() {
  return (
    <section className="view">
      <DemoBand />
      <EmbudoDemo />
    </section>
  );
}
