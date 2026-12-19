"use client";

import { useEffect, useMemo, useState } from "react";
import {
  borrarCliente, cambiarAccesoCliente, darAccesoCliente, guardarCliente, quitarAccesoCliente,
} from "@/app/(portal)/admin/actions";
import {
  clienteAForm, clienteVacio, generarPassword, mensajeAcceso, sugerirUsuario, validarCliente, type ClienteForm,
} from "@/lib/panel/forms";
import { corto, iniciales, money, suma } from "@/lib/panel/metricas";
import { CLIENTE_ESTADOS, type Cliente, type Obra } from "@/lib/panel/tipos";
import { sumaPagado } from "@/lib/panel/portal-forms";
import { DocumentosEditor, PagosEditor } from "./PortalEditors";
import Drawer from "./Drawer";
import { Campo, Errores, Radios } from "./campos";
import { Kpi, Vacio } from "./ui";
import { useAccion } from "./useAccion";

type Filtro = "Todos" | "En obra" | "Atrasado" | "Entregado" | "Con acceso";
const FILTROS: Filtro[] = ["Todos", "En obra", "Atrasado", "Entregado", "Con acceso"];
const fecha = (s: string | null) => (s ? new Date(s).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "nunca");

/** Siguiente contrato libre del año: AP-2027-001, AP-2027-002… */
function siguienteContrato(clientes: Cliente[]) {
  const y = new Date().getFullYear();
  const pre = `AP-${y}-`;
  const max = clientes.reduce((m, c) => (c.contract.startsWith(pre) ? Math.max(m, Number(c.contract.slice(pre.length)) || 0) : m), 0);
  return `${pre}${String(max + 1).padStart(3, "0")}`;
}

function Portal({ c }: { c: Cliente }) {
  if (!c.username) return <span className="pill off">Sin acceso</span>;
  return c.accessEnabled ? <span className="pill ok">Portal activo</span> : <span className="pill warn">Desactivado</span>;
}

