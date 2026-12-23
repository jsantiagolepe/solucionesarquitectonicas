"use client";

import Link from "next/link";
import { useState } from "react";
import { borrarCompra, guardarCompra } from "@/app/(portal)/admin/actions";
import {
  calcularMuro, compraAForm, comprasPor, compraVacia, materialesConocidos, pesos, sumaCompras, totalCompra, UNIDADES, validarCompra, type CompraForm,
} from "@/lib/panel/operacion";
import type { Compra, Obra, Proveedor } from "@/lib/panel/tipos";
import { Campo, Errores, Numero } from "./campos";
import Drawer from "./Drawer";
import { Vacio } from "./ui";
import { useAccion } from "./useAccion";

const fecha = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });

/** Operación > Materiales: qué se compró para cada obra, a quién y cuánto costó. */
export default function MaterialesBoard({ compras, obras, proveedores, hoy, obraInicial, proveedorInicial }: { compras: Compra[]; obras: Obra[]; proveedores: Proveedor[]; hoy: string; obraInicial: string; proveedorInicial: string }) {
  const [obra, setObra] = useState(obraInicial);
  const [prov, setProv] = useState(proveedorInicial);
  const [editando, setEditando] = useState<Compra | "nueva" | null>(null);
  const [m2, setM2] = useState("120");
  const tObra = new Map(obras.map((o) => [o._id, o.title]));
  const tProv = new Map(proveedores.map((p) => [p._id, p.name]));
  const lista = compras.filter((c) => (!obra || c.obraId === obra) && (!prov || c.proveedorId === prov));
  const porObra = comprasPor(prov ? compras.filter((c) => c.proveedorId === prov) : compras, "obraId");
  const mayor = porObra[0]?.total || 1;
  const muro = calcularMuro(Number(m2));
  const nueva = obras.length
    ? <button className="btn sm" onClick={() => setEditando("nueva")}>Registrar compra <i>+</i></button>
    : <Link className="btn sm" href="/admin/obras?nueva=1">Registrar una obra <i>→</i></Link>;

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Operación</span>
          <h1>Materiales</h1>
          <p>Qué material se compró para cada obra, a qué proveedor y cuánto costó.</p>
        </div>
        <div className="acts">{nueva}</div>
      </div>
      {compras.length === 0 ? (
        <Vacio title="Todavía no hay compras" text={obras.length ? "Registra el primer material y elige para qué obra fue." : "Primero registra una obra; después podrás anotar su material."}>{nueva}</Vacio>
      ) : (
        <>
          <div className="card" style={{ marginBottom: "1rem" }}>
            <div className="ch" style={{ marginBottom: ".6rem" }}><h3>Material por obra</h3></div>
            <ul className="mat-ob">
              {porObra.map((x) => (
                <li key={x.id}>
                  <button type="button" aria-pressed={obra === x.id} onClick={() => setObra(obra === x.id ? "" : x.id)}>
                    <span>{tObra.get(x.id) ?? "Obra eliminada"}</span><i><u style={{ width: `${(x.total / mayor) * 100}%` }} /></i><b>{pesos(x.total)}</b>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="bt-filtros">
            <select value={obra} onChange={(e) => setObra(e.target.value)} aria-label="Filtrar por obra">
              <option value="">Todas las obras</option>
              {obras.map((o) => <option key={o._id} value={o._id}>{o.title}</option>)}
              {obra && !tObra.has(obra) && <option value={obra}>Obra eliminada</option>}
            </select>
            <select value={prov} onChange={(e) => setProv(e.target.value)} aria-label="Filtrar por proveedor">
              <option value="">Todos los proveedores</option>
              {proveedores.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
            <span className="mono">{lista.length} {lista.length === 1 ? "compra" : "compras"} · {pesos(sumaCompras(lista))}</span>
          </div>
          <div className="card scroll">
            <table className="t">
              <thead><tr><th>Fecha</th><th>Material</th><th>Obra</th><th>Proveedor</th><th className="r">Cantidad</th><th className="r">Precio</th><th className="r">Total</th><th /></tr></thead>
              <tbody>
                {lista.map((c) => (
                  <tr key={c._id}>
                    <td style={{ whiteSpace: "nowrap" }}>{fecha(c.date)}</td>
                    <td>{c.material}{c.folio && <small style={{ display: "block", color: "var(--mute)" }}>Nota {c.folio}</small>}</td>
                    <td>{tObra.get(c.obraId) ?? "Obra eliminada"}</td>
                    <td>{(c.proveedorId && tProv.get(c.proveedorId)) || "—"}</td>
                    <td className="r">{c.quantity.toLocaleString("es-MX")} {c.unit}</td>
                    <td className="r">{pesos(c.unitPrice)}</td>
                    <td className="r">{pesos(c.total)}</td>
                    <td><button className="chip-btn" onClick={() => setEditando(c)}>Editar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.length === 0 && <p style={{ color: "var(--mute)", padding: "1rem" }}>Sin compras con esos filtros.</p>}
          </div>
        </>
      )}
      <details className="card calc-m">
        <summary>Calculadora: material para un muro de block</summary>
        <div className="fr">
          <Campo label="Superficie de muro"><div className="suf"><Numero value={m2} onChange={setM2} /><em>m²</em></div></Campo>
          {[["Block", `${muro.piezas.toLocaleString("es-MX")} piezas`], ["Cemento", `${muro.cemento} bultos`], ["Arena", `${muro.arena} m³`]].map(([a, b]) => <div className="ff" key={a}><span>{a}</span><b>{b}</b></div>)}
        </div>
        <p className="note">Aproximado: block de 15×20×40, mortero 1:4 y 5 % de desperdicio.</p>
      </details>
      {editando && (
        <Editor key={editando === "nueva" ? "nueva" : editando._id} c={editando === "nueva" ? null : editando} hoy={hoy} obraInicial={tObra.has(obra) ? obra : obras.length === 1 ? obras[0]._id : ""} obras={obras} proveedores={proveedores} conocidos={materialesConocidos(compras)} onClose={() => setEditando(null)} />
      )}
    </>
  );
}

function Editor({ c, hoy, obraInicial, obras, proveedores, conocidos, onClose }: { c: Compra | null; hoy: string; obraInicial: string; obras: Obra[]; proveedores: Proveedor[]; conocidos: Compra[]; onClose: () => void }) {
  const [f, setF] = useState<CompraForm>(() => (c ? compraAForm(c) : compraVacia(hoy, obraInicial)));
  const [errores, setErrores] = useState<string[]>([]);
  const [aviso, setAviso] = useState("");
  const { pendiente, correr } = useAccion();
  const set = <K extends keyof CompraForm>(k: K, v: CompraForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const total = totalCompra(Number(f.quantity) || 0, Number(f.unitPrice) || 0);
  const fin = (r: { ok: boolean; message: string }) => (r.ok ? onClose() : setErrores([r.message]));

  // Un material ya comprado trae su unidad y su último precio.
  function material(v: string) {
    const ya = conocidos.find((x) => x.material.toLowerCase() === v.trim().toLowerCase());
    setF((x) => ({ ...x, material: v, ...(ya ? { unit: x.unit || ya.unit, unitPrice: x.unitPrice || String(ya.unitPrice) } : {}) }));
  }
  function guardar(otra: boolean) {
    const v = validarCompra(f);
    setErrores(v.errores);
    setAviso("");
    if (!v.datos) return;
    correr(() => guardarCompra(c?._id ?? null, f), (r) => {
      if (!r.ok || !otra) return fin(r);
      setAviso(`${f.material.trim()} se guardó. Agrega el siguiente de la misma nota.`);
      setF((x) => ({ ...x, material: "", unit: "", quantity: "", unitPrice: "", notes: "" }));
    });
  }
  return (
    <Drawer title={c ? "Editar compra" : "Registrar compra"} onClose={onClose}>
      <div className="body">
        <Errores errores={errores} />
        {aviso && <div className="okmsg" role="status">{aviso}</div>}
        <Campo label="Obra">
          <select value={f.obraId} onChange={(e) => set("obraId", e.target.value)}>
            <option value="">Elige…</option>
            {obras.map((o) => <option key={o._id} value={o._id}>{o.title}</option>)}
            {f.obraId && !obras.some((o) => o._id === f.obraId) && <option value={f.obraId}>Obra eliminada</option>}
          </select>
        </Campo>
        <div className="fr">
          <Campo label="Proveedor">
            <select value={f.proveedorId} onChange={(e) => set("proveedorId", e.target.value)}>
              <option value="">Sin proveedor</option>
              {proveedores.filter((p) => p.active !== false || p._id === f.proveedorId).map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </Campo>
          <Campo label="Fecha"><input type="date" value={f.date} onChange={(e) => set("date", e.target.value)} /></Campo>
          <Campo label="Nota o factura"><input value={f.folio} onChange={(e) => set("folio", e.target.value)} placeholder="Opcional" /></Campo>
        </div>
        <Campo label="Material"><input list="materiales" value={f.material} onChange={(e) => material(e.target.value)} placeholder="Cemento gris" /></Campo>
        <datalist id="materiales">{conocidos.map((x) => <option key={x._id} value={x.material} />)}</datalist>
        <div className="fr">
          <Campo label="Cantidad"><Numero value={f.quantity} onChange={(v) => set("quantity", v)} /></Campo>
          <Campo label="Unidad"><input list="unidades" value={f.unit} onChange={(e) => set("unit", e.target.value)} placeholder="Bulto" /></Campo>
          <Campo label="Precio unitario"><div className="pre"><em>$</em><Numero value={f.unitPrice} onChange={(v) => set("unitPrice", v)} /></div></Campo>
        </div>
        <datalist id="unidades">{UNIDADES.map((u) => <option key={u} value={u} />)}</datalist>
        <div className="mat-t"><span>Total</span><b>{pesos(total)}</b></div>
        <Campo label="Notas"><textarea style={{ minHeight: 70 }} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Campo>
      </div>
      <div className="form-bar">
        {c && <button className="btn sm danger" disabled={pendiente} onClick={() => confirm(`¿Eliminar la compra de ${c.material}?`) && correr(() => borrarCompra(c._id), fin)}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>{aviso ? "Cerrar" : "Cancelar"}</button>
        {!c && <button className="btn sm line" onClick={() => guardar(true)} disabled={pendiente}>Guardar y agregar otro <i>+</i></button>}
        <button className="btn sm" onClick={() => guardar(false)} disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}
