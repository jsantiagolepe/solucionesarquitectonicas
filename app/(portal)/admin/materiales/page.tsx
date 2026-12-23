import MaterialesBoard from "@/components/panel/MaterialesBoard";
import { SinServidor } from "@/components/panel/Operacion";
import { panelLista } from "@/lib/panel/session";
import type { Compra, Obra, Proveedor } from "@/lib/panel/tipos";

export const metadata = { title: "Materiales" };

export default async function Page({ searchParams }: { searchParams: Promise<{ obra?: string; proveedor?: string }> }) {
  const [compras, obras, proveedores, sp] = await Promise.all([panelLista<Compra>("/compras"), panelLista<Obra>("/obras"), panelLista<Proveedor>("/proveedores"), searchParams]);
  const obra = typeof sp.obra === "string" ? sp.obra : "", proveedor = typeof sp.proveedor === "string" ? sp.proveedor : "";
  // El servidor vive en otra zona horaria: la fecha de hoy es la de Colima.
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
  return (
    <section className="view">
      <SinServidor error={compras.error ?? proveedores.error ?? obras.error} />
      <MaterialesBoard key={`${obra}|${proveedor}`} compras={compras.datos} obras={obras.datos} proveedores={proveedores.datos} hoy={hoy} obraInicial={obra} proveedorInicial={proveedor} />
    </section>
  );
}
