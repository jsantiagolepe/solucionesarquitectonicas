import { SinServidor } from "@/components/panel/Operacion";
import ProveedoresBoard from "@/components/panel/ProveedoresBoard";
import { panelLista } from "@/lib/panel/session";
import type { Compra, Proveedor } from "@/lib/panel/tipos";

export const metadata = { title: "Proveedores" };

export default async function Page() {
  const [proveedores, compras] = await Promise.all([panelLista<Proveedor>("/proveedores"), panelLista<Compra>("/compras")]);
  return (
    <section className="view">
      <SinServidor error={proveedores.error ?? compras.error} />
      <ProveedoresBoard proveedores={proveedores.datos} compras={compras.datos} />
    </section>
  );
}
