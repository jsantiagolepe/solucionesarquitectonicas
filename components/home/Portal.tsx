/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { PORTAL_ICONS } from "@/data/portal";


const FEATS = [
  ["etapas", "Avance por etapa", "De los planos a la escritura, con porcentaje y fechas reales."],
  ["fotos", "Fotos cada semana", "Galería de obra tomada en sitio por el residente."],
  ["planos", "Planos digitales", "Plantas, fachadas e instalaciones autorizadas, siempre a la mano."],
  ["pagos", "Pagos transparentes", "Cada estimación ligada a un avance que puedes ver."],
  ["notaria", "Documentos y notaría", "Contrato, licencia y seguimiento hasta tus escrituras."],
  ["chat", "Bitácora directa", "Comentas, preguntas y apruebas acabados desde el portal."],
];

const JOURNEY = [["Anteproyecto", "Feb"], ["Proyecto", "Mar"], ["Licencias", "Abr"], ["Obra negra", "Jun"], ["Obra gris", "Oct"], ["Acabados", "Dic · ahora"], ["Entrega", "Abr"], ["Escrituras", "May"]];

export function Portal() {
  return (
    <section className="portal" id="portal">
      <div className="wrap">
        <div className="sec-label"><span className="mono">Portal del cliente</span><span className="mono">( 06 )</span></div>
        <div className="portal-grid">
          <div>
            <h2 className="rv">Tu obra, <span className="serif">en tiempo real.</span></h2>
            <p className="lead rv d1">
              Desde que firmas tu contrato o apartas una casa en preventa, recibes acceso a tu portal privado. Ves cómo
              avanza tu casa semana a semana, sin tener que pedir fotos ni llamar para preguntar.
            </p>
            <ul className="feat rv d2">
              {FEATS.map(([k, t, d]) => (
                <li key={k}>
                  <span className="fi"><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PORTAL_ICONS[k] }} /></span>
                  <div><b>{t}</b><span>{d}</span></div>
                </li>
              ))}
            </ul>
            <div className="p-ctas rv d3">
              <a href="/login" className="send">Ver demo del portal <i>→</i></a>
              <a href="/login" className="ghost">Ya soy cliente</a>
            </div>
          </div>
          <div className="stage rv d1" id="stage">
            <a className="browser" id="browser" href="/login" aria-label="Abrir demo del portal del cliente">
              <div className="b-bar"><span><i /><i /><i /></span><span className="b-url">portal · Residencia Blanca · en vivo</span><span style={{ width: 46 }} /></div>
              <div className="screen"><img src="/img/portal-desktop.webp" alt="Vista del portal del cliente en computadora" loading="lazy" /></div>
            </a>
            <div className="phone"><div className="phone-scr"><img src="/img/portal-movil.webp" alt="Portal del cliente en celular" loading="lazy" style={{ "--t": "38s" } as CSSProperties} /></div></div>
            <div className="ring-card">
              <svg viewBox="0 0 70 70" aria-hidden="true"><circle className="rb" cx="35" cy="35" r="30" /><circle className="rf" cx="35" cy="35" r="30" pathLength={1} /></svg>
              <div><small className="mono">Avance total</small><b>72%</b><small>Acabados · Semana 34</small></div>
            </div>
            <div className="toasts" id="toasts" aria-hidden="true" />
          </div>
        </div>
        <div className="journey rv">
          <div className="j-track">
            <span className="j-line" /><span className="j-fill" /><span className="j-dot" />
            {JOURNEY.map(([a, b]) => <div key={a} className="j-st"><b>{a}</b><small className="mono">{b}</small></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}
