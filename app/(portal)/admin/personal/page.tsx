import { SinServidor } from "@/components/panel/Operacion";
import PersonalBoard from "@/components/panel/PersonalBoard";
import { panelLista } from "@/lib/panel/session";
import type { Obra, Trabajador } from "@/lib/panel/tipos";

export const metadata = { title: "Personal" };

export default async function Page() {
  const [personal, obras] = await Promise.all([panelLista<Trabajador>("/personal"), panelLista<Obra>("/obras")]);
  return (
    <section className="view">
      <SinServidor error={personal.error ?? obras.error} />
      <PersonalBoard personal={personal.datos} obras={obras.datos} />
    </section>
  );
}
