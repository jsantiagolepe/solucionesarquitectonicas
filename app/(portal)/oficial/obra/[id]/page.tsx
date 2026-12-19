import { redirect } from "next/navigation";
import SubirAvance from "@/components/obra/SubirAvance";
import BitacoraObra from "@/components/oficial/BitacoraObra";
import OficialTop from "@/components/oficial/OficialTop";
import { semanaDeObra } from "@/lib/obra/bitacora";
import { oficialJson, type AvanceOficial, type MiPortalOficial, type ObraDeOficial } from "@/lib/oficial/session";
import { crearAvanceOficial } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Subir fotos" };

/** Una obra asignada: subir las fotos de hoy y ver la bitácora. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) redirect("/oficial");
  const [{ oficial }, { obra, avances }] = await Promise.all([
    oficialJson<MiPortalOficial>("/me"),
    oficialJson<{ obra: ObraDeOficial; avances: AvanceOficial[] }>(`/obras/${id}`),
  ]);
  const semana = semanaDeObra(new Date().toISOString(), obra.startDate);
  return (
    <>
      <OficialTop nombre={oficial.name} />
      <section className="of-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {obra.photo ? <img src={obra.photo} alt="" /> : null}
        <div className="of-wrap">
          <a href="/oficial" className="of-back mono">← Mis obras</a>
          <h1>{obra.title}</h1>
          <p>{[obra.client, obra.stage, `${obra.progress}% de avance`, semana ? `semana ${semana} de obra` : ""].filter(Boolean).join(" · ")}</p>
          {(obra.location || obra.resident) && <p className="of-sub">{[obra.location, obra.resident && `Residente: ${obra.resident}`].filter(Boolean).join(" · ")}</p>}
        </div>
      </section>
      <main className="of-wrap">
        <section className="of-card">
          <h2>Fotos de hoy</h2>
          <SubirAvance
            obras={[{ _id: obra._id, title: obra.title, partidas: obra.partidas ?? [] }]}
            obraInicial={obra._id}
            crearAvance={crearAvanceOficial}
            rutaFoto="/api/oficial/foto"
            nota="Toma las fotos en la obra y súbelas al momento: se registra la hora de cada foto y la hora en que la subes."
          />
        </section>
        <section className="of-sec">
          <h2>Bitácora de la obra <small className="mono">{avances.length} {avances.length === 1 ? "registro" : "registros"}</small></h2>
          <BitacoraObra avances={avances} inicio={obra.startDate} partidas={obra.partidas ?? []} />
        </section>
      </main>
    </>
  );
}