/** Clientes de obra: alta, edición, baja y acceso al portal (/cliente). */
export default function ClientesBoard({ clientes, obras }: { clientes: Cliente[]; obras: Obra[] }) {
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [q, setQ] = useState("");
  const [editando, setEditando] = useState<string | "nuevo" | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const abrir = (id: string | "nuevo" | null) => { setAviso(null); setEditando(id); };
  const obraDe = useMemo(() => new Map(obras.map((o) => [o._id, o])), [obras]);
  const activos = clientes.filter((c) => c.status !== "Entregado");
  const lista = clientes.filter((c) => {
    const pasa = filtro === "Todos" || (filtro === "Con acceso" ? !!c.username && c.accessEnabled : c.status === filtro);
    const texto = `${c.name} ${c.contract} ${c.email} ${c.phone} ${c.modelo} ${c.seller} ${obraDe.get(c.obraId ?? "")?.title ?? ""}`.toLowerCase();
    return pasa && texto.includes(q.trim().toLowerCase());
  });
  const actual = editando && editando !== "nuevo" ? clientes.find((c) => c._id === editando) ?? null : null;

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Estudio</span>
          <h1>Clientes <span className="serif">de obra.</span></h1>
          <p>Contratos de construcción: etapa, saldo, vendedor y acceso al portal para que vean su obra.</p>
        </div>
        <div className="acts">
          <div className="seg">{FILTROS.map((f) => <button key={f} className={filtro === f ? "on" : ""} onClick={() => setFiltro(f)}>{f}</button>)}</div>
          <button className="btn sm" onClick={() => abrir("nuevo")}>Nuevo cliente <i>+</i></button>
        </div>
      </div>
      <div className="grid kpis">
        <Kpi dark label="Clientes activos" value={activos.length} sub={`${clientes.length - activos.length} entregados`} />
        <Kpi label="Por cobrar" value={corto(suma(activos, (c) => c.balance))} sub={`De ${corto(suma(activos, (c) => c.contractAmount))} contratados`} />
        <Kpi label="Con acceso al portal" value={clientes.filter((c) => c.username && c.accessEnabled).length} sub="Ven su obra en línea" />
        <Kpi label="Atrasados" value={clientes.filter((c) => c.status === "Atrasado").length} sub="Requieren seguimiento" />
      </div>
      <div className="search" style={{ maxWidth: 420, marginBottom: "1rem" }}>
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, contrato, obra o vendedor" aria-label="Buscar clientes" />
      </div>
      {clientes.length === 0 ? (
        <Vacio title="Todavía no hay clientes" text="Registra el primer contrato y dale acceso al portal para que vea el avance de su obra.">
          <button className="btn sm" onClick={() => abrir("nuevo")}>Nuevo cliente <i>+</i></button>
        </Vacio>
      ) : (
        <div className="card scroll">
          <table className="t">
            <thead>
              <tr><th>Cliente</th><th>Contrato</th><th>Obra</th><th>Avance</th><th className="r">Contrato</th><th className="r">Saldo</th><th>Vendedor</th><th>Portal</th><th>Estado</th><th /></tr>
            </thead>
            <tbody>
              {lista.map((c) => {
                const o = c.obraId ? obraDe.get(c.obraId) : undefined;
                return (
                  <tr key={c._id}>
                    <td><div className="who"><span className="a">{iniciales(c.name) || "?"}</span><span>{c.name}<small>{c.phone || c.email || c.modelo}</small></span></div></td>
                    <td className="mono" style={{ fontSize: ".72rem", whiteSpace: "nowrap" }}>{c.contract}</td>
                    <td>{o ? <>{o.title}<small style={{ display: "block", color: "var(--mute)" }}>{o.stage}</small></> : <span style={{ color: "var(--mute)" }}>{c.modelo || "Sin obra"}</span>}</td>
                    <td>{o ? <div style={{ display: "flex", alignItems: "center", gap: ".6rem", minWidth: 110 }}><div className="mini" style={{ flex: 1 }}><i style={{ transform: `scaleX(${o.progress / 100})` }} /></div><span className="mono" style={{ fontSize: ".68rem" }}>{o.progress}%</span></div> : "—"}</td>
                    <td className="r">{money(c.contractAmount)}</td>
                    <td className="r">{c.balance ? money(c.balance) : "—"}</td>
                    <td>{c.seller || "—"}</td>
                    <td><Portal c={c} /></td>
                    <td><span className={`pill ${c.status === "Atrasado" ? "bad" : c.status === "Entregado" ? "ok" : "ink"}`}>{c.status}</span></td>
                    <td><button className="chip-btn" onClick={() => abrir(c._id)}>Editar</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {lista.length === 0 && <p style={{ color: "var(--mute)", padding: "1rem" }}>Sin resultados.</p>}
        </div>
      )}
      {/* Recién creado: espera a que la lista traiga al cliente para llenar el formulario con sus datos. */}
      {editando && (editando === "nuevo" || actual) && (
        <ClienteEditor
          key={editando}
          cliente={actual}
          obras={obras}
          contrato={siguienteContrato(clientes)}
          aviso={aviso}
          onCreado={(id) => { setAviso("Cliente creado. Ahora dale usuario y contraseña para que vea su obra."); setEditando(id); }}
          onClose={() => abrir(null)}
        />
      )}
    </>
  );
}

function ClienteEditor({ cliente, obras, contrato, aviso, onCreado, onClose }: {
  cliente: Cliente | null; obras: Obra[]; contrato: string; aviso: string | null; onCreado: (id: string) => void; onClose: () => void;
}) {
  const [f, setF] = useState<ClienteForm>(cliente ? clienteAForm(cliente) : clienteVacio(contrato));
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, msg, correr } = useAccion();
  const set = <K extends keyof ClienteForm>(k: K, v: ClienteForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const pagadoPagos = sumaPagado(f.payments.map((p) => ({ amount: Number(p.amount.replace(/[^\d.]/g, "")) || 0, status: p.status })));
  const saldo = Math.max(0, (Number(f.contractAmount.replace(/[^\d.]/g, "")) || 0) - (f.payments.length ? pagadoPagos : Number(f.paid.replace(/[^\d.]/g, "")) || 0));

  function guardar() {
    const v = validarCliente(f);
    setErrores(v.errores);
    if (!v.datos) return;
    correr(() => guardarCliente(cliente?._id ?? null, f), (r) => {
      if (r.ok && !cliente && r.id) onCreado(r.id); // sigue abierto para darle acceso
    });
  }
  function eliminar() {
    if (!cliente || !confirm(`¿Eliminar a "${cliente.name}" (${cliente.contract})? Pierde también su acceso al portal. No se puede deshacer.`)) return;
    correr(() => borrarCliente(cliente._id), (r) => r.ok && onClose());
  }

  return (
    <Drawer title={cliente ? cliente.name : "Nuevo cliente"} onClose={onClose}>
      <div className="body">
        <section className="fs" style={{ padding: 0, border: 0, background: "transparent" }}>
          <header><h2>Datos</h2></header>
          <div className="fr">
            <Campo label="Nombre"><input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Familia Ramírez" /></Campo>
            <Campo label="Contrato"><input value={f.contract} onChange={(e) => set("contract", e.target.value.toUpperCase())} /></Campo>
          </div>
          <div className="fr">
            <Campo label="Teléfono / WhatsApp"><input inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="312 000 0000" /></Campo>
            <Campo label="Correo"><input inputMode="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></Campo>
          </div>
          <div className="fr">
            <Campo label="Dirección"><input value={f.address} onChange={(e) => set("address", e.target.value)} /></Campo>
            <Campo label="RFC"><input value={f.rfc} onChange={(e) => set("rfc", e.target.value.toUpperCase())} /></Campo>
          </div>
        </section>
        <section className="fs" style={{ padding: 0, border: 0, background: "transparent" }}>
          <header><h2>Contrato y obra</h2></header>
          <Campo label="Obra" hint="La que verá en su portal.">
            <select value={f.obraId} onChange={(e) => set("obraId", e.target.value)}>
              <option value="">Sin obra todavía</option>
              {obras.map((o) => <option key={o._id} value={o._id}>{o.title} · {o.stage} · {o.progress}%</option>)}
            </select>
          </Campo>
          <div className="fr">
            <Campo label="Modelo o trabajo"><input value={f.modelo} onChange={(e) => set("modelo", e.target.value)} placeholder="Modelo Patio, Remodelación…" /></Campo>
            <Campo label="Vendedor"><input value={f.seller} onChange={(e) => set("seller", e.target.value)} /></Campo>
          </div>
          <div className="fr">
            <Campo label="Monto del contrato (MXN)"><input inputMode="numeric" value={f.contractAmount} onChange={(e) => set("contractAmount", e.target.value)} /></Campo>
            <Campo label="Abonado (MXN)" hint={f.payments.length ? "Se calcula de los pagos marcados como pagados." : `Saldo: ${money(saldo)}`}><input inputMode="numeric" value={f.payments.length ? String(pagadoPagos) : f.paid} onChange={(e) => set("paid", e.target.value)} disabled={f.payments.length > 0} /></Campo>
          </div>
          <Radios label="Estado" value={f.status} options={CLIENTE_ESTADOS} onChange={(v) => set("status", v)} />
          <Campo label="Notas internas" hint="El cliente no las ve."><textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Campo>
        </section>
        <div className="pe-sep"><span className="mono">Portal del cliente</span><small>Pagos y documentos que ve en /cliente</small></div>
        <PagosEditor value={f.payments} onChange={(v) => set("payments", v)} total={Number(f.contractAmount.replace(/[^\d.]/g, "")) || 0} />
        <DocumentosEditor value={f.documents} onChange={(v) => set("documents", v)} />
        <Errores errores={errores} />
        {msg ? <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div> : aviso && <div className="okmsg">{aviso}</div>}
        {cliente ? <AccesoPortal cliente={cliente} /> : <p className="note">Guarda el cliente para darle usuario y contraseña del portal.</p>}
      </div>
      <div className="form-bar">
        {cliente && <button className="btn sm danger" onClick={eliminar} disabled={pendiente}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cerrar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : cliente ? "Guardar cambios" : "Crear cliente"} <i>→</i></button>
      </div>
    </Drawer>
  );
}

/** Usuario y contraseña del portal. La contraseña solo se ve al crearla. */
function AccesoPortal({ cliente }: { cliente: Cliente }) {
  const tiene = !!cliente.username;
  const [cambiando, setCambiando] = useState(!tiene);
  const [usuario, setUsuario] = useState(cliente.username ?? sugerirUsuario(cliente.name));
  const [password, setPassword] = useState("");
  const [entregar, setEntregar] = useState<{ usuario: string; password: string } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [origen, setOrigen] = useState("");
  const { pendiente, msg, correr } = useAccion();
  useEffect(() => { setOrigen(location.origin); setPassword(generarPassword()); }, []);

  const texto = entregar ? mensajeAcceso(cliente.name, entregar.usuario, entregar.password, `${origen}/login`) : "";
  const tel = cliente.phone.replace(/\D/g, "");
  const correo = `mailto:${encodeURIComponent(cliente.email || "")}?subject=${encodeURIComponent("Tu acceso al portal de tu obra · aP Soluciones")}&body=${encodeURIComponent(texto)}`;
  const wa = tel ? `https://wa.me/${tel.length === 10 ? `52${tel}` : tel}?text=${encodeURIComponent(texto)}` : null;

  function guardar() {
    const u = usuario.trim().toLowerCase();
    correr(() => darAccesoCliente(cliente._id, u, password), (r) => {
      if (r.ok) { setEntregar({ usuario: u, password }); setCambiando(false); }
    });
  }

  return (
    <section className="fs">
      <header><h2>Acceso al portal</h2><span className="mono">/login · Soy cliente</span></header>
      {tiene && !cambiando && (
        <>
          <div className="fr">
            <div className="ff"><span>Usuario</span><b style={{ fontWeight: 400 }}>{cliente.username}</b></div>
            <div className="ff"><span>Estado</span><Portal c={cliente} /></div>
            <div className="ff"><span>Último acceso</span><b style={{ fontWeight: 400 }}>{fecha(cliente.lastLoginAt)}</b></div>
          </div>
          <div className="chips">
            <button className="chip-btn" onClick={() => { setPassword(generarPassword()); setCambiando(true); setEntregar(null); }}>Cambiar contraseña</button>
            <button className="chip-btn" disabled={pendiente} onClick={() => correr(() => cambiarAccesoCliente(cliente._id, !cliente.accessEnabled))}>{cliente.accessEnabled ? "Desactivar acceso" : "Activar acceso"}</button>
            <button className="chip-btn bad" disabled={pendiente} onClick={() => confirm(`¿Quitarle el acceso a ${cliente.name}? Se borra su usuario y contraseña.`) && correr(() => quitarAccesoCliente(cliente._id), (r) => r.ok && setCambiando(true))}>Quitar acceso</button>
          </div>
        </>
      )}
      {cambiando && (
        <>
          <div className="fr">
            <Campo label="Usuario" hint="Minúsculas, números, punto o guion."><input value={usuario} onChange={(e) => setUsuario(e.target.value.toLowerCase())} autoComplete="off" /></Campo>
            <Campo label="Contraseña" hint="Se guarda cifrada: cópiala ahora para dársela.">
              <div className="suf"><input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" spellCheck={false} /><em style={{ cursor: "pointer" }} onClick={() => setPassword(generarPassword())} title="Generar otra">↻</em></div>
            </Campo>
          </div>
          <div className="chips">
            <button className="btn sm" disabled={pendiente} onClick={guardar}>{pendiente ? "Guardando…" : tiene ? "Guardar nueva contraseña" : "Dar acceso"} <i>→</i></button>
            {tiene && <button className="chip-btn" onClick={() => setCambiando(false)}>Cancelar</button>}
          </div>
        </>
      )}
      {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
      {entregar && (
        <div className="entrega">
          <span className="mono">Datos para el cliente · solo se muestran ahora</span>
          <pre>{texto}</pre>
          <div className="entrega-acts">
            <button type="button" onClick={async () => { await navigator.clipboard.writeText(texto); setCopiado(true); setTimeout(() => setCopiado(false), 1800); }}>
              <svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="1.5" /><path d="M5 15V5a1 1 0 0 1 1-1h10" /></svg>{copiado ? "¡Copiado!" : "Copiar mensaje"}
            </button>
            {wa ? (
              <a className="wa" href={wa} target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z" /></svg>Enviar por WhatsApp
              </a>
            ) : <span className="falta">Sin teléfono para WhatsApp</span>}
            <a href={correo}>
              <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="m3 7 9 6 9-6" /></svg>Enviar por correo
            </a>
          </div>
          {!cliente.email && <small>Este cliente no tiene correo guardado: se abrirá tu correo para que escribas la dirección.</small>}
        </div>
      )}
    </section>
  );
}
