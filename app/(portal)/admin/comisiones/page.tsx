import { ComisionesDemo } from "@/components/panel/Demos";
import { DemoBand } from "@/components/panel/ui";

export const metadata = { title: "Comisiones" };

export default function Page() {
  return (
    <section className="view">
      <DemoBand />
      <ComisionesDemo />
    </section>
  );
}
