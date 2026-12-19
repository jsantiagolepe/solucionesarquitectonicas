import ClientesBoard from "@/components/panel/ClientesBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista } from "@/lib/panel/session";
import type { Cliente, Obra } from "@/lib/panel/tipos";

export const metadata = { title: "Clientes" };

export default async function Page() {
  const [clientes, obras] = await Promise.all([panelLista<Cliente>("/clientes"), panelLista<Obra>("/obras")]);
  return (
    <section className="view">
      <ErrorBand error={clientes.error} />
      <ClientesBoard clientes={clientes.datos} obras={obras.datos} />
    </section>
  );
}
