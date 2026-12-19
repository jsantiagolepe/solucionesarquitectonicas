"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { borrarAvanceOficial, cambiarPartidaOficial, editarComentarioOficial } from "@/app/(portal)/oficial/actions";
import { PARTIDA_GENERAL, brecha, fechaHora, partidaDe, relativo, semanaDeObra } from "@/lib/obra/bitacora";
import type { AvanceOficial } from "@/lib/oficial/session";

const VENTANA_BORRAR = 2 * 3600e3;
const VENTANA_EDITAR = 24 * 3600e3;

/** Lo que ya se subió a la obra (de este oficial, de otros y del estudio). */
export default function BitacoraObra({ avances, inicio, partidas = [] }: { avances: AvanceOficial[]; inicio?: string; partidas?: string[] }) {
  const [filtro, setFiltro] = useState("");
  const usadas = [...new Set(avances.map(partidaDe))];
  const visibles = filtro ? avances.filter((a) => partidaDe(a) === filtro) : avances;
  const router = useRouter();
  const [grande, setGrande] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [ahora] = useState(() => Date.now());

  async function accion(id: string, fn: () => Promise<{ ok: boolean; message: string }>) {
    setOcupado(id);
    setError(null);
    const r = await fn();
    setOcupado(null);
    if (!r.ok) setError(r.message);
    else router.refresh();
  }

  if (!avances.length) return <p className="of-vacio">Todavía no hay fotos de esta obra. Las que subas aparecerán aquí y en el portal del cliente.</p>;
  return (
    <>
      {error && <div className="sa-err" role="alert">{error}</div>}
      {usadas.length > 1 && (
        <div className="sa-chips" style={{ marginBottom: ".8rem" }}>
          <button type="button" className={!filtro ? "on" : ""} onClick={() => setFiltro("")}>Todas</button>
          {usadas.map((p) => <button key={p} type="button" className={filtro === p ? "on" : ""} onClick={() => setFiltro(p)}>{p}</button>)}
        </div>
      )}
      <ol className="of-bit">
        {visibles.map((a) => {
          const edad = a.createdAt ? ahora - new Date(a.createdAt).getTime() : Infinity;
          const sem = semanaDeObra(a.createdAt, inicio);
          return (
            <li key={a._id} className={a.mio ? "mio" : ""}>
              <header>
                <b>{a.autor.nombre || "—"}{a.mio ? " · tú" : a.autor.tipo === "admin" ? " · estudio" : ""}</b>
                <span className="mono">{sem ? `Sem ${sem} · ` : ""}{fechaHora(a.createdAt)} · {relativo(a.createdAt, ahora)}</span>
              </header>
              <span className="sa-tag" style={{ justifySelf: "start" }}>{partidaDe(a)}</span>
              {a.comentario && <p>{a.comentario}</p>}
              {a.fotos.length > 0 && (
                <ul>
                  {a.fotos.map((f, i) => {
                    const b = brecha(f);
                    return (
                      <li key={f.url + i}>
                        <button type="button" onClick={() => setGrande(f.url)} aria-label="Ver foto">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={f.url} alt="" loading="lazy" />
                        </button>
                        <small className={b.alerta ? "alerta" : ""}>{f.tomadaEn ? `Tomada ${fechaHora(f.tomadaEn)}` : "Sin fecha de toma"}<br />{b.texto}</small>
                      </li>
                    );
                  })}
                </ul>
              )}
              {a.mio && (edad < VENTANA_EDITAR || edad < VENTANA_BORRAR) && (
                <div className="of-acts">
                  {edad < VENTANA_EDITAR && (
                    <select value={partidaDe(a)} disabled={ocupado === a._id} onChange={(e) => accion(a._id, () => cambiarPartidaOficial(a._id, e.target.value))} aria-label="Cambiar partida">
                      {[PARTIDA_GENERAL, ...partidas].filter((p, i, xs) => xs.indexOf(p) === i).map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  )}
                  {edad < VENTANA_EDITAR && (
                    <button type="button" disabled={ocupado === a._id} onClick={() => { const c = prompt("Comentario", a.comentario); if (c !== null) accion(a._id, () => editarComentarioOficial(a._id, c)); }}>Editar comentario</button>
                  )}
                  {edad < VENTANA_BORRAR && (
                    <button type="button" className="bad" disabled={ocupado === a._id} onClick={() => confirm("¿Borrar esta subida y sus fotos? Úsalo si te equivocaste de obra.") && accion(a._id, () => borrarAvanceOficial(a._id))}>Borrar</button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {grande && (
        <div className="of-lb" onClick={() => setGrande(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={grande} alt="" />
        </div>
      )}
    </>
  );
}
