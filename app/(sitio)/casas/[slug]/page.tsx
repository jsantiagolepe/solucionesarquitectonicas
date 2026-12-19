import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import SiteEffects from "@/components/site/SiteEffects";
import Gallery from "@/components/casas/Gallery";
import MortgageCalc from "@/components/casas/MortgageCalc";
import { CasaCard } from "@/components/casas/CasaCard";
import { JsonLd } from "@/components/JsonLd";
import { ESTADO, casaLoc } from "@/data/casas";
import { getCasa, getCasas } from "@/lib/api";
import { waLink } from "@/data/site";
import { breadcrumbJsonLd, casaJsonLd } from "@/lib/seo";
import { money } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

// Las casas que existen al publicar se generan de una vez; una casa nueva del
// CRM se genera la primera vez que alguien la visita. Todo se refresca cada 5 min.
export const revalidate = 300;
export const dynamicParams = true;
export async function generateStaticParams() {
  return (await getCasas()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCasa((await params).slug);
  if (!c) return {};
  const estado = ESTADO[c.st].label;
  const title = c.st === "sold" ? `${c.title} · Casa vendida en Colima` : `${c.title} · ${estado === "Disponible" ? "Casa en venta" : `${estado}`} en Colima`;
  const precio = c.st === "sold" ? "" : ` ${money(c.price)} MXN.`;
  const description = `${c.title}: ${c.rec} recámaras, ${c.ban} baños, ${c.m2} m² de construcción en terreno de ${c.lote} m, Colima.${precio} ${c.desc}`.slice(0, 300);
  return {
    title,
    description,
    alternates: { canonical: `/casas/${c.slug}` },
    openGraph: { title, description, url: `/casas/${c.slug}`, images: c.images.slice(0, 4).map((url) => ({ url, alt: c.title })) },
  };
}

export default async function CasaPage({ params }: Props) {
  const c = await getCasa((await params).slug);
  if (!c) notFound();
  const e = ESTADO[c.st];
  const otras = (await getCasas()).filter((o) => o.slug !== c.slug && o.st !== "sold").slice(0, 3);
  const grid: [string, string | number][] = [
    ["Construcción", `${c.m2} m²`], ["Terreno", `${c.lote} m`], ["Recámaras", c.rec],
    ["Baños", c.ban], ["Estacionamiento", `${c.est} autos`], ["Clave", c.code],
  ];
  return (
    <>
      <Header />
      <main className="sub casa">
        <div className="wrap">
          <nav className="crumbs mono" aria-label="Ruta de navegación">
            <a href="/">Inicio</a><span>/</span><a href="/casas">Casas en venta</a><span>/</span><span aria-current="page">{c.title}</span>
          </nav>
        </div>
        <article className="f-body">
          <Gallery images={c.images} title={c.title} />
          <div className="f-info">
            <span className={`badge-st ${e.cls}`} style={{ position: "static" }}>{e.label}</span>
            <h1>{c.title}</h1>
            <span className="mono" style={{ color: "var(--mute)" }}>{casaLoc(c)} · Colima</span>
            <div className="f-price">
              {c.st === "sold" ? "Vendida" : <>{money(c.price)}{c.old && <> <s style={{ fontSize: "1rem", color: "var(--mute)" }}>{money(c.old)}</s></>} <span className="mono" style={{ fontSize: ".7rem", color: "var(--mute)" }}>MXN</span></>}
            </div>
            <dl className="f-grid">
              {grid.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <p className="f-desc">{c.desc}</p>
            <ul className="f-ams">{c.ams.map((a) => <li key={a}>{a}</li>)}</ul>
            {(c.st === "disp" || c.st === "pre") && <MortgageCalc price={c.price} />}
            <div className="f-cta">
              {c.st !== "sold" && (
                <a href={waLink(`Hola, quiero agendar una visita a ${c.title} (${c.code}).`)} className="send" target="_blank" rel="noopener">Agendar visita <i>→</i></a>
              )}
              <a href={waLink(`Hola, me interesa ${c.title} (${c.code}). ¿Me pueden dar más información?`)} className="alt" target="_blank" rel="noopener">Preguntar por WhatsApp</a>
            </div>
            <p className="mono" style={{ color: "var(--mute)", marginTop: "1rem", fontSize: ".6rem" }}>Precio y datos de ejemplo para presentación</p>
          </div>
        </article>
        {otras.length > 0 && (
          <section className="related">
            <div className="wrap">
              <div className="sec-label"><span className="mono">Otras casas en venta</span><a className="mono" href="/casas">Ver todas →</a></div>
              <div className="listings">
                {otras.map((o) => <CasaCard key={o.slug} c={{ ...o, feature: false }} />)}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <JsonLd data={[casaJsonLd(c), breadcrumbJsonLd([{ name: "Inicio", path: "/" }, { name: "Casas en venta", path: "/casas" }, { name: c.title, path: `/casas/${c.slug}` }])]} />
      <SiteEffects />
    </>
  );
}
