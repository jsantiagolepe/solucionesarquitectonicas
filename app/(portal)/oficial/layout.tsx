import type { Metadata } from "next";
import "./oficial.css";

export const metadata: Metadata = {
  title: { default: "Oficial de obra · aP Soluciones", template: "%s · Oficial de obra · aP Soluciones" },
  robots: { index: false, follow: false },
};

export default function OficialLayout({ children }: { children: React.ReactNode }) {
  return <div className="of">{children}</div>;
}
