"use client";

import { useEffect, useMemo, useState } from "react";
import { CLIENTES, COMISIONES, CUADRILLAS, EMBUDO, MATERIALES, calcularMuro, type EtapaEmbudo, type Prospecto } from "@/lib/panel/demo";
import { corto, iniciales, money } from "@/lib/panel/metricas";

/* Secciones con datos de ejemplo (venían en la demo del CRM). Mismo aspecto;
   se conectarán al backend en las siguientes partes (PENDIENTES.md). */

function Seg<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map((o) => <button key={o} className={value === o ? "on" : ""} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}

export function ClientesDemo() {
  const [f, setF] = useState<"Todos" | "En obra" | "Entregado" | "Atrasado">("Todos");
  const lista = CLIENTES.filter((c) => f === "Todos" || c.estado === f);
  return (
    <>
      <div className="vh">
        <div><span className="mono" style={{ color: "var(--mute)" }}>Estudio</span><h1>Clientes <span className="serif">de obra.</span></h1><p>Contratos de construcción: etapa, saldo y vendedor asignado.</p></div>
        <div className="acts"><Seg value={f} options={["Todos", "En obra", "Entregado", "Atrasado"] as const} onChange={setF} /></div>
      </div>
      <div className="card scroll">
        <table className="t">
          <thead><tr><th>Cliente</th><th>Contrato</th><th>Modelo</th><th>Etapa</th><th>Avance</th><th className="r">Contrato</th><th className="r">Saldo</th><th>Vendedor</th><th>Estado</th></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.contrato}>
                <td><div className="who"><span className="a">{iniciales(c.nombre)}</span><span>{c.nombre}</span></div></td>
                <td className="mono" style={{ fontSize: ".72rem", whiteSpace: "nowrap" }}>{c.contrato}</td>
                <td>{c.modelo}</td><td>{c.etapa}</td>
                <td><div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}><div className="mini" style={{ flex: 1 }}><i style={{ transform: `scaleX(${c.avance / 100})` }} /></div><span className="mono" style={{ fontSize: ".68rem" }}>{c.avance}%</span></div></td>
                <td className="r">{money(c.contratoMonto)}</td><td className="r">{c.saldo ? money(c.saldo) : "—"}</td><td>{c.vendedor}</td>
                <td><span className={`pill ${c.estado === "Atrasado" ? "bad" : c.estado === "Entregado" ? "ok" : "ink"}`}>{c.estado}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function EmbudoDemo() {
  const [pipe, setPipe] = useState(EMBUDO);
  const [drag, setDrag] = useState<{ de: EtapaEmbudo; id: string } | null>(null);
  const [over, setOver] = useState<EtapaEmbudo | null>(null);
  const total = Object.values(pipe).flat().reduce((a, x) => a + x.valor, 0);
  function soltar(a: EtapaEmbudo) {
    setOver(null);
    if (!drag || drag.de === a) return;
    setPipe((p) => {
      const item = p[drag.de].find((x) => x.id === drag.id) as Prospecto;
      return { ...p, [drag.de]: p[drag.de].filter((x) => x.id !== drag.id), [a]: [...p[a], item] };
    });
    setDrag(null);
  }
  return (
    <>
      <div className="vh">
        <div><span className="mono" style={{ color: "var(--mute)" }}>Casas en venta</span><h1>Embudo <span className="serif">de ventas.</span></h1><p>Arrastra cada tarjeta para cambiar su etapa: de prospecto a escrituras.</p></div>
        <div className="mono" style={{ color: "var(--mute)" }}>Valor en embudo · {corto(total)}</div>
      </div>
      <div className="kanban">
        {(Object.keys(pipe) as EtapaEmbudo[]).map((k) => (
          <div key={k} className={`kcol${over === k ? " over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(k); }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); soltar(k); }}>
            <header><b>{k}</b><small>{pipe[k].length} · {corto(pipe[k].reduce((a, x) => a + x.valor, 0))}</small></header>
            {pipe[k].map((c) => (
              <div key={c.id} className={`kc${drag?.id === c.id ? " drag" : ""}`} draggable onDragStart={() => setDrag({ de: k, id: c.id })} onDragEnd={() => setDrag(null)}>
                <b>{c.nombre}</b><small>{c.interes}</small>
                <div className="f"><span>{money(c.valor)}</span><span className="who"><span className="a" style={{ width: 26, height: 26, fontSize: ".6rem" }}>{iniciales(c.nombre)}</span></span></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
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

export function ComisionesDemo() {
  const [com, setCom] = useState(COMISIONES);
  const [w, setW] = useState(false);
  useEffect(() => { const t = setTimeout(() => setW(true), 60); return () => clearTimeout(t); }, []);
  const asesores = [...new Set(com.map((c) => c.asesor))];
  const tot = asesores.map((a) => {
    const r = com.filter((c) => c.asesor === a);
    return { a, pag: r.filter((c) => c.estado === "Pagada").reduce((s, c) => s + (c.valor * c.pct) / 100, 0), pen: r.filter((c) => c.estado !== "Pagada").reduce((s, c) => s + (c.valor * c.pct) / 100, 0) };
  });
  const mx = Math.max(...tot.map((t) => t.pag + t.pen));
  return (
    <>
      <div className="vh">
        <div><span className="mono" style={{ color: "var(--mute)" }}>Casas en venta</span><h1>Comi<span className="serif">siones.</span></h1><p>Ventas cerradas por asesor y comisión generada.</p></div>
        <div className="acts"><button className="btn sm line" onClick={() => setCom((c) => c.map((x) => ({ ...x, estado: "Pagada" as const })))}>Marcar pendientes como pagadas <i>✓</i></button></div>
      </div>
      <div className="grid com">
        <div className="card">
          <div className="ch"><h3>Comisión por asesor</h3></div>
          <div className="hb">
            {tot.map((t) => (
              <div key={t.a}>
                <span>{t.a}</span>
                <span className="tr"><i style={{ width: w ? `${(t.pag / mx) * 100}%` : 0 }} /><i style={{ width: w ? `${(t.pen / mx) * 100}%` : 0, left: `${(t.pag / mx) * 100}%` }} /></span>
                <b>{corto(t.pag + t.pen)}</b>
              </div>
            ))}
          </div>
          <div className="lg"><span style={{ ["--c" as string]: "var(--ink)" }}>Pagada</span><span style={{ ["--c" as string]: "var(--wood)" }}>Pendiente</span></div>
        </div>
        <div className="card scroll">
          <table className="t">
            <thead><tr><th>Venta</th><th>Asesor</th><th className="r">Valor</th><th className="r">%</th><th className="r">Comisión</th><th>Estado</th></tr></thead>
            <tbody>
              {com.map((c) => (
                <tr key={c.venta + c.asesor}><td>{c.venta}</td><td>{c.asesor}</td><td className="r">{money(c.valor)}</td><td className="r">{c.pct}%</td><td className="r">{money((c.valor * c.pct) / 100)}</td><td><span className={`pill ${c.estado === "Pagada" ? "ok" : "warn"}`}>{c.estado}</span></td></tr>
              ))}
            </tbody>
          </table>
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
