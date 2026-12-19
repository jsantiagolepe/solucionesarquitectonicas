"use client";

import { useState } from "react";
import { borrarModelo, guardarModelo } from "@/app/(portal)/admin/actions";
import { margen, money } from "@/lib/panel/metricas";
import { modeloAForm, modeloVacio, slugify, validarModelo, type ModeloForm } from "@/lib/panel/forms";
import type { Modelo } from "@/lib/panel/tipos";
import Drawer from "./Drawer";
import { Campo, Errores, Fotos, Toggle } from "./campos";
import { Foto, Vacio } from "./ui";
import { useAccion } from "./useAccion";

export default function ModelosBoard({ modelos, nuevo }: { modelos: Modelo[]; nuevo: boolean }) {
  const [editando, setEditando] = useState<Modelo | "nuevo" | null>(nuevo ? "nuevo" : null);
  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Estudio</span>
          <h1>Catálogo de <span className="serif">modelos.</span></h1>
          <p>Prototipos listos para cotizar o construir: precio de venta, costo estimado y margen.</p>
        </div>
        <div className="acts"><button className="btn sm" onClick={() => setEditando("nuevo")}>Nuevo modelo <i>+</i></button></div>
      </div>
      {modelos.length === 0 ? (
        <Vacio title="Todavía no hay modelos" text="Agrega tus prototipos con su precio y costo para cotizar más rápido.">
          <button className="btn sm" onClick={() => setEditando("nuevo")}>Nuevo modelo <i>+</i></button>
        </Vacio>
      ) : (
        <div className="grid models">
          {modelos.map((m) => (
            <article className="card md" key={m._id}>
              <div className="ph">
                <Foto src={m.photos?.[0]} w={720} alt={m.title} />
                <span className="mono">{Math.round(margen(m.price, m.cost) * 100)}% margen</span>
                {m.status === false && <span className="pill off" style={{ background: "var(--white)" }}>Inactivo</span>}
              </div>
              <div className="bd">
                <h3>{m.title}</h3>
                <div className="specs">
                  <div><b>{m.m2build || "—"}</b><small>m² const.</small></div>
                  <div><b>{m.lotSize || "—"}</b><small>Terreno</small></div>
                  <div><b>{m.rooms ?? "—"}</b><small>Recámaras</small></div>
                  <div><b>{m.toilets ?? "—"}</b><small>Baños</small></div>
                </div>
                <div className="price">
                  <div><small className="mono">Precio de venta</small><b>{money(m.price)}</b></div>
                  <div style={{ textAlign: "right" }}>
                    <small className="mono">Costo estimado</small><span>{money(m.cost)}</span>
                    {m.m2build ? <small>{money(m.price / m.m2build)} / m²</small> : null}
                  </div>
                </div>
                <div className="acts" style={{ marginTop: ".8rem" }}><button className="chip-btn" onClick={() => setEditando(m)}>Editar</button></div>
              </div>
            </article>
          ))}
        </div>
      )}
      {editando && <ModeloEditor modelo={editando === "nuevo" ? null : editando} orden={modelos.length + 1} onClose={() => setEditando(null)} />}
    </>
  );
}

function ModeloEditor({ modelo, orden, onClose }: { modelo: Modelo | null; orden: number; onClose: () => void }) {
  const [f, setF] = useState<ModeloForm>(modelo ? modeloAForm(modelo) : modeloVacio(orden));
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, msg, correr } = useAccion();
  const set = <K extends keyof ModeloForm>(k: K, v: ModeloForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const p = Number(String(f.price).replace(/[^\d.]/g, "")) || 0;
  const c = Number(String(f.cost).replace(/[^\d.]/g, "")) || 0;

  function guardar() {
    const v = validarModelo(f);
    setErrores(v.errores);
    if (!v.datos) return;
    correr(() => guardarModelo(modelo?._id ?? null, f), (r) => r.ok && onClose());
  }
  function eliminar() {
    if (!modelo || !confirm(`¿Eliminar el modelo "${modelo.title}"?`)) return;
    correr(() => borrarModelo(modelo._id), (r) => r.ok && onClose());
  }

  return (
    <Drawer title={modelo ? modelo.title : "Nuevo modelo"} onClose={onClose}>
      <div className="body">
        <div className="fr">
          <Campo label="Nombre"><input value={f.title} onChange={(e) => { set("title", e.target.value); if (!modelo) set("slug", slugify(e.target.value)); }} placeholder="Modelo Volado" /></Campo>
          <Campo label="Clave (slug)"><input value={f.slug} onChange={(e) => set("slug", e.target.value)} /></Campo>
        </div>
        <div className="fr">
          <Campo label="Construcción (m²)"><input inputMode="decimal" value={f.m2build} onChange={(e) => set("m2build", e.target.value)} /></Campo>
          <Campo label="Terreno"><input value={f.lotSize} onChange={(e) => set("lotSize", e.target.value)} placeholder="10 × 25" /></Campo>
          <Campo label="Niveles"><input inputMode="numeric" value={f.levels} onChange={(e) => set("levels", e.target.value)} /></Campo>
        </div>
        <div className="fr">
          <Campo label="Recámaras"><input inputMode="numeric" value={f.rooms} onChange={(e) => set("rooms", e.target.value)} /></Campo>
          <Campo label="Baños"><input inputMode="decimal" value={f.toilets} onChange={(e) => set("toilets", e.target.value)} placeholder="2.5" /></Campo>
        </div>
        <div className="fr">
          <Campo label="Precio de venta (MXN)"><input inputMode="numeric" value={f.price} onChange={(e) => set("price", e.target.value)} /></Campo>
          <Campo label="Costo estimado (MXN)" hint={p > 0 ? `Margen: ${Math.round(((p - c) / p) * 100)}%` : undefined}><input inputMode="numeric" value={f.cost} onChange={(e) => set("cost", e.target.value)} /></Campo>
        </div>
        <Campo label="Descripción"><textarea value={f.description} onChange={(e) => set("description", e.target.value)} /></Campo>
        <Fotos value={f.photos} onChange={(v) => set("photos", v)} carpeta="modelos" label="Renders y fotos" />
        <Toggle checked={f.status} onChange={(v) => set("status", v)} label="Activo en el catálogo" />
        <Errores errores={errores} />
        {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
      </div>
      <div className="form-bar">
        {modelo && <button className="btn sm danger" onClick={eliminar} disabled={pendiente}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cancelar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}
