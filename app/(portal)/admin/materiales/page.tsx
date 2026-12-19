import { MaterialesDemo } from "@/components/panel/Demos";
import { DemoBand } from "@/components/panel/ui";

export const metadata = { title: "Materiales" };

export default function Page() {
  return (
    <section className="view">
      <DemoBand />
      <MaterialesDemo />
    </section>
  );
}
