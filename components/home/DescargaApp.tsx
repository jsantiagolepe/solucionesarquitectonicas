import { LogoMark } from "@/components/Logo";
import { TIENDAS } from "@/data/app";

/** Franja bajo la portada: la app para iPhone y Android. */
export function DescargaApp() {
  return (
    <section id="app" className="app-band" aria-labelledby="app-t">
      <div className="wrap">
        <span className="app-ico" aria-hidden="true"><LogoMark /></span>
        <div className="app-txt">
          <h2 id="app-t">Tu próxima casa, <span className="serif">en el celular.</span></h2>
          <p>Descarga gratis nuestra app: casas en venta en Colima y el avance de tu obra.</p>
        </div>
        <div className="app-links">
          {TIENDAS.map((t) => (
            <a key={t.url} href={t.url} target="_blank" rel="noopener" data-medir={t.medir} aria-label={`Descargar la app para ${t.equipo} en ${t.tienda}`}>
              <span><small className="mono">{t.equipo}</small>{t.tienda}</span><i aria-hidden="true">↗</i>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
