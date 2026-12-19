import type { Metadata } from "next";
import ClienteDemo from "@/components/portal/ClienteDemo";
import "./cliente.css";

export const metadata: Metadata = { title: "Portal de clientes (demo) · aP Soluciones en arquitectura e inmobiliaria", robots: { index: false } };

/** Demostración del portal completo (planos, pagos, bitácora…) con datos de ejemplo. */
export default function Page() {
  return <ClienteDemo />;
}
