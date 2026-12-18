import type { Metadata } from "next";
import LoginDemo from "@/components/portal/LoginDemo";
import "./login.css";

export const metadata: Metadata = { title: "Acceso · aP Soluciones en arquitectura e inmobiliaria" };

export default function Page() {
  return <LoginDemo />;
}
