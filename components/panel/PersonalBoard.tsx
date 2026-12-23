"use client";

import { useState } from "react";
import { borrarTrabajador, guardarTrabajador } from "@/app/(portal)/admin/actions";
import { iniciales } from "@/lib/panel/metricas";
import { OFICIOS, trabajadorAForm, trabajadorVacio, validarTrabajador, type TrabajadorForm } from "@/lib/panel/operacion";
import type { Obra, Trabajador } from "@/lib/panel/tipos";
import { Campo, Errores, Toggle } from "./campos";
import Drawer from "./Drawer";
import { ConOtro, ElegirObras } from "./Operacion";
import { Vacio } from "./ui";
import { useAccion } from "./useAccion";

/** Operación > Personal: albañiles, pintores, electricistas… y en qué obras están. */
export default function PersonalBoard({ personal, obras }: { personal: Trabajador[]; obras: Obra[] }) {
  const [obra, setObra] = useState("");
  const [oficio, setOficio] = useState("");
  const [editando, setEditando] = useState<Trabajador | "nuevo" | null>(null);
  const titulo = new Map(obras.map((o) => [o._id, o.title]));
  const suyas = (t: Trabajador) => t.obraIds.filter((id) => titulo.has(id));
  const oficios = [...new Set(personal.map((t) => t.oficio))].sort((a, b) => a.localeCompare(b, "es"));
  const lista = personal
    .filter((t) => (!oficio || t.oficio === oficio) && (!obra || (obra === "libres" ? t.active !== false && suyas(t).length === 0 : t.obraIds.includes(obra))))
    .sort((a, b) => Number(b.active !== false) - Number(a.active !== false) || a.name.localeCompare(b.name, "es"));
  const nuevo = <button className="btn sm" onClick={() => setEditando("nuevo")}>Agregar persona <i>+</i></button>;

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Operación</span>
          <h1>Personal</h1>
          <p>Albañiles, pintores, electricistas… y en qué obras trabaja cada quien.</p>
        </div>
        <div className="acts">{nuevo}</div>
      </div>
      {personal.length === 0 ? (
        <Vacio title="Todavía no hay personal" text="Da de alta a la primera persona y marca en qué obras está trabajando.">{nuevo}</Vacio>
      ) : (
        <>
          <div className="bt-filtros">
            <select value={obra} onChange={(e) => setObra(e.target.value)} aria-label="Filtrar por obra">
              <option value="">Todas las obras</option>
              {obras.map((o) => <option key={o._id} value={o._id}>{o.title}</option>)}
              <option value="libres">Sin obra asignada</option>
            </select>
            <select value={oficio} onChange={(e) => setOficio(e.target.value)} aria-label="Filtrar por oficio">
              <option value="">Todos los oficios</option>
              {oficios.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <span className="mono">{lista.length} {lista.length === 1 ? "persona" : "personas"}</span>
          </div>
          <div className="card scroll">
            <table className="t">
              <thead><tr><th>Nombre</th><th>Oficio</th><th>Obras</th><th>Pago</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {lista.map((t) => (
                  <tr key={t._id} style={t.active === false ? { opacity: 0.55 } : undefined}>
                    <td><div className="who"><span className="a">{iniciales(t.name) || "?"}</span><span>{t.name}<small>{t.phone ? <a href={`tel:${t.phone.replace(/[^\d+]/g, "")}`}>{t.phone}</a> : "Sin teléfono"}</small></span></div></td>
                    <td>{t.oficio}</td>
                    <td><div className="of-obras">{suyas(t).length ? suyas(t).map((id) => <span key={id}>{titulo.get(id)}</span>) : <em>Sin obra</em>}</div></td>
                    <td>{t.pago || "—"}</td>
                    <td><span className={`pill ${t.active === false ? "off" : "ok"}`}>{t.active === false ? "Baja" : "Activo"}</span></td>
                    <td><button className="chip-btn" onClick={() => setEditando(t)}>Editar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.length === 0 && <p style={{ color: "var(--mute)", padding: "1rem" }}>Nadie con esos filtros.</p>}
          </div>
        </>
      )}
      {editando && <Editor key={editando === "nuevo" ? "nuevo" : editando._id} t={editando === "nuevo" ? null : editando} obras={obras} obraInicial={titulo.has(obra) ? obra : ""} onClose={() => setEditando(null)} />}
    </>
  );
}

function Editor({ t, obras, obraInicial, onClose }: { t: Trabajador | null; obras: Obra[]; obraInicial: string; onClose: () => void }) {
  const [f, setF] = useState<TrabajadorForm>(() => (t ? trabajadorAForm(t, obras) : { ...trabajadorVacio(), obraIds: obraInicial ? [obraInicial] : [] }));
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, correr } = useAccion();
  const set = <K extends keyof TrabajadorForm>(k: K, v: TrabajadorForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const fin = (r: { ok: boolean; message: string }) => (r.ok ? onClose() : setErrores([r.message]));

  function guardar() {
    const v = validarTrabajador(f);
    setErrores(v.errores);
    if (v.datos) correr(() => guardarTrabajador(t?._id ?? null, f), fin);
  }
  return (
    <Drawer title={t ? t.name : "Agregar persona"} onClose={onClose}>
      <div className="body">
        <Errores errores={errores} />
        <Campo label="Nombre"><input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Ramón Ortega" /></Campo>
        <div className="fr">
          <div className="ff"><span>Oficio</span><ConOtro label="Oficio" value={f.oficio} opciones={OFICIOS} onChange={(v) => set("oficio", v)} /></div>
          <Campo label="Teléfono"><input inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="312 000 0000" /></Campo>
        </div>
        <Campo label="Pago acordado"><input value={f.pago} onChange={(e) => set("pago", e.target.value)} placeholder="$3,500 por semana" /></Campo>
        <div className="ff"><span>Obras donde trabaja · puede ser más de una</span><ElegirObras obras={obras} value={f.obraIds} onChange={(v) => set("obraIds", v)} /></div>
        <Campo label="Notas"><textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Campo>
        <Toggle checked={f.active} onChange={(v) => set("active", v)} label={f.active ? "Activo" : "De baja: ya no trabaja con ustedes"} />
      </div>
      <div className="form-bar">
        {t && <button className="btn sm danger" disabled={pendiente} onClick={() => confirm(`¿Eliminar a ${t.name}?`) && correr(() => borrarTrabajador(t._id), fin)}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cancelar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}
