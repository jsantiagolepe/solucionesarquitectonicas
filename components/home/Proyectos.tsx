import Image from "next/image";
import type { Proyecto } from "@/data/proyectos";
import { pad } from "@/lib/format";

/** Carrusel horizontal de proyectos (el desplazamiento lo controla HomeEffects). */
export function Proyectos({ proyectos }: { proyectos: Proyecto[] }) {
  return (
    <section className="projects dark" id="proyectos">
      <div className="hs" id="hs">
        <div className="hs-sticky">
          <div className="wrap">
            <div className="sec-label" style={{ marginBottom: "2rem" }}>
              <span className="mono">Proyectos seleccionados</span><span className="mono">( 02 )</span>
            </div>
            <div className="hs-head">
              <h2 className="big">Obra <span className="serif">y</span> proyecto</h2>
              <div className="filters" id="filters">
                <button className="chip on" data-f="all" type="button">Todos</button>
                <button className="chip" data-f="render" type="button">Render</button>
                <button className="chip" data-f="obra" type="button">Obra</button>
                <button className="chip" data-f="interior" type="button">Interior</button>
              </div>
            </div>
          </div>
          <div className="hs-track" id="track">
            {proyectos.map((p, i) => (
              <article key={p.slug} className={`card${p.tall ? " tall" : ""}`} data-cat={p.cat} data-i={i} data-medir="proyecto"
                data-title={p.title} data-tag={p.tag} data-images={JSON.stringify(p.images)}>
                <div className="ph">
                  <Image src={p.images[0]} alt={`${p.title} · ${p.tag}`} fill sizes="(max-width:820px) 78vw, 34vw" />
                  {p.images.length > 1 && <span className="count mono">{p.images.length} fotos</span>}
                </div>
                <div className="info">
                  <h3><span className="idx mono">{pad(i + 1)}</span>{p.title}</h3>
                  <span className="tag mono">{p.cat}</span>
                </div>
              </article>
            ))}
            <div className="hs-end">
              <span className="mono" style={{ opacity: 0.5 }}>( y contando )</span>
              <p>¿Tu casa es <span className="serif">la siguiente?</span></p>
              <a href="#contacto" className="send" data-medir="cotizar_proyecto" style={{ alignSelf: "flex-start" }}>Cotizar proyecto <i>→</i></a>
            </div>
          </div>
          <div className="wrap hs-progress mono">
            <span id="hsNum">01</span><span className="s-bar"><i id="hsBar" /></span><span>Desliza →</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Lightbox() {
  return (
    <div className="lb" id="lb" role="dialog" aria-modal="true" aria-label="Galería del proyecto">
      <div className="lb-top">
        <div><span className="mono" id="lbTag" /><h4 id="lbTitle" /></div>
        <button className="lb-close" id="lbClose" aria-label="Cerrar" type="button">×</button>
      </div>
      <div className="lb-stage" id="lbStage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="lbImg" alt="" />
      </div>
      <div className="lb-bot">
        <div className="thumbs" id="lbThumbs" />
        <div style={{ display: "flex", alignItems: "center", gap: "1.2rem" }}>
          <span className="mono" id="lbCount" />
          <div className="s-nav">
            <button id="lbPrev" aria-label="Foto anterior" type="button">←</button>
            <button id="lbNext" aria-label="Foto siguiente" type="button">→</button>
          </div>
        </div>
      </div>
    </div>
  );
}
