import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import SiteEffects from "@/components/site/SiteEffects";
import HomeEffects from "@/components/home/HomeEffects";
import { Splash } from "@/components/home/Splash";
import { Hero } from "@/components/home/Hero";
import { Estudio, Caminos } from "@/components/home/Estudio";
import { Proyectos, Lightbox } from "@/components/home/Proyectos";
import { Venta } from "@/components/home/Venta";
import { Proceso, ObraConstruida } from "@/components/home/Proceso";
import { Portal } from "@/components/home/Portal";
import { Servicios } from "@/components/home/Servicios";
import { Contacto } from "@/components/home/Contacto";
import { JsonLd } from "@/components/JsonLd";
import { orgJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Splash />
      <Header home />
      <main>
        <Hero />
        <Estudio />
        <Caminos />
        <Proyectos />
        <Venta />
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
