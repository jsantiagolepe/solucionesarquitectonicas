"use client";

import { useState } from "react";
import { borrarProyecto, cambiarProyecto, guardarProyecto } from "@/app/(portal)/admin/actions";
import { proyectoAForm, proyectoVacio, slugify, validarProyecto, type ProyectoForm } from "@/lib/panel/forms";
import type { Proyecto } from "@/lib/panel/tipos";
import Drawer from "./Drawer";
import { Campo, Errores, Fotos, Radios, Toggle } from "./campos";
import { Foto, Vacio } from "./ui";
import { useAccion } from "./useAccion";

const CAT: [Proyecto["category"], string][] = [["render", "Render"], ["obra", "Obra"], ["interior", "Interior"]];

/** Proyectos del carrusel "Obra y proyecto" y del slider de la portada. */
export default function PortafolioBoard({ proyectos, nuevo }: { proyectos: Proyecto[]; nuevo: boolean }) {
  const [editando, setEditando] = useState<Proyecto | "nuevo" | null>(nuevo ? "nuevo" : null);
  const { pendiente, msg, correr } = useAccion();
  const hero = proyectos.filter((p) => p.hero && p.status !== false).length;

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Configuración</span>
          <h1>Página <span className="serif">web.</span></h1>
          <p>El portafolio de la portada: qué proyectos salen, en qué orden y cuáles van en el slider principal ({hero} ahora).</p>
        </div>
        <div className="acts">
          <a href="/" target="_blank" rel="noopener" className="btn sm line">Ver la página <i>↗</i></a>
          <button className="btn sm" onClick={() => setEditando("nuevo")}>Nuevo proyecto <i>+</i></button>
        </div>
      </div>
      {msg && <div className={msg.ok ? "okmsg" : "errs"} style={{ marginBottom: "1rem" }}>{msg.text}</div>}
      {proyectos.length === 0 ? (
        <Vacio title="Todavía no hay proyectos en el backend" text="La página muestra los proyectos de respaldo hasta que agregues el primero (o corras el seed).">
          <button className="btn sm" onClick={() => setEditando("nuevo")}>Nuevo proyecto <i>+</i></button>
        </Vacio>
      ) : (
        <div className="list-rows">
          {proyectos.map((p, i) => (
            <div className={`row-p${p.status === false ? " off" : ""}`} key={p._id}>
              <Foto src={p.photos?.[0]} w={240} alt={p.title} />
              <div>
                <h3><span className="mono" style={{ color: "var(--mute)", marginRight: ".6rem" }}>{String(i + 1).padStart(2, "0")}</span>{p.title}</h3>
                <small>{p.category} · {p.tag || "sin etiqueta"} · {p.photos?.length ?? 0} fotos{p.hero ? " · en el slider" : ""}</small>
              </div>
              <div className="acts">
                <label className="toggle"><input type="checkbox" checked={!!p.hero} disabled={pendiente} onChange={(e) => correr(() => cambiarProyecto(p._id, { hero: e.target.checked }))} />Slider</label>
                <label className="toggle"><input type="checkbox" checked={p.status !== false} disabled={pendiente} onChange={(e) => correr(() => cambiarProyecto(p._id, { status: e.target.checked }))} />Publicado</label>
                <button className="chip-btn" onClick={() => setEditando(p)}>Editar</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {editando && <ProyectoEditor proyecto={editando === "nuevo" ? null : editando} orden={proyectos.length + 1} onClose={() => setEditando(null)} />}
    </>
  );
}

function ProyectoEditor({ proyecto, orden, onClose }: { proyecto: Proyecto | null; orden: number; onClose: () => void }) {
  const [f, setF] = useState<ProyectoForm>(proyecto ? proyectoAForm(proyecto) : proyectoVacio(orden));
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, msg, correr } = useAccion();
  const set = <K extends keyof ProyectoForm>(k: K, v: ProyectoForm[K]) => setF((x) => ({ ...x, [k]: v }));

  function guardar() {
    const v = validarProyecto(f);
    setErrores(v.errores);
    if (!v.datos) return;
    correr(() => guardarProyecto(proyecto?._id ?? null, f), (r) => r.ok && onClose());
  }
  function eliminar() {
    if (!proyecto || !confirm(`¿Quitar "${proyecto.title}" del portafolio?`)) return;
    correr(() => borrarProyecto(proyecto._id), (r) => r.ok && onClose());
  }

  return (
    <Drawer title={proyecto ? proyecto.title : "Nuevo proyecto"} onClose={onClose}>
      <div className="body">
        <div className="fr">
          <Campo label="Nombre"><input value={f.title} onChange={(e) => { set("title", e.target.value); if (!proyecto) set("slug", slugify(e.target.value)); }} placeholder="Casa Volado" /></Campo>
          <Campo label="Clave (slug)"><input value={f.slug} onChange={(e) => set("slug", e.target.value)} /></Campo>
        </div>
        <Radios label="Tipo" value={f.category} options={CAT} onChange={(v) => set("category", v)} />
        <Campo label="Etiqueta" hint="La línea corta bajo el nombre."><input value={f.tag} onChange={(e) => set("tag", e.target.value)} placeholder="Residencial · Dos niveles" /></Campo>
        <Campo label="Descripción"><textarea value={f.description} onChange={(e) => set("description", e.target.value)} /></Campo>
        <Fotos value={f.photos} onChange={(v) => set("photos", v)} carpeta="proyectos" />
        <div className="fr">
          <Toggle checked={f.hero} onChange={(v) => set("hero", v)} label="En el slider de la portada" />
          <Toggle checked={f.tall} onChange={(v) => set("tall", v)} label="Foto vertical" />
          <Toggle checked={f.status} onChange={(v) => set("status", v)} label="Publicado" />
        </div>
        <Campo label="Orden" hint="Menor primero."><input inputMode="numeric" value={f.order} onChange={(e) => set("order", e.target.value)} /></Campo>
        <Errores errores={errores} />
        {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
      </div>
      <div className="form-bar">
        {proyecto && <button className="btn sm danger" onClick={eliminar} disabled={pendiente}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cancelar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}
