"use client";

import { useMemo, useState } from "react";
import { CUADRILLAS, MATERIALES, calcularMuro } from "@/lib/panel/demo";
import { iniciales, money } from "@/lib/panel/metricas";

/* Secciones con datos de ejemplo (venían en la demo del CRM). Mismo aspecto;
   se conectarán al backend en las siguientes partes (PENDIENTES.md). */

function Seg<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map((o) => <button key={o} className={value === o ? "on" : ""} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}

export function CuadrillasDemo() {
  const [f, setF] = useState<"Todos" | "Disponible" | "En obra">("Todos");
  return (
    <>
      <div className="vh">
        <div><span className="mono" style={{ color: "var(--mute)" }}>Operación</span><h1>Cuadrillas <span className="serif">y contratistas.</span></h1><p>Albañiles, pintores, impermeabilizadores, canteros y oficios por obra.</p></div>
        <div className="acts"><Seg value={f} options={["Todos", "Disponible", "En obra"] as const} onChange={setF} /></div>
      </div>
      <div className="grid crews">
        {CUADRILLAS.filter((c) => f === "Todos" || c.estado === f).map((c) => (
          <article className="card cw" key={c.nombre}>
            <div className="top"><span className="ic"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: c.icono }} /></span><span className={`pill ${c.estado === "Disponible" ? "ok" : "ink"}`}>{c.estado}</span></div>
            <div><span className="mono" style={{ color: "var(--mute)" }}>{c.oficio}</span><h3>{c.nombre}</h3></div>
            <div>
              <div className="row"><span>Personal</span><span>{c.personas} personas</span></div>
              <div className="row"><span>Pago</span><span>{c.pago}</span></div>
              <div className="row"><span>Obra</span><span>{c.obra}</span></div>
              <div className="row"><span>Calificación</span><span className="stars">{"★".repeat(c.calif)}{"☆".repeat(5 - c.calif)}</span></div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function MaterialesDemo() {
  const cats = useMemo(() => ["Todos", ...new Set(MATERIALES.map((m) => m.categoria))] as const, []);
  const [f, setF] = useState<string>("Todos");
  const [m2, setM2] = useState(120);
  const r = calcularMuro(m2);
  return (
    <>
      <div className="vh">
        <div><span className="mono" style={{ color: "var(--mute)" }}>Operación</span><h1>Costos de <span className="serif">materiales.</span></h1><p>Precio unitario, variación del mes y existencia en bodega.</p></div>
        <div className="acts"><Seg value={f} options={cats as readonly string[]} onChange={setF} /></div>
      </div>
      <div className="grid mat">
        <div className="card scroll">
          <table className="t">
            <thead><tr><th>Material</th><th>Unidad</th><th className="r">Precio</th><th className="r">Var. mes</th><th>Proveedor</th><th>Bodega</th></tr></thead>
            <tbody>
              {MATERIALES.filter((m) => f === "Todos" || m.categoria === f).map((m) => (
                <tr key={m.nombre}>
                  <td><div className="mi"><span className="sq" style={{ background: m.color }} /><span>{m.nombre}</span></div></td>
                  <td style={{ color: "var(--mute)" }}>{m.unidad}</td>
                  <td className="r">${m.precio.toLocaleString("es-MX", { minimumFractionDigits: m.precio % 1 ? 2 : 0 })}</td>
                  <td className={`r chg ${m.variacion > 0 ? "up" : m.variacion < 0 ? "dn" : ""}`}>{m.variacion > 0 ? "▲" : m.variacion < 0 ? "▼" : "–"} {Math.abs(m.variacion).toFixed(1)}%</td>
                  <td>{m.proveedor}</td>
                  <td><span className={`pill ${m.bodega === 0 ? "ink" : m.bodega < 15 ? "warn" : "ok"}`}>{m.bodega === 0 ? "Sobre pedido" : `${m.bodega} en bodega`}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card calc" style={{ background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)" }}>
          <span className="mono" style={{ opacity: 0.55 }}>Calculadora rápida</span>
          <h3 style={{ fontSize: "1.8rem", fontWeight: 300, letterSpacing: "-.04em", marginTop: ".5rem" }}>Muro de block</h3>
          <label className="mono" style={{ color: "rgba(244,244,244,.5)" }} htmlFor="m2">Superficie de muro (m²)</label>
          <input id="m2" type="number" min={1} value={m2} onChange={(e) => setM2(+e.target.value)} style={{ color: "var(--paper)", borderColor: "var(--line-w)" }} />
          <div className="res" style={{ marginTop: "1.4rem" }}>
            {[["Block", `${r.piezas.toLocaleString("es-MX")} pzas`], ["Cemento", `${r.cemento} bultos`], ["Arena", `${r.arena} m³`], ["Costo de material", money(r.costo)]].map(([a, b]) => <div key={a}><span>{a}</span><b>{b}</b></div>)}
          </div>
          <p style={{ opacity: 0.45, fontSize: ".78rem", marginTop: "1rem", lineHeight: 1.5 }}>Incluye 5% de desperdicio. Mortero 1:4, rendimiento aproximado.</p>
        </div>
      </div>
    </>
  );
}

export function ProveedoresDemo({ proveedores }: { proveedores: import("@/lib/panel/demo").Proveedor[] }) {
  const [aviso, setAviso] = useState<string | null>(null);
  return (
    <>
      <div className="vh">
        <div><span className="mono" style={{ color: "var(--mute)" }}>Operación</span><h1>Provee<span className="serif">dores.</span></h1><p>Contacto, crédito, tiempo de entrega y compras del año.</p></div>
      </div>
      {aviso && <div className="okmsg" style={{ marginBottom: "1rem" }}>{aviso}</div>}
      <div className="card scroll">
        <table className="t">
          <thead><tr><th>Proveedor</th><th>Categoría</th><th>Crédito</th><th>Entrega</th><th className="r">Compras del año</th><th>Calificación</th><th /></tr></thead>
          <tbody>
            {proveedores.map((p) => (
              <tr key={p.nombre}>
                <td><div className="who"><span className="a">{iniciales(p.nombre)}</span><span>{p.nombre}</span></div></td>
                <td>{p.categoria}</td><td>{p.credito}</td><td>{p.entrega}</td><td className="r">{money(p.compras)}</td>
                <td className="stars">{"★".repeat(p.calif)}{"☆".repeat(5 - p.calif)}</td>
                <td><button className="chip-btn" onClick={() => setAviso(`Solicitud de cotización a ${p.nombre} (ejemplo: todavía no se envía).`)}>Cotizar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
