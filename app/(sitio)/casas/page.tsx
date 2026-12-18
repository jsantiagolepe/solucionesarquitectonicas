import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import SiteEffects from "@/components/site/SiteEffects";
import CasasGrid from "@/components/casas/CasasGrid";
import { SaleStrip } from "@/components/casas/SaleStrip";
import { JsonLd } from "@/components/JsonLd";
import { CASAS } from "@/data/casas";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo";
import { money } from "@/lib/format";

const disponibles = CASAS.filter((c) => c.st === "disp" || c.st === "pre");
const desde = Math.min(...disponibles.map((c) => c.price));

export const metadata: Metadata = {
  title: "Casas en venta en Colima · Terminadas y en preventa",
  description: `Casas en venta en Colima diseñadas y construidas por arquitectos: ${disponibles.length} disponibles desde ${money(desde)} MXN. Terminadas o en preventa, con crédito Infonavit, Fovissste o bancario.`,
  alternates: { canonical: "/casas" },
  openGraph: { title: "Casas en venta en Colima", url: "/casas", images: [{ url: CASAS[0].images[0] }] },
};

export default function CasasPage() {
  return (
    <>
      <Header />
      <main className="sub">
        <section className="page-head">
          <div className="wrap">
            <nav className="crumbs mono" aria-label="Ruta de navegación">
              <a href="/">Inicio</a><span>/</span><span aria-current="page">Casas en venta</span>
            </nav>
            <div className="sale-head">
              <h1 className="rv">Casas en venta <span className="serif">en Colima.</span></h1>
              <p className="rv d1">
                Casas que diseñamos, construimos y vendemos nosotros mismos. Terminadas para estrenar o en preventa a
                mejor precio, con crédito Infonavit, Fovissste, bancario o de contado. Desde {money(desde)} MXN.
              </p>
            </div>
          </div>
        </section>
        <section className="page-body">
          <div className="wrap">
            <CasasGrid casas={CASAS} />
            <p className="mono" style={{ color: "var(--mute)", marginTop: "1.2rem", fontSize: ".62rem" }}>Precios y datos de ejemplo para presentación</p>
            <SaleStrip />
            <div className="cta-band rv">
              <div>
                <span className="mono">¿Tienes terreno?</span>
                <h2>También <span className="serif">construimos la tuya.</span></h2>
              </div>
              <a href="/#proceso" className="send">Conoce el proceso <i>→</i></a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <JsonLd data={[breadcrumbJsonLd([{ name: "Inicio", path: "/" }, { name: "Casas en venta", path: "/casas" }]), itemListJsonLd(CASAS)]} />
      <SiteEffects />
    </>
  );
}
