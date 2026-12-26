import Image from "next/image";
import CasasPortada from "@/components/home/CasasPortada";
import type { Casa } from "@/data/casas";
import type { HeroSlide } from "@/lib/api";
import { aLaVenta } from "@/lib/filtros";
import { pad } from "@/lib/format";

const TICKER = [
  "Diseño arquitectónico", "Casas en venta en Colima", "Proyecto ejecutivo", "Preventa",
  "Visualización 3D", "Construcción", "Interiorismo", "Créditos Infonavit y bancarios",
];

/** Cuántas casas pasan por la portada (las destacadas van primero). */
const MAX_CASAS = 6;

export function Hero({ slides, casas }: { slides: HeroSlide[]; casas: Casa[] }) {
  const venta = aLaVenta(casas).sort((a, b) => Number(!!b.feature) - Number(!!a.feature));
  return (
    <>
      <section className="hero" id="inicio" style={{ padding: 0 }}>
        <div className="slides" id="slides">
          {slides.map((s, i) => (
            <div key={s.img} className={`slide${i === 0 ? " active" : ""}`} data-name={s.name}>
              <Image src={s.img} alt={`${s.name}, proyecto de Soluciones en arquitectura e inmobiliaria`} fill priority={i === 0} sizes="100vw" />
            </div>
          ))}
        </div>
        <div className="hero-shade" />
        <div className="geo" aria-hidden="true">
          <svg viewBox="0 0 900 900" preserveAspectRatio="xMaxYMin slice" id="geo">
            {[[120,60,860,40],[120,60,560,380],[860,40,560,380],[300,0,720,260],[640,-20,900,420],[480,560,900,520],[480,560,900,860],[760,420,900,700]].map(([x1,y1,x2,y2], k) => (
              <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} />
            ))}
          </svg>
        </div>
        <div className="axes" aria-hidden="true">
          {["A", "B", "C", "D", "E"].map((a) => <span key={a} className="axis">{a}</span>)}
        </div>
        <div className="hero-content">
          <div className="wrap">
            <div className="hero-main">
              <div>
                <p className="mono hero-kicker">Arquitectos en Colima · Diseño, construcción y venta de casas</p>
                <h1>
                  <span className="ln"><span>Diseñamos</span></span>{" "}
                  <span className="ln"><span>espacios que</span></span>{" "}
                  <span className="ln"><span className="serif">se habitan.</span></span>
                </h1>
              </div>
              <CasasPortada casas={venta.slice(0, MAX_CASAS)} total={venta.length} />
            </div>
            <div className="hero-foot">
              <p>
                Arquitectos en Colima: diseñamos, construimos y vendemos casas de líneas limpias, luz cálida y
                materiales honestos. Del primer trazo a tus escrituras.
              </p>
              <div className="hero-cta">
                <a href="#venta" className="on" data-medir="comprar_casa">Comprar una casa</a>
                <a href="#proceso" data-medir="construir_casa">Construir mi casa</a>
              </div>
              <div className="slide-meta">
                <div className="slide-name mono"><span id="sIdx">Proyecto 01</span><b id="sName">{slides[0]?.name}</b></div>
                <div className="slide-count mono">
                  <span id="sNum">01</span><span className="s-bar"><i id="sBar" /></span><span id="sTot">{pad(slides.length)}</span>
                </div>
                <div className="s-nav">
                  <button id="sPrev" aria-label="Proyecto anterior" type="button">←</button>
                  <button id="sNext" aria-label="Proyecto siguiente" type="button">→</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="ticker" aria-hidden="true">
        <div className="track">
          {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, k) => <span key={k}>{t}</span>)}
        </div>
      </div>
    </>
  );
}
