import { LOGO_D } from "@/components/Logo";
import { waLink } from "@/data/site";
import type { MiObra } from "@/lib/portal/session";

const ETAPAS = ["Proyecto", "Obra negra", "Obra gris", "Acabados", "Entregada"];
const money = (n: number) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const fecha = (s: string | null) => (s ? new Date(s).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }) : null);

/** Vista del cliente: avance, etapa, fotos y estado de cuenta de su obra. */
export default function MiObraView({ datos }: { datos: MiObra }) {
  const { cliente: c, obra: o } = datos;
  const pagado = c.contractAmount ? Math.min(100, Math.round((c.paid / c.contractAmount) * 100)) : 0;
  const etapa = o ? ETAPAS.indexOf(o.stage) : -1;
  const [portada, ...galeria] = o?.photos ?? [];
  const nombre = c.name.split(" ")[0] === "Familia" ? c.name : c.name.split(" ")[0];

  return (
    <div className="mo">
      <header className="mo-top">
        <a href="/" className="mo-brand" aria-label="aP Soluciones en arquitectura">
          <svg viewBox="260 430 750 490" aria-hidden="true"><path d={LOGO_D} /></svg>
          <span>Soluciones<small>en arquitectura</small></span>
        </a>
        <div className="mo-me">
          <span className="mono">{c.contract}</span>
          <form action="/api/cliente/logout" method="post"><button className="mo-out" type="submit">Salir</button></form>
        </div>
      </header>

      <section className="mo-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {portada ? <img src={portada} alt="" /> : <div className="mo-ph" />}
        <div className="mo-in">
          <span className="mono">Hola, {nombre}</span>
          <h1>{o ? o.title : "Tu obra"} <span className="serif">{o ? `${o.progress}%` : "en preparación."}</span></h1>
          {o && <div className="mo-bar" aria-label={`Avance ${o.progress}%`}><i style={{ transform: `scaleX(${o.progress / 100})` }} /></div>}
        </div>
      </section>

      <main className="mo-wrap">
        {o ? (
          <>
            <section className="mo-card">
              <h2 className="mono">Etapa</h2>
              <ol className="mo-steps">
                {ETAPAS.map((e, i) => <li key={e} className={i < etapa ? "ok" : i === etapa ? "on" : ""}><b>{e}</b></li>)}
              </ol>
              <dl className="mo-dl">
                <div><dt>Etapa actual</dt><dd>{o.stage}</dd></div>
                <div><dt>Entrega estimada</dt><dd>{o.delivery || "Por definir"}</dd></div>
                <div><dt>Residente de obra</dt><dd>{o.resident || "—"}</dd></div>
                <div><dt>Ubicación</dt><dd>{o.location || "—"}</dd></div>
              </dl>
              {fecha(o.updatedAt) && <p className="mo-note">Última actualización: {fecha(o.updatedAt)}</p>}
            </section>
            {galeria.length > 0 && (
              <section className="mo-card">
                <h2 className="mono">Fotos de la obra</h2>
                <div className="mo-gal">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {galeria.map((f) => <a key={f} href={f} target="_blank" rel="noopener"><img src={f} alt="" loading="lazy" /></a>)}
                </div>
              </section>
            )}
          </>
        ) : (
          <section className="mo-card"><h2 className="mono">Tu obra</h2><p>El estudio todavía no vincula tu obra a este portal. En cuanto arranque verás aquí el avance y las fotos.</p></section>
        )}

        <section className="mo-card">
          <h2 className="mono">Estado de cuenta</h2>
          <div className="mo-money">
            <div><span>Contrato</span><b>{money(c.contractAmount)}</b></div>
            <div><span>Abonado</span><b>{money(c.paid)}</b></div>
            <div className="dark"><span>Saldo</span><b>{money(c.balance)}</b></div>
          </div>
          <div className="mo-bar sm"><i style={{ transform: `scaleX(${pagado / 100})` }} /></div>
          <p className="mo-note">{pagado}% pagado{c.modelo ? ` · ${c.modelo}` : ""}{c.seller ? ` · Asesor: ${c.seller}` : ""}</p>
        </section>

        <section className="mo-card mo-help">
          <div><h2 className="mono">¿Dudas sobre tu obra?</h2><p>Escríbenos y te responde tu residente o tu asesor.</p></div>
          <a className="btn" href={waLink(`Hola, soy ${c.name} (contrato ${c.contract}). Tengo una duda sobre mi obra.`)} target="_blank" rel="noopener">WhatsApp <i>↗</i></a>
        </section>
      </main>
      <footer className="mo-foot mono"><span>© {new Date().getFullYear()} aP Soluciones en arquitectura e inmobiliaria</span><span>{c.contract}</span></footer>
    </div>
  );
}
