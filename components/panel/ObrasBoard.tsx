"use client";

import { useState } from "react";
import { borrarObra, guardarObra } from "@/app/(portal)/admin/actions";
import { money, sobreEjercida } from "@/lib/panel/metricas";
import { obraAForm, obraVacia, slugify, validarObra, type ObraForm } from "@/lib/panel/forms";
import { OBRA_ETAPAS, type Obra } from "@/lib/panel/tipos";
import { EtapasEditor, PartidasEditor } from "./PortalEditors";
import Drawer from "./Drawer";
import { Campo, Errores, Fotos, Radios } from "./campos";
import { Foto, Vacio } from "./ui";
import { useAccion } from "./useAccion";

const FILTROS = ["Todas", "Obra negra", "Obra gris", "Acabados", "Proyecto", "Entregada"] as const;

export default function ObrasBoard({ obras, nueva }: { obras: Obra[]; nueva: boolean }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("Todas");
  const [editando, setEditando] = useState<Obra | "nueva" | null>(nueva ? "nueva" : null);
  const lista = obras.filter((o) => filtro === "Todas" || o.stage === filtro);

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Estudio</span>
          <h1>Obras <span className="serif">en curso.</span></h1>
          <p>Avance físico, presupuesto ejercido, residente y entrega de cada obra.</p>
        </div>
        <div className="acts">
          <div className="seg">
            {FILTROS.map((f) => (
              <button key={f} className={filtro === f ? "on" : ""} onClick={() => setFiltro(f)}>{f}</button>
            ))}
          </div>
          <button className="btn sm" onClick={() => setEditando("nueva")}>Nueva obra <i>+</i></button>
        </div>
      </div>
      {obras.length === 0 ? (
        <Vacio title="Todavía no hay obras" text="Registra la primera obra para seguir su avance y su presupuesto.">
          <button className="btn sm" onClick={() => setEditando("nueva")}>Nueva obra <i>+</i></button>
        </Vacio>
      ) : (
        <div className="grid obras">
          {lista.map((o) => {
            const pct = o.budget ? o.spent / o.budget : 0;
            return (
              <article className="card ob" key={o._id}>
                <div className="ph"><Foto src={o.photos?.[0]} w={720} alt={o.title} /><span className="pill ink">{o.stage}</span></div>
                <div className="bd">
                  <div>
                    <h3>{o.title}</h3>
                    <span style={{ color: "var(--mute)", fontSize: ".9rem" }}>{o.client || "Sin cliente"}{o.contract ? ` · ${o.contract}` : ""}</span>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".85rem", marginBottom: ".4rem" }}><span>Avance físico</span><b style={{ fontWeight: 500 }}>{o.progress}%</b></div>
                    <div className="mini"><i style={{ transform: `scaleX(${o.progress / 100})` }} /></div>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".85rem", marginBottom: ".4rem" }}><span>Ejercido {money(o.spent)}</span><span style={{ color: "var(--mute)" }}>de {money(o.budget)}</span></div>
                    <div className="budget"><i style={{ width: `${Math.min(100, pct * 100)}%`, background: sobreEjercida(o) ? "var(--bad)" : "var(--wood)" }} /></div>
                  </div>
                  <div className="meta"><div><small>Residente</small>{o.resident || "—"}</div><div><small>Entrega</small>{o.delivery || "—"}</div></div>
                  <div className="acts"><button className="chip-btn" onClick={() => setEditando(o)}>Editar</button></div>
                </div>
              </article>
            );
          })}
          {lista.length === 0 && <p style={{ color: "var(--mute)" }}>No hay obras en esta etapa.</p>}
        </div>
      )}
      {editando && <ObraEditor obra={editando === "nueva" ? null : editando} orden={obras.length + 1} onClose={() => setEditando(null)} />}
    </>
  );
}

// Etapa del panel → posición en la plantilla de la línea de tiempo.
const ETAPA_PLANTILLA: Record<Obra["stage"], number> = { Proyecto: 1, "Obra negra": 4, "Obra gris": 5, Acabados: 6, Entregada: 9 };

