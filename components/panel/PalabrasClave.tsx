"use client";

import { useEffect, useMemo, useState } from "react";
import { REELS_URL, dia } from "@/lib/panel/multimedia";
import { NIVEL, PALABRAS_URL, cuantas, filtrarPalabras, leerPalabras, listaComoTexto, pedirReel, type DatosPalabras } from "@/lib/panel/palabras";
import Drawer from "./Drawer";
import "./palabras.css";

/** Multimedia > Palabras clave: qué busca la gente, qué ya se usó e ideas para reels nuevos. */
export default function PalabrasClave({ hoy, onClose }: { hoy: string; onClose: () => void }) {
  const [datos, setDatos] = useState<DatosPalabras | null>(null);
  const [falla, setFalla] = useState(false);
  const [busca, setBusca] = useState("");
  const [sinUsar, setSinUsar] = useState(false);
  const [abiertos, setAbiertos] = useState<string[]>([]);
  const [copiado, setCopiado] = useState<{ que: string; ok: boolean } | null>(null);

  useEffect(() => {
    let vivo = true;
    const leer = async (url: string) => { const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) throw new Error(url); return r.json(); };
    // Sin el índice de reels la lista sirve igual: solo no dice cuáles ya salieron en video.
    Promise.all([leer(PALABRAS_URL), leer(REELS_URL).catch(() => [])])
      .then(([palabras, reels]) => { if (vivo) setDatos(leerPalabras(palabras, reels)); })
      .catch(() => { if (vivo) setFalla(true); });
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(null), 2500);
    return () => clearTimeout(t);
  }, [copiado]);

  const temas = useMemo(() => datos?.temas ?? [], [datos]);
  const visibles = useMemo(() => filtrarPalabras(temas, busca, sinUsar), [temas, busca, sinUsar]);
  const buscando = busca.trim() !== "";

  async function copiar(que: string, texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado({ que, ok: true });
    } catch {
      setCopiado({ que, ok: false });
    }
  }
  const dice = (que: string, normal: string, bien = "Copiado") => (copiado?.que !== que ? normal : copiado.ok ? bien : "No se pudo copiar");

  return (
    <Drawer title="Palabras clave" onClose={onClose}>
      <div className="body pc">
        <p className="pc-in">Lo que la gente escribe en Google y YouTube. Con esto se hacen los textos y los reels.{datos?.revisado && <> Revisado el {dia(datos.revisado, hoy)}.</>}</p>
        {falla && <p className="pc-in bad" role="alert">No se pudo abrir la lista. Revisa tu internet y vuelve a tocar “Palabras clave”.</p>}
        {!datos && !falla && <p className="pc-in" role="status">Abriendo la lista…</p>}
        {datos && (
          <>
            <input className="pc-busca" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: cocina, terreno, Infonavit…" aria-label="Buscar una palabra" />
            <nav className="seg" aria-label="Ver todas o las que faltan por usar">
              <button className={sinUsar ? "" : "on"} aria-pressed={!sinUsar} onClick={() => setSinUsar(false)}>Todas {cuantas(temas)}</button>
              <button className={sinUsar ? "on" : ""} aria-pressed={sinUsar} onClick={() => setSinUsar(true)}>Sin usar {cuantas(filtrarPalabras(temas, "", true))}</button>
            </nav>
            {visibles.length === 0 && <p className="pc-in">{buscando ? `No hay frases con “${busca.trim()}”.` : "Ya se usaron todas."}</p>}
            <div className="pc-ts">
              {visibles.map((t) => {
                const abierto = buscando || abiertos.includes(t.id);
                const completo = temas.find((x) => x.id === t.id) ?? t;
                return (
                  <section key={t.id} className={abierto ? "on" : ""}>
                    <button className="pc-t" aria-expanded={abierto} disabled={buscando} onClick={() => setAbiertos((a) => (a.includes(t.id) ? a.filter((x) => x !== t.id) : [...a, t.id]))}>
                      <span><b>{t.tema}</b><small>{t.palabras.length} {t.palabras.length === 1 ? "frase" : "frases"}</small></span>
                      <span className={`pill ${NIVEL[t.nivel].tono}`}>{NIVEL[t.nivel].nombre}</span>
                      {!buscando && <i aria-hidden="true">{abierto ? "−" : "+"}</i>}
                    </button>
                    {abierto && (
                      <div className="pc-c">
                        {t.nota && !buscando && <p>{t.nota}</p>}
                        <ul className="pc-f">
                          {t.palabras.map((p) => (
                            <li key={p.frase}>
                              <button onClick={() => copiar(p.frase, p.frase)} title="Copiar">
                                <span>{p.frase}</span>
                                <small>{dice(p.frase, p.usos.join(" · "), "Copiada")}</small>
                              </button>
                            </li>
                          ))}
                        </ul>
                        {!buscando && t.ideas.length > 0 && (
                          <div className="pc-i">
                            <span className="mono">Ideas para un reel</span>
                            {t.ideas.map((idea) => (
                              <div key={idea}><span>{idea}</span><button className="chip-btn" onClick={() => copiar(idea, pedirReel(completo, idea))}>{dice(idea, "Pedir este reel", "Copiado, pégalo en Claude")}</button></div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>
      <div className="form-bar">
        {datos && <button className="btn sm line" onClick={() => copiar("*", listaComoTexto(visibles))} disabled={!visibles.length}>{dice("*", buscando || sinUsar ? "Copiar estas" : "Copiar todo")}</button>}
        <span className="sp" />
        <button className="btn sm" onClick={onClose}>Cerrar</button>
      </div>
    </Drawer>
  );
}
