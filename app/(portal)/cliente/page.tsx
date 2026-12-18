import type { Metadata } from "next";
import ClienteDemo from "@/components/portal/ClienteDemo";
import "./cliente.css";

export const metadata: Metadata = { title: "Mi obra · aP Soluciones en arquitectura e inmobiliaria" };

export default function Page() {
  return <ClienteDemo />;
}
