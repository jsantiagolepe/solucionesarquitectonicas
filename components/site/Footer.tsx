import { LogoMark } from "@/components/Logo";
import { TIENDAS } from "@/data/app";
import { SITE, TELEFONO, waLink } from "@/data/site";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-logo" id="footLogo">
          <LogoMark draw />
          <span className="bar" />
          <div className="t">
            <b>Soluciones</b>en arquitectura<span className="inm">e inmobiliaria</span>
          </div>
        </div>
        <div className="foot-contact">
          <a href={waLink()} target="_blank" rel="noopener">WhatsApp {TELEFONO}</a>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          <a href={SITE.facebook} target="_blank" rel="noopener">Facebook</a>
          {TIENDAS.map((t) => <a key={t.url} href={t.url} target="_blank" rel="noopener" data-medir={t.medir}>App para {t.equipo}</a>)}
        </div>
        <div className="foot-bottom mono">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <a href="/casas">Casas en venta en Colima</a>
          <a href="/privacidad">Aviso de privacidad</a>
          <a href="/terminos">Términos</a>
          <span>{SITE.ciudad}</span>
          <a href="#">Volver arriba ↑</a>
        </div>
      </div>
    </footer>
  );
}

/** Elementos fijos de todas las páginas: retícula, cursor y botón para subir. */
export function Chrome() {
  return (
    <>
      <div className="grid-ov" aria-hidden="true">
        <i /><i /><i /><i /><i />
      </div>
      <div className="cur" aria-hidden="true" />
      <div className="cur-ring" aria-hidden="true">
        <span>VER</span>
      </div>
      <button className="totop" id="totop" aria-label="Volver arriba" type="button">
        <svg className="ring" viewBox="0 0 54 54" aria-hidden="true">
          <circle cx="27" cy="27" r="26" pathLength={1} id="totopC" />
        </svg>
        ↑
      </button>
    </>
  );
}
