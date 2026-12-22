import { LogoMark } from "@/components/Logo";
import { SITE, TELEFONO, mapsLinks, waLink } from "@/data/site";
import ContactForm from "./ContactForm";

export function Contacto() {
  const m = mapsLinks();
  const o = SITE.oficina;
  return (
    <section className="dark" id="contacto">
      <div className="wrap">
        <div className="sec-label"><span className="mono">Contacto</span><span className="mono">( 08 )</span></div>
        <div className="contact">
          <div>
            <h2 className="rv">Hablemos de <span className="serif">tu</span> proyecto.</h2>
            <p className="lead rv d1">
              Cuéntanos qué buscas —comprar una casa terminada, construir en tu terreno o remodelar— y te respondemos por WhatsApp.
            </p>
            <div className="c-links rv d2">
              <a href={waLink()} target="_blank" rel="noopener"><span>WhatsApp {TELEFONO}</span><span>→</span></a>
              <a href={SITE.facebook} target="_blank" rel="noopener"><span>Facebook</span><span>→</span></a>
              <a href={`mailto:${SITE.email}`}><span>{SITE.email}</span><span>→</span></a>
            </div>
          </div>
          <div className="c-right">
            <ContactForm />
            <div className="office rv d2" id="office">
              <div className="info">
                <span className="mono" style={{ color: "rgba(244,244,244,.5)" }}>Nuestra oficina</span>
                <h4>Te esperamos <span className="serif">en el estudio.</span></h4>
                <div className="rows">
                  <div><span>Dirección</span><span>{SITE.address.street}<br />{SITE.address.colonia}, {SITE.address.cp}<br />{SITE.address.locality}, {SITE.address.region}</span></div>
                  <div><span>Horario</span><span>{o.horario.map((h) => <span className="hr" key={h.dias}>{h.dias} · {h.abre.replace(/^0/, "")} a {h.cierra}</span>)}</span></div>
                  <div><span>Visitas</span><span>Con cita previa</span></div>
                </div>
                <div className="acts">
                  <a className="pri" href={m.route} target="_blank" rel="noopener">Cómo llegar <span>→</span></a>
                  <a href={m.search} target="_blank" rel="noopener">Abrir en Maps</a>
                </div>
              </div>
              <div className="map">
                <iframe src={m.embed} title="Ubicación de la oficina de aP en Colima" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                <span className="pin"><b><LogoMark strokeWidth={70} /></b></span>
                <span className="coord mono">{Math.abs(o.lat).toFixed(4)}° N · {Math.abs(o.lng).toFixed(4)}° O</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
