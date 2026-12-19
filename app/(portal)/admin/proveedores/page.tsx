import { ProveedoresDemo } from "@/components/panel/Demos";
import { DemoBand } from "@/components/panel/ui";
import { PROVEEDORES } from "@/lib/panel/demo";

export const metadata = { title: "Proveedores" };

export default function Page() {
  return (
    <section className="view">
      <DemoBand />
      <ProveedoresDemo proveedores={PROVEEDORES} />
    </section>
  );
}
