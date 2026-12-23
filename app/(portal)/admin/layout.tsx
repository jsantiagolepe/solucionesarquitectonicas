import type { Metadata } from "next";
import PanelShell from "@/components/panel/PanelShell";
import { alertas } from "@/lib/panel/metricas";
import { panelLista, requireAdmin } from "@/lib/panel/session";
import type { Casa, Cliente, Modelo, Obra, Oficial } from "@/lib/panel/tipos";
import "./panel.css";

// Privado: no se indexa y cada título termina con el nombre del panel.
export const metadata: Metadata = {
  title: { default: "Panel · Soluciones en arquitectura e inmobiliaria", template: "%s · Panel · Soluciones en arquitectura e inmobiliaria" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // El backend valida la sesión; sin sesión válida esto manda a /login.
  const user = await requireAdmin();
  const [obras, modelos, casas, clientes, oficiales] = await Promise.all([
    panelLista<Obra>("/obras"),
    panelLista<Modelo>("/modelos"),
    panelLista<Casa>("/todas"),
    panelLista<Cliente>("/clientes"),
    panelLista<Oficial>("/oficiales"),
  ]);
  const avisos = alertas(obras.datos, casas.datos, modelos.datos).length;
  return (
    <PanelShell
      user={user}
      conteos={{ obras: obras.datos.length, modelos: modelos.datos.length, casas: casas.datos.length, clientes: clientes.datos.length, oficiales: oficiales.datos.length }}
      avisos={avisos}
    >
      {children}
    </PanelShell>
  );
}
