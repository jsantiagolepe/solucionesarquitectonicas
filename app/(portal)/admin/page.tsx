import type { Metadata } from "next";
import AdminDemo from "@/components/portal/AdminDemo";
import "./admin.css";

export const metadata: Metadata = { title: "Panel del estudio · aP Soluciones en arquitectura e inmobiliaria" };

export default function Page() {
  return <AdminDemo />;
}
