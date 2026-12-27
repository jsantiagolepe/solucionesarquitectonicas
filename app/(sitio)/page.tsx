import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import SiteEffects from "@/components/site/SiteEffects";
import HomeEffects from "@/components/home/HomeEffects";
import { Splash } from "@/components/home/Splash";
import { Hero } from "@/components/home/Hero";
import { DescargaApp } from "@/components/home/DescargaApp";
import { Estudio, Caminos } from "@/components/home/Estudio";
import { Proyectos, Lightbox } from "@/components/home/Proyectos";
import { Venta } from "@/components/home/Venta";
import { Proceso, ObraConstruida } from "@/components/home/Proceso";
import { Portal } from "@/components/home/Portal";
import { Servicios } from "@/components/home/Servicios";
import { Contacto } from "@/components/home/Contacto";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/data/site";
import { orgJsonLd, websiteJsonLd } from "@/lib/seo";
import { getCasas, getHero, getProyectos } from "@/lib/api";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  // Lo que sale al compartir por WhatsApp o Facebook. Es más corto que el título
  // de Google porque ahí solo caben dos renglones y el nombre se cortaba.
  openGraph: {
    type: "website", locale: "es_MX", siteName: SITE.name, url: "/",
    title: `Arquitectos en Colima · ${SITE.name}`,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SITE.name }],
  },
};

// Casas, proyectos y fotos vienen del backend; la página se regenera cada 5 min.
export const revalidate = 300;

export default async function Home() {
  const [casas, proyectos, hero] = await Promise.all([getCasas(), getProyectos(), getHero()]);
  return (
    <>
      <Splash />
      <Header home />
      <main>
        <Hero slides={hero} casas={casas} />
        <DescargaApp />
        <Estudio />
        <Caminos />
        <Proyectos proyectos={proyectos} />
        <Venta casas={casas} />
        <Proceso />
        <ObraConstruida />
        <Portal />
        <Servicios />
        <Contacto />
      </main>
      <Footer />
      <Lightbox />
      <JsonLd data={[orgJsonLd(), websiteJsonLd()]} />
      <SiteEffects />
      <HomeEffects />
    </>
  );
}
