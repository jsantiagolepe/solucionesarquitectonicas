import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="sub">
        <section className="page-head nf">
          <div className="wrap">
            <span className="mono">Error 404</span>
            <h1>Esta página <span className="serif">no existe.</span></h1>
            <p>Puede que la casa ya no esté publicada. Revisa las casas disponibles o vuelve al inicio.</p>
            <div className="f-cta"><a href="/casas" className="send">Casas en venta <i>→</i></a><a href="/" className="alt">Inicio</a></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
