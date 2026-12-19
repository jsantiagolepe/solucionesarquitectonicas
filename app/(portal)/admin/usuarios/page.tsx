import UsuariosBoard from "@/components/panel/UsuariosBoard";
import { ErrorBand } from "@/components/panel/ui";
import { panelLista, requireAdmin } from "@/lib/panel/session";
import type { UsuarioPanel } from "@/lib/panel/tipos";

export const metadata = { title: "Usuarios" };

export default async function Page() {
  const [yo, { datos, error }] = await Promise.all([requireAdmin(), panelLista<UsuarioPanel>("/auth/users")]);
  return (
    <section className="view">
      <ErrorBand error={error} />
      <UsuariosBoard usuarios={datos} yo={yo} />
    </section>
  );
}
