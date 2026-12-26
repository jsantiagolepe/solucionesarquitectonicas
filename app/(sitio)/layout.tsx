import type { Metadata, Viewport } from "next";
import { fontVars } from "@/app/fonts";
import { SITE } from "@/data/site";
import { Chrome } from "@/components/site/Footer";
import Medidor from "@/components/site/Medidor";
import "./sitio.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Arquitectos en Colima · Diseño, construcción y casas en venta | Soluciones en arquitectura e inmobiliaria",
    template: "%s | Soluciones en arquitectura e inmobiliaria",
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  publisher: SITE.name,
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: SITE.name,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export const viewport: Viewport = { themeColor: "#131313", width: "device-width", initialScale: 1 };

export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" data-scroll-behavior="smooth" className={fontVars}>
      <body>
        <Chrome />
        {children}
        <Medidor />
      </body>
    </html>
  );
}
