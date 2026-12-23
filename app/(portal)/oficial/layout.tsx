import type { Metadata } from "next";
import "./oficial.css";

export const metadata: Metadata = {
  title: { default: "Residente de obra · Soluciones en arquitectura e inmobiliaria", template: "%s · Residente de obra · Soluciones en arquitectura e inmobiliaria" },
  robots: { index: false, follow: false },
};

export default function OficialLayout({ children }: { children: React.ReactNode }) {
  return <div className="of">{children}</div>;
}
