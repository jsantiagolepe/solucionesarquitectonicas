"use client";

import Link from "next/link";
import { useState } from "react";
import { borrarProveedor, guardarProveedor } from "@/app/(portal)/admin/actions";
import { iniciales } from "@/lib/panel/metricas";
import { comprasPor, GIROS, pesos, proveedorAForm, proveedorVacio, validarProveedor, type ProveedorForm } from "@/lib/panel/operacion";
import type { Compra, Proveedor } from "@/lib/panel/tipos";
import { Campo, Errores, Toggle } from "./campos";
import Drawer from "./Drawer";
import { ConOtro } from "./Operacion";
import { Vacio } from "./ui";
import { useAccion } from "./useAccion";

/** Operación > Proveedores: contacto, crédito y cuánto se les ha comprado. */
export default function ProveedoresBoard({ proveedores, compras }: { proveedores: Proveedor[]; compras: Compra[] }) {
  const [editando, setEditando] = useState<Proveedor | "nuevo" | null>(null);
  const comprado = new Map(comprasPor(compras, "proveedorId").map((x) => [x.id, x]));
  const lista = [...proveedores].sort((a, b) => Number(b.active !== false) - Number(a.active !== false) || a.name.localeCompare(b.name, "es"));
  const nuevo = <button className="btn sm" onClick={() => setEditando("nuevo")}>Agregar proveedor <i>+</i></button>;
  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Operación</span>
          <h1>Proveedores</h1>
          <p>Con quién se compra el material, sus datos y cuánto se le ha comprado.</p>
        </div>
        <div className="acts">{nuevo}</div>
      </div>
      {lista.length === 0 ? (
        <Vacio title="Todavía no hay proveedores" text="Agrega el primero para poder elegirlo al registrar el material de una obra.">{nuevo}</Vacio>
      ) : (
        <div className="card scroll">
          <table className="t">
            <thead><tr><th>Proveedor</th><th>Giro</th><th>Contacto</th><th>Crédito</th><th>Entrega</th><th className="r">Comprado</th><th /></tr></thead>
            <tbody>
              {lista.map((p) => {
                const c = comprado.get(p._id);
                return (
                  <tr key={p._id} style={p.active === false ? { opacity: 0.55 } : undefined}>
                    <td><div className="who"><span className="a">{iniciales(p.name) || "?"}</span><span>{p.name}{p.active === false && <small>Inactivo</small>}</span></div></td>
                    <td>{p.category || "—"}</td>
                    <td>{p.contact || (p.phone || p.email ? "" : "—")}{p.phone && <a style={{ display: "block", color: "var(--mute)", whiteSpace: "nowrap" }} href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}>{p.phone}</a>}{p.email && <a style={{ display: "block", color: "var(--mute)" }} href={`mailto:${p.email}`}>{p.email}</a>}</td>
                    <td>{p.credit || "—"}</td>
                    <td>{p.delivery || "—"}</td>
                    <td className="r">{c ? <Link href={`/admin/materiales?proveedor=${p._id}`} title={`${c.n} ${c.n === 1 ? "compra" : "compras"}`} style={{ textDecoration: "underline" }}>{pesos(c.total)}</Link> : "—"}</td>
                    <td><button className="chip-btn" onClick={() => setEditando(p)}>Editar</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {editando && <Editor key={editando === "nuevo" ? "nuevo" : editando._id} p={editando === "nuevo" ? null : editando} onClose={() => setEditando(null)} />}
    </>
  );
}

function Editor({ p, onClose }: { p: Proveedor | null; onClose: () => void }) {
  const [f, setF] = useState<ProveedorForm>(() => (p ? proveedorAForm(p) : proveedorVacio()));
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, correr } = useAccion();
  const set = <K extends keyof ProveedorForm>(k: K, v: ProveedorForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const fin = (r: { ok: boolean; message: string }) => (r.ok ? onClose() : setErrores([r.message]));
  function guardar() {
    const v = validarProveedor(f);
    setErrores(v.errores);
    if (v.datos) correr(() => guardarProveedor(p?._id ?? null, f), fin);
  }
  return (
    <Drawer title={p ? p.name : "Agregar proveedor"} onClose={onClose}>
      <div className="body">
        <Errores errores={errores} />
        <Campo label="Nombre"><input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Materiales del Valle" /></Campo>
        <div className="fr">
          <div className="ff"><span>Giro</span><ConOtro label="Giro" value={f.category} opciones={GIROS} onChange={(v) => set("category", v)} /></div>
          <Campo label="Persona de contacto"><input value={f.contact} onChange={(e) => set("contact", e.target.value)} /></Campo>
        </div>
        <div className="fr">
          <Campo label="Teléfono"><input inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="312 000 0000" /></Campo>
          <Campo label="Correo"><input inputMode="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></Campo>
        </div>
        <div className="fr">
          <Campo label="Crédito"><input value={f.credit} onChange={(e) => set("credit", e.target.value)} placeholder="30 días o contado" /></Campo>
          <Campo label="Tiempo de entrega"><input value={f.delivery} onChange={(e) => set("delivery", e.target.value)} placeholder="24 h" /></Campo>
        </div>
        <Campo label="Notas"><textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Campo>
        <Toggle checked={f.active} onChange={(v) => set("active", v)} label={f.active ? "Activo" : "Inactivo: no sale al registrar compras"} />
      </div>
      <div className="form-bar">
        {p && <button className="btn sm danger" disabled={pendiente} onClick={() => confirm(`¿Eliminar a ${p.name}?`) && correr(() => borrarProveedor(p._id), fin)}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cancelar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}