function ObraEditor({ obra, orden, onClose }: { obra: Obra | null; orden: number; onClose: () => void }) {
  const [f, setF] = useState<ObraForm>(obra ? obraAForm(obra) : obraVacia(orden));
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, msg, correr } = useAccion();
  const set = <K extends keyof ObraForm>(k: K, v: ObraForm[K]) => setF((x) => ({ ...x, [k]: v }));

  function guardar() {
    const v = validarObra(f);
    setErrores(v.errores);
    if (!v.datos) return;
    correr(() => guardarObra(obra?._id ?? null, f), (r) => r.ok && onClose());
  }
  function eliminar() {
    if (!obra || !confirm(`¿Eliminar la obra "${obra.title}"? Sus fotos se borran si nadie más las usa.`)) return;
    correr(() => borrarObra(obra._id), (r) => r.ok && onClose());
  }

  return (
    <Drawer title={obra ? obra.title : "Nueva obra"} onClose={onClose}>
      <div className="body">
        <div className="fr">
          <Campo label="Nombre de la obra"><input value={f.title} onChange={(e) => { set("title", e.target.value); if (!obra) set("slug", slugify(e.target.value)); }} placeholder="Residencia Blanca" /></Campo>
          <Campo label="Clave (slug)"><input value={f.slug} onChange={(e) => set("slug", e.target.value)} /></Campo>
        </div>
        <div className="fr">
          <Campo label="Cliente"><input value={f.client} onChange={(e) => set("client", e.target.value)} placeholder="Familia Ramírez" /></Campo>
          <Campo label="Contrato"><input value={f.contract} onChange={(e) => set("contract", e.target.value)} placeholder="AP-2027-001" /></Campo>
        </div>
        <Radios label="Etapa" value={f.stage} options={OBRA_ETAPAS} onChange={(v) => set("stage", v)} />
        <Campo label={`Avance físico · ${f.progress}%`}>
          <input type="range" min={0} max={100} step={1} value={f.progress} onChange={(e) => set("progress", e.target.value)} style={{ padding: 0, background: "transparent", border: 0 }} />
        </Campo>
        <div className="fr">
          <Campo label="Presupuesto (MXN)"><input inputMode="numeric" value={f.budget} onChange={(e) => set("budget", e.target.value)} placeholder="4,150,000" /></Campo>
          <Campo label="Ejercido (MXN)"><input inputMode="numeric" value={f.spent} onChange={(e) => set("spent", e.target.value)} placeholder="2,780,000" /></Campo>
        </div>
        <div className="fr">
          <Campo label="Residente de obra"><input value={f.resident} onChange={(e) => set("resident", e.target.value)} /></Campo>
          <Campo label="Entrega estimada"><input value={f.delivery} onChange={(e) => set("delivery", e.target.value)} placeholder="Abr 2027" /></Campo>
        </div>
        <Campo label="Ubicación"><input value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="Fraccionamiento, calle…" /></Campo>
        <Campo label="Notas"><textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Campo>
        <Fotos value={f.photos} onChange={(v) => set("photos", v)} carpeta="obras" label="Fotos de la obra" />
        <div className="pe-sep"><span className="mono">Portal del cliente</span><small>Lo que ve el cliente ligado a esta obra en /cliente</small></div>
        <div className="fr">
          <Campo label="Inicio de obra" hint="Para la “semana de obra”."><input type="date" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} /></Campo>
          <Campo label="Entrega estimada (fecha)" hint="Para los días restantes."><input type="date" value={f.endDate} onChange={(e) => set("endDate", e.target.value)} /></Campo>
        </div>
        <EtapasEditor value={f.etapas} onChange={(v) => set("etapas", v)} etapaActual={ETAPA_PLANTILLA[f.stage]} />
        <PartidasEditor value={f.partidas} onChange={(v) => set("partidas", v)} />
        <Errores errores={errores} />
        {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
      </div>
      <div className="form-bar">
        {obra && <button className="btn sm danger" onClick={eliminar} disabled={pendiente}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cancelar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}
