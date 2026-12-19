import type { Metadata } from "next";
import MiObraView from "@/components/portal/MiObraView";
import { requireCliente } from "@/lib/portal/session";
import "./demo/cliente.css";
import "./mi-obra.css";

export const metadata: Metadata = { title: "Mi obra · aP Soluciones en arquitectura e inmobiliaria", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Portal real del cliente: el backend solo devuelve SU contrato y SU obra. */
export default async function Page() {
  const datos = await requireCliente();
  return <MiObraView datos={datos} />;
}
