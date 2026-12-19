import { ClientesDemo } from "@/components/panel/Demos";
import { DemoBand } from "@/components/panel/ui";

export const metadata = { title: "Clientes de obra" };

export default function Page() {
  return (
    <section className="view">
      <DemoBand />
      <ClientesDemo />
    </section>
  );
}
