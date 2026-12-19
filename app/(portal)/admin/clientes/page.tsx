import ClientesBoard from "@/components/panel/ClientesBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista, requireAdmin } from "@/lib/panel/session";
import type { Cliente, Obra, UsuarioPanel } from "@/lib/panel/tipos";

export const metadata = { title: "Clientes" };

export default async function Page() {
  const [clientes, obras, usuarios, yo] = await Promise.all([panelLista<Cliente>("/clientes"), panelLista<Obra>("/obras"), panelLista<UsuarioPanel>("/auth/users"), requireAdmin()]);
  return (
    <section className="view">
      <ErrorBand error={clientes.error} />
      <ClientesBoard clientes={clientes.datos} obras={obras.datos} usuarios={usuarios.datos} superadmin={!!yo.superadmin} />
    </section>
  );
}
