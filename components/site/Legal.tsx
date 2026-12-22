import type { ReactNode } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import SiteEffects from "@/components/site/SiteEffects";
import { LEGAL } from "@/data/site";

/** Marco de /privacidad y /terminos: título, fecha y apartados (título a la izquierda, texto a la derecha). */
export function PaginaLegal({ miga, titulo, intro, children }: { miga: string; titulo: ReactNode; intro: ReactNode; children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="sub">
        <section className="page-head">
          <div className="wrap legal-head">
            <nav className="crumbs mono" aria-label="Ruta de navegación">
              <a href="/">Inicio</a><span>/</span><span aria-current="page">{miga}</span>
            </nav>
            <h1>{titulo}</h1>
            <p>{intro}</p>
            <span className="mono">Última actualización: {LEGAL.actualizado}</span>
          </div>
        </section>
        <div className="page-body">
          <div className="wrap legal">{children}</div>
        </div>
      </main>
      <Footer />
      <SiteEffects />
    </>
  );
}

export function Apartado({ titulo, id, children }: { titulo: string; id?: string; children: ReactNode }) {
  return (
    <section id={id}>
      <h2>{titulo}</h2>
      <div>{children}</div>
    </section>
  );
}

export const CorreoLegal = () => <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;
