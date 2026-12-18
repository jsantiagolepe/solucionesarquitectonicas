import type { Metadata, Viewport } from "next";
import { fontVars } from "@/app/fonts";
import { SITE } from "@/data/site";
import "./portal-base.css";

/* Área privada (login, portal del cliente y panel del estudio): no se indexa en buscadores. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = { themeColor: "#131313" };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
