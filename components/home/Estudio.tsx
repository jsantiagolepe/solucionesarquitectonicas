import Image from "next/image";
import { LogoMark } from "@/components/Logo";

/* Las palabras entre *asteriscos* se muestran en cursiva */
const MANIFIESTO =
  "Creemos que una casa no se mide en metros, se mide en *luz,* en *sombra* y en la forma en que se vive cada día. Por eso trazamos volúmenes puros, abrimos el espacio al jardín y dejamos que la *madera,* el concreto y la piedra hablen por sí mismos.";

export function Estudio() {
  const words = MANIFIESTO.split(/\s+/);
  return (
    <section id="estudio">
      <div className="wrap">
        <div className="sec-label"><span className="mono">El estudio</span><span className="mono">( 01 )</span></div>
        <div className="manifest">
          <aside className="rv">
            <LogoMark className="mark" />
            <span className="mono" style={{ color: "var(--mute)" }}>Manifiesto</span>
          </aside>
          <p className="mani" id="mani">
            {words.map((w, k) => {
              const it = /^\*.*\*[,.]?$/.test(w);
              return (
                <span key={k}>
                  <span className={`w${it ? " it" : ""}`}>{w.replace(/\*/g, "")}</span>{k < words.length - 1 ? " " : ""}
                </span>
              );
            })}
          </p>
        </div>
        <div className="principles">
          <div className="pr rv">
            <span className="mono">( a ) Proporción</span>
            <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="4" width="32" height="32" /><line x1="4" y1="36" x2="36" y2="4" /></svg>
            <h3>Volúmenes puros</h3>
            <p>Cajas limpias, voladizos y marcos que ordenan la fachada sin adornos innecesarios.</p>
          </div>
          <div className="pr rv d1">
            <span className="mono">( b ) Luz</span>
            <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" /><line x1="20" y1="4" x2="20" y2="36" /></svg>
            <h3>Luz como material</h3>
            <p>Iluminación indirecta, ventanales y dobles alturas para que la casa cambie con el día.</p>
          </div>
          <div className="pr rv d2">
            <span className="mono">( c ) Materia</span>
            <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 36 20 4l16 32Z" /><line x1="12" y1="20" x2="28" y2="20" /></svg>
            <h3>Materiales honestos</h3>
            <p>Madera, concreto aparente, piedra y celosías que envejecen con dignidad.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Caminos() {
  return (
    <section className="paths">
      <div className="wrap">
        <div className="paths-head">
          <h2 className="rv">Dos formas de <span className="serif">llegar a casa.</span></h2>
          <p className="rv d1">Diseñamos y construimos por contrato sobre tu terreno, o puedes comprar una de nuestras casas, ya terminada o en preventa.</p>
        </div>
        <div className="paths-grid">
          <a href="#proceso" className="path rv" data-medir="construir_casa">
            <Image src="/img/casa-cochera.webp" alt="" fill sizes="(max-width:800px) 100vw, 50vw" />
            <div className="tagline"><span className="mono">Por contrato</span><span className="mono">A</span></div>
            <div className="in">
              <h3>Construimos <span className="serif">tu casa.</span></h3>
              <p>Tienes un terreno o una idea. La diseñamos contigo, la vemos en 3D y la construimos con supervisión y avance en tiempo real.</p>
              <span className="go"><span className="mono">Ver el proceso</span><i>→</i></span>
            </div>
          </a>
          <a href="/casas" className="path rv d1" data-medir="comprar_casa">
            <Image src="/img/obra-2.webp" alt="" fill sizes="(max-width:800px) 100vw, 50vw" />
            <div className="tagline"><span className="mono">Inmobiliaria</span><span className="mono">B</span></div>
            <div className="in">
              <h3>Compra una <span className="serif">casa nuestra.</span></h3>
              <p>Casas que diseñamos, construimos y vendemos nosotros mismos: terminadas para estrenar o en preventa a mejor precio.</p>
              <span className="go"><span className="mono">Ver casas en venta</span><i>→</i></span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
