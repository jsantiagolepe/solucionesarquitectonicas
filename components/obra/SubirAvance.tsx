"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LIMITE_FOTOS, antiguedad, subirAvance, tomaDe, type FotoPorSubir, type Progreso } from "@/lib/obra/subida";
import { PARTIDA_GENERAL } from "@/lib/obra/bitacora";
import type { Resultado } from "@/lib/panel/tipos";
import "./subir-avance.css";

interface Vista extends FotoPorSubir { id: string; preview: string }

const hora = (d: Date) => d.toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Tomar o elegir fotos de obra, ver cuándo se tomó cada una, comentar y subir.
    Lo usan el portal de oficiales y el panel (cuando el oficial no pudo). */
export default function SubirAvance({ obras, obraInicial, crearAvance, rutaFoto, nota }: {
  /** `partidas`: las de la obra (Albañilería, Carpintería…); siempre se agrega "General". */
  obras: { _id: string; title: string; partidas?: string[] }[];
  obraInicial?: string;
  crearAvance: (obraId: string, comentario: string, partida: string) => Promise<Resultado>;
  rutaFoto: string;
  nota?: string;
}) {
  const router = useRouter();
  const [obraId, setObraId] = useState(obraInicial ?? (obras.length === 1 ? obras[0]._id : ""));
  const [fotos, setFotos] = useState<Vista[]>([]);
  const [comentario, setComentario] = useState("");
  const [partida, setPartida] = useState(PARTIDA_GENERAL);
  const partidas = [PARTIDA_GENERAL, ...(obras.find((o) => o._id === obraId)?.partidas ?? []).filter((p) => p !== PARTIDA_GENERAL)];
  const [progreso, setProgreso] = useState<Progreso | null>(null);
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string; errores: string[] } | null>(null);
  const camara = useRef<HTMLInputElement>(null);
  const galeria = useRef<HTMLInputElement>(null);
  const vivas = useRef<Vista[]>([]);
  vivas.current = fotos;
  useEffect(() => () => vivas.current.forEach((f) => URL.revokeObjectURL(f.preview)), []);

  async function agregar(lista: FileList | null) {
    if (!lista?.length) return;
    setResultado(null);
    const nuevas = await Promise.all(
      [...lista].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name)).map(async (file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: URL.createObjectURL(file),
        ...(await tomaDe(file)),
      })),
    );
    setFotos((xs) => {
      const todas = [...xs, ...nuevas];
      todas.slice(LIMITE_FOTOS).forEach((f) => URL.revokeObjectURL(f.preview));
      return todas.slice(0, LIMITE_FOTOS);
    });
  }

  function quitar(id: string) {
    setFotos((xs) => {
      const f = xs.find((x) => x.id === id);
      if (f) URL.revokeObjectURL(f.preview);
      return xs.filter((x) => x.id !== id);
    });
  }

  async function subir() {
    if (!obraId) { setResultado({ ok: false, texto: "Elige la obra.", errores: [] }); return; }
    if (!fotos.length && !comentario.trim()) { setResultado({ ok: false, texto: "Agrega al menos una foto o un comentario.", errores: [] }); return; }
    setResultado(null);
    setProgreso({ hechas: 0, total: fotos.length, errores: [] });
    const r = await subirAvance({ obraId, comentario: comentario.trim(), partida, fotos, crearAvance, rutaFoto, onProgreso: setProgreso });
    setProgreso(null);
    if (r.subidas > 0 || (r.ok && !fotos.length)) {
      fotos.forEach((f) => URL.revokeObjectURL(f.preview));
      setFotos([]);
      setComentario("");
      setPartida(PARTIDA_GENERAL);
      router.refresh();
    }
    setResultado(
      r.ok
        ? { ok: true, texto: fotos.length ? `Listo: ${r.subidas} ${r.subidas === 1 ? "foto subida" : "fotos subidas"} a ${partida}. El cliente ya las ve en su portal.` : `Listo: comentario publicado en ${partida}.`, errores: [] }
        : { ok: false, texto: r.subidas ? `Se subieron ${r.subidas} de ${fotos.length}. Vuelve a intentar con las que faltan.` : "No se pudo subir.", errores: r.errores },
    );
  }

  const subiendo = !!progreso;
  const viejas = fotos.filter((f) => antiguedad(f.tomadaEn)).length;

  return (
    <div className="sa">
      {obras.length > 1 && !obraInicial && (
        <label className="sa-obra">
          <span className="mono">Obra</span>
          <select value={obraId} onChange={(e) => { setObraId(e.target.value); setPartida(PARTIDA_GENERAL); }} disabled={subiendo}>
            <option value="">Elige la obra…</option>
            {obras.map((o) => <option key={o._id} value={o._id}>{o.title}</option>)}
          </select>
        </label>
      )}
      <div className="sa-botones">
        <button type="button" className="sa-cam" onClick={() => camara.current?.click()} disabled={subiendo}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v12H4z" /><circle cx="12" cy="13.5" r="3.5" /></svg>
          Tomar foto
        </button>
        <button type="button" className="sa-gal" onClick={() => galeria.current?.click()} disabled={subiendo}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1" /><path d="m3 16 5-5 4 4 3-3 6 6" /><circle cx="16" cy="9" r="1.5" /></svg>
          Elegir de la galería
        </button>
        <input ref={camara} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { agregar(e.target.files); e.target.value = ""; }} />
        <input ref={galeria} type="file" accept="image/*" multiple hidden onChange={(e) => { agregar(e.target.files); e.target.value = ""; }} />
      </div>
      {nota && <p className="sa-nota">{nota}</p>}

      {fotos.length > 0 && (
        <ul className="sa-fotos">
          {fotos.map((f) => {
            const vieja = antiguedad(f.tomadaEn);
            return (
              <li key={f.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.preview} alt="" />
                <span className={`sa-hora${vieja ? " vieja" : !f.tomadaEn ? " sin" : ""}`}>
                  {f.tomadaEn ? `${hora(f.tomadaEn)}${vieja ? ` · ${vieja}` : ""}` : "Sin fecha de toma"}
                </span>
                {!subiendo && <button type="button" className="sa-x" onClick={() => quitar(f.id)} aria-label="Quitar foto">×</button>}
              </li>
            );
          })}
        </ul>
      )}
      {viejas > 0 && <p className="sa-aviso">{viejas === 1 ? "Una foto no se tomó" : `${viejas} fotos no se tomaron`} al momento. Se sube igual, pero en la bitácora se verá la fecha real en que se tomó.</p>}

      {obraId && (
        <div className="sa-partida">
          <span className="mono">¿De qué son las fotos?</span>
          <div className="sa-chips" role="radiogroup" aria-label="Partida">
            {partidas.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={partida === p} className={partida === p ? "on" : ""} onClick={() => setPartida(p)} disabled={subiendo}>{p}</button>
            ))}
          </div>
        </div>
      )}

      <label className="sa-com">
        <span className="mono">Comentario (opcional)</span>
        <textarea value={comentario} onChange={(e) => setComentario(e.target.value.slice(0, 1000))} rows={3} placeholder="¿Qué se avanzó? Algo que deba saber el cliente o el estudio…" disabled={subiendo} />
      </label>

      {progreso && (
        <div className="sa-prog" role="status">
          <span>{progreso.total ? `Subiendo ${Math.min(progreso.hechas + 1, progreso.total)} de ${progreso.total}…` : "Publicando…"}</span>
          <i style={{ transform: `scaleX(${progreso.total ? progreso.hechas / progreso.total : 0.5})` }} />
        </div>
      )}
      {resultado && (
        <div className={resultado.ok ? "sa-ok" : "sa-err"} role="alert">
          {resultado.texto}
          {resultado.errores.length > 0 && <ul>{resultado.errores.map((e) => <li key={e}>{e}</li>)}</ul>}
        </div>
      )}

      <button type="button" className="btn sa-subir" onClick={subir} disabled={subiendo || (!fotos.length && !comentario.trim())}>
        {subiendo ? "Subiendo…" : fotos.length ? `Subir ${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"}` : "Publicar comentario"} <i>↑</i>
      </button>
    </div>
  );
}
