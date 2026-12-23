import OficialTop from "@/components/oficial/OficialTop";
import { relativo } from "@/lib/obra/bitacora";
import { oficialJson, type MiPortalOficial } from "@/lib/oficial/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mis obras" };

/** Portal de oficiales: sus obras asignadas y si ya subió fotos esta semana. */
export default async function Page() {
  const { oficial, obras } = await oficialJson<MiPortalOficial>("/me");
  const ahora = Date.now();
  const pendientes = obras.filter((o) => !o.fotosSemana).length;
  return (
    <>
      <OficialTop nombre={oficial.name} />
      <main className="of-wrap">
        <p className="mono of-kick">Portal de residentes</p>
        <h1>Hola, {oficial.name.replace(/^Arq\.?\s*/i, "").split(" ")[0]}. <span className="serif">¿Qué obra visitas hoy?</span></h1>
        <p className="of-lead">
          Elige la obra, toma las fotos y súbelas ahí mismo. Queda registrada la hora en que tomas y subes cada foto, y el cliente las ve al momento.
          {obras.length > 0 && (pendientes ? ` Te faltan fotos de esta semana en ${pendientes} ${pendientes === 1 ? "obra" : "obras"}.` : " Todas tus obras tienen fotos de esta semana.")}
        </p>
        {obras.length === 0 ? (
          <div className="of-card of-vacio">Todavía no tienes obras asignadas. Pídele al estudio que te asigne las obras que visitas.</div>
        ) : (
          <ul className="of-lista">
            {obras.map((o) => (
              <li key={o._id}>
                <a href={`/oficial/obra/${o._id}`} className="of-obra">
                  <span className="of-foto">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {o.photo ? <img src={o.photo} alt="" /> : <i />}
                    <span className={`pill ${o.fotosSemana ? "ok" : "warn"}`}>{o.fotosSemana ? `${o.fotosSemana} fotos esta semana` : "Faltan fotos esta semana"}</span>
                  </span>
                  <span className="of-datos">
                    <b>{o.title}</b>
                    <small>{[o.client, o.stage, `${o.progress}%`].filter(Boolean).join(" · ")}</small>
                    <small>{o.location || ""}</small>
                    <span className="of-pie"><span className="mono">Última subida: {relativo(o.ultimaSubida, ahora)}</span><span className="of-ir">Subir fotos →</span></span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
