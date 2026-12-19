import { redirect } from "next/navigation";
import UsuariosBoard from "@/components/panel/UsuariosBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista, requireAdmin } from "@/lib/panel/session";
import type { Cliente, Obra, Oficial, UsuarioPanel } from "@/lib/panel/tipos";

export const metadata = { title: "Usuarios" };

// Solo el superadministrador da y quita accesos (el backend también lo exige).
export default async function Page() {
  const yo = await requireAdmin();
  if (!yo.superadmin) redirect("/admin");
  const [usuarios, oficiales, clientes, obras] = await Promise.all([
    panelLista<UsuarioPanel>("/auth/users"),
    panelLista<Oficial>("/oficiales"),
    panelLista<Cliente>("/clientes"),
    panelLista<Obra>("/obras"),
  ]);
  return (
    <section className="view">
      <ErrorBand error={usuarios.error} />
      <UsuariosBoard usuarios={usuarios.datos} yo={yo} oficiales={oficiales.datos} clientes={clientes.datos} obras={obras.datos} />
    </section>
  );
}
