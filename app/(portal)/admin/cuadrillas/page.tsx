import { CuadrillasDemo } from "@/components/panel/Demos";
import { DemoBand } from "@/components/panel/ui";

export const metadata = { title: "Cuadrillas" };

export default function Page() {
  return (
    <section className="view">
      <DemoBand />
      <CuadrillasDemo />
    </section>
  );
}
