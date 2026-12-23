"use client";

import { useState } from "react";
import {
  actualizarUsuario, cambiarAccesoUsuario, crearClienteConCuenta, crearOficialConCuenta, darAccesoUsuario,
  desligarGoogle, ligarGoogle, quitarAccesoUsuario,
} from "@/app/(portal)/admin/actions";
import { relativo } from "@/lib/obra/bitacora";
import { clienteVacio, mensajeAccesoAdmin, oficialVacio } from "@/lib/panel/forms";
import type { Cliente, EstadoCuenta, Obra, Oficial, PanelUser, UsuarioPanel } from "@/lib/panel/tipos";
import AccesoPortal from "./AccesoPortal";
import { Avatar } from "./CuentaGoogle";
import Drawer from "./Drawer";
import { Campo } from "./campos";
import { useAccion } from "./useAccion";

type Filtro = "pendiente" | "todos" | "admin" | "oficial" | "cliente";
const FILTROS: [Filtro, string][] = [["pendiente", "Pendientes"], ["todos", "Todos"], ["admin", "Administradores"], ["oficial", "Residentes"], ["cliente", "Clientes"]];

function Es({ u }: { u: UsuarioPanel }) {
  if (u.estado === "superadmin") return <span className="pill super">Superadministrador</span>;
  if (u.estado === "admin") return <span className="pill ink">Administrador</span>;
  if (u.estado === "oficial") return <span className="pill ok">Residente · {u.oficial?.name}</span>;
  if (u.estado === "cliente") return <span className="pill ok">Cliente · {u.cliente?.contract}</span>;
  return <span className="pill warn">Pendiente</span>;
}

/** Siguiente contrato libre del año (igual que en Clientes). */
function siguienteContrato(clientes: Cliente[]) {
  const pre = `AP-${new Date().getFullYear()}-`;
  const max = clientes.reduce((m, c) => (c.contract.startsWith(pre) ? Math.max(m, Number(c.contract.slice(pre.length)) || 0) : m), 0);
  return `${pre}${String(max + 1).padStart(3, "0")}`;
}

/** Configuración > Usuarios (solo el superadministrador): cada cuenta que entró
    con Google y qué es: administrador, oficial de obra, cliente o pendiente. */
export default function UsuariosBoard({ usuarios, yo, oficiales, clientes, obras }: { usuarios: UsuarioPanel[]; yo: PanelUser; oficiales: Oficial[]; clientes: Cliente[]; obras: Obra[] }) {
  const pendientes = usuarios.filter((u) => u.estado === "pendiente").length;
  const [filtro, setFiltro] = useState<Filtro>(pendientes ? "pendiente" : "todos");
  const [abierto, setAbierto] = useState<string | null>(null);
  const lista = usuarios.filter((u) => filtro === "todos" || u.estado === filtro || (filtro === "admin" && u.estado === "superadmin"));
  const actual = abierto ? usuarios.find((u) => u.id === abierto) ?? null : null;
  const cuenta = (f: Filtro) => (f === "todos" ? usuarios.length : usuarios.filter((u) => u.estado === f || (f === "admin" && u.estado === "superadmin")).length);

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Configuración</span>
          <h1>Usua<span className="serif">rios.</span></h1>
          <p>Todas las cuentas que han entrado con Google o Apple. Tú decides qué es cada una: administrador, residente de obra o cliente.</p>
        </div>
      </div>
      <p className="note" style={{ marginBottom: "1.2rem" }}>
        Para dar acceso: la persona entra una vez en <b>/login</b> con su Google o su Apple (le pedimos que solicite acceso) y aparece aquí como <b>pendiente</b>.
        Ábrela y asígnale qué es. Con Google, mientras la app siga en modo de prueba, su correo también debe estar como usuario de prueba del proyecto
        <b> solucionesarquitectonicas</b> en Google Cloud; si no, entra con usuario y contraseña.
      </p>
      <div className="us-filtros">
        <div className="seg">{FILTROS.map(([k, l]) => <button key={k} className={filtro === k ? "on" : ""} onClick={() => setFiltro(k)}>{l} · {cuenta(k)}</button>)}</div>
      </div>
      <div className="card scroll">
        <table className="t">
          <thead><tr><th>Cuenta</th><th>Es</th><th>Usuario de respaldo</th><th>Último acceso</th><th>Cuenta</th><th /></tr></thead>
          <tbody>
            {lista.map((u) => (
              <tr key={u.id} style={u.status ? undefined : { opacity: 0.55 }}>
                <td><div className="who"><Avatar u={u} /><span>{u.name}{u.id === yo.id && " (tú)"}<small>{u.email}</small></span></div></td>
                <td><Es u={u} /></td>
                <td>{u.username ? <span className="mono" style={{ fontSize: ".72rem" }}>{u.username}</span> : <span style={{ color: "var(--mute)" }}>—</span>}</td>
                <td>{relativo(u.lastLoginAt)}</td>
                <td><span className={`pill ${u.status ? "ok" : "off"}`}>{u.status ? "Activa" : "Deshabilitada"}</span></td>
                <td>{!u.superadmin && <button className={u.estado === "pendiente" ? "btn sm" : "chip-btn"} onClick={() => setAbierto(u.id)}>{u.estado === "pendiente" ? "Dar acceso" : "Administrar"}{u.estado === "pendiente" && <i>→</i>}</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {lista.length === 0 && <p style={{ color: "var(--mute)", padding: "1rem" }}>{filtro === "pendiente" ? "No hay cuentas pendientes." : "Sin cuentas."}</p>}
      </div>
      {actual && <Asignar key={actual.id} u={actual} oficiales={oficiales} clientes={clientes} obras={obras} onClose={() => setAbierto(null)} />}
    </>
  );
}

function Asignar({ u, oficiales, clientes, obras, onClose }: { u: UsuarioPanel; oficiales: Oficial[]; clientes: Cliente[]; obras: Obra[]; onClose: () => void }) {
  const inicial: EstadoCuenta = u.estado === "pendiente" ? "oficial" : u.estado;
  const [tipo, setTipo] = useState<EstadoCuenta | "ninguno">(inicial);
  const { pendiente, msg, correr } = useAccion();
  const [modo, setModo] = useState<"existente" | "nuevo">("nuevo");
  const [existente, setExistente] = useState("");
  const [nombre, setNombre] = useState(u.name);
  const [obraIds, setObraIds] = useState<string[]>([]);
  const [obraId, setObraId] = useState("");
  const [contrato, setContrato] = useState(siguienteContrato(clientes));
  const ofLibres = oficiales.filter((o) => !o.userId);
  const clLibres = clientes.filter((c) => !c.userId);
  const activas = obras.filter((o) => o.stage !== "Entregada");

  const TIPOS: [EstadoCuenta | "ninguno", string, string][] = [
    ["admin", "Administrador", "Entra al panel completo"],
    ["oficial", "Residente de obra", "Sube fotos de sus obras"],
    ["cliente", "Cliente", "Ve el avance de su obra"],
    ["ninguno", "Sin acceso", "Queda registrada"],
  ];

  function asignarOficial() {
    if (modo === "existente") return correr(() => ligarGoogle("oficial", existente, u.id));
    return correr(() => crearOficialConCuenta(u.id, { ...oficialVacio(), name: nombre.trim(), email: u.email, obraIds }));
  }
  function asignarCliente() {
    if (modo === "existente") return correr(() => ligarGoogle("cliente", existente, u.id));
    return correr(() => crearClienteConCuenta(u.id, { ...clienteVacio(contrato), name: nombre.trim(), email: u.email, obraId }));
  }
  async function quitarTodo() {
    if (!confirm(`¿Quitarle todo acceso a ${u.email}? Su cuenta queda registrada como pendiente.`)) return;
    correr(async () => {
      if (u.estado === "admin") { const r = await actualizarUsuario(u.id, { role: "user" }); if (!r.ok) return r; }
      if (u.oficial) { const r = await desligarGoogle("oficial", u.oficial.id); if (!r.ok) return r; }
      if (u.cliente) { const r = await desligarGoogle("cliente", u.cliente.id); if (!r.ok) return r; }
      return { ok: true, message: "Listo: la cuenta quedó sin acceso." };
    });
  }

  return (
    <Drawer title={u.name} onClose={onClose}>
      <div className="body">
        <div className="who" style={{ marginBottom: ".4rem" }}><Avatar u={u} /><span>{u.email}<small>Entró {relativo(u.lastLoginAt)} · <Es u={u} /></small></span></div>

        <section className="fs" style={{ padding: 0, border: 0, background: "transparent" }}>
          <header><h2>¿Qué es esta cuenta?</h2></header>
          <div className="us-tipo">
            {TIPOS.map(([k, l, d]) => <button key={k} type="button" className={tipo === k ? "on" : ""} onClick={() => setTipo(k)}><b style={{ fontWeight: 500 }}>{l}</b><small>{d}</small></button>)}
          </div>
        </section>

        {tipo === "admin" && (
          <section className="fs">
            <header><h2>Administrador</h2></header>
            {u.estado === "admin" ? (
              <>
                <p className="note">Entra al panel con Google. Si también tiene ficha de residente o cliente, con Google siempre entra al panel.</p>
                <div className="chips"><button className="chip-btn bad" disabled={pendiente} onClick={() => confirm(`¿Quitarle el panel a ${u.email}?`) && correr(() => actualizarUsuario(u.id, { role: "user" }))}>Quitar administrador</button></div>
              </>
            ) : (
              <>
                <p className="note">Tendrá el panel completo (obras, clientes, casas, residentes). Solo tú das o quitas accesos.</p>
                <button className="btn sm" disabled={pendiente} onClick={() => correr(() => actualizarUsuario(u.id, { role: "admin" }))}>Hacer administrador <i>→</i></button>
              </>
            )}
          </section>
        )}
        {tipo === "admin" && u.estado === "admin" && (
          <AccesoPortal
            nombre={u.name} telefono="" email={u.email} username={u.username} accessEnabled={u.accessEnabled} lastLoginAt={null}
            etiqueta="Respaldo de Google" rutaLogin="/login" asunto="Tu acceso al panel · Soluciones en arquitectura e inmobiliaria" quien="el administrador" mensaje={mensajeAccesoAdmin}
            dar={(us, p) => darAccesoUsuario(u.id, us, p)} cambiar={(en) => cambiarAccesoUsuario(u.id, en)} quitar={() => quitarAccesoUsuario(u.id)}
          />
        )}

        {tipo === "oficial" && (
          <section className="fs">
            <header><h2>Residente de obra</h2></header>
            {u.oficial ? (
              <>
                <p className="note">Entra con Google a sus obras como <b>{u.oficial.name}</b>. Sus obras, datos y contraseña de respaldo se editan en Operación → Residente de obra.</p>
                <div className="chips">
                  <a className="chip-btn" href="/admin/oficiales">Ir a Residente de obra</a>
                  <button className="chip-btn bad" disabled={pendiente} onClick={() => correr(() => desligarGoogle("oficial", u.oficial!.id))}>Desligar cuenta</button>
                </div>
              </>
            ) : (
              <>
                <div className="us-op">
                  <label><input type="radio" checked={modo === "nuevo"} onChange={() => setModo("nuevo")} />Crear residente nuevo</label>
                  <label><input type="radio" checked={modo === "existente"} onChange={() => setModo("existente")} disabled={!ofLibres.length} />Ligar a uno que ya existe ({ofLibres.length})</label>
                </div>
                {modo === "nuevo" ? (
                  <>
                    <Campo label="Nombre"><input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Arq. Mariana Torres" /></Campo>
                    <div className="ff"><span>Obras asignadas</span>
                      <ul className="of-check">
                        {activas.map((o) => <li key={o._id}><label><input type="checkbox" checked={obraIds.includes(o._id)} onChange={(e) => setObraIds(e.target.checked ? [...obraIds, o._id] : obraIds.filter((x) => x !== o._id))} /><span><b>{o.title}</b><small>{[o.client, o.stage].filter(Boolean).join(" · ")}</small></span></label></li>)}
                      </ul>
                    </div>
                  </>
                ) : (
                  <Campo label="Residente"><select value={existente} onChange={(e) => setExistente(e.target.value)}><option value="">Elige…</option>{ofLibres.map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}</select></Campo>
                )}
                <button className="btn sm" disabled={pendiente || (modo === "existente" ? !existente : nombre.trim().length < 3)} onClick={asignarOficial}>{modo === "nuevo" ? "Crear residente y dar acceso" : "Ligar y dar acceso"} <i>→</i></button>
              </>
            )}
          </section>
        )}

        {tipo === "cliente" && (
          <section className="fs">
            <header><h2>Cliente</h2></header>
            {u.cliente ? (
              <>
                <p className="note">Entra con Google a su obra como <b>{u.cliente.name}</b> ({u.cliente.contract}). Pagos, documentos y contraseña de respaldo se editan en Estudio → Clientes.</p>
                <div className="chips">
                  <a className="chip-btn" href="/admin/clientes">Ir a Clientes</a>
                  <button className="chip-btn bad" disabled={pendiente} onClick={() => correr(() => desligarGoogle("cliente", u.cliente!.id))}>Desligar cuenta</button>
                </div>
              </>
            ) : (
              <>
                <div className="us-op">
                  <label><input type="radio" checked={modo === "nuevo"} onChange={() => setModo("nuevo")} />Crear cliente nuevo</label>
                  <label><input type="radio" checked={modo === "existente"} onChange={() => setModo("existente")} disabled={!clLibres.length} />Ligar a uno que ya existe ({clLibres.length})</label>
                </div>
                {modo === "nuevo" ? (
                  <>
                    <div className="fr">
                      <Campo label="Nombre"><input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Familia Ramírez" /></Campo>
                      <Campo label="Contrato"><input value={contrato} onChange={(e) => setContrato(e.target.value.toUpperCase())} /></Campo>
                    </div>
                    <Campo label="Obra" hint="La que verá en su portal. Lo demás (pagos, documentos) en Clientes.">
                      <select value={obraId} onChange={(e) => setObraId(e.target.value)}><option value="">Sin obra todavía</option>{obras.map((o) => <option key={o._id} value={o._id}>{o.title} · {o.stage}</option>)}</select>
                    </Campo>
                  </>
                ) : (
                  <Campo label="Cliente"><select value={existente} onChange={(e) => setExistente(e.target.value)}><option value="">Elige…</option>{clLibres.map((c) => <option key={c._id} value={c._id}>{c.name} · {c.contract}</option>)}</select></Campo>
                )}
                <button className="btn sm" disabled={pendiente || (modo === "existente" ? !existente : nombre.trim().length < 2)} onClick={asignarCliente}>{modo === "nuevo" ? "Crear cliente y dar acceso" : "Ligar y dar acceso"} <i>→</i></button>
              </>
            )}
          </section>
        )}

        {tipo === "ninguno" && (
          <section className="fs">
            <header><h2>Sin acceso</h2></header>
            <p className="note">La cuenta sigue registrada, pero no entra a ningún lado.</p>
            {u.estado !== "pendiente" ? <button className="btn sm danger" disabled={pendiente} onClick={quitarTodo}>Quitar todo acceso</button> : <p className="note">Ya está sin acceso.</p>}
          </section>
        )}

        {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}

        <section className="fs" style={{ padding: 0, border: 0, background: "transparent" }}>
          <label className="toggle"><input type="checkbox" checked={u.status} disabled={pendiente} onChange={(e) => correr(() => actualizarUsuario(u.id, { status: e.target.checked }))} />{u.status ? "Cuenta activa" : "Cuenta deshabilitada (no entra aunque tenga acceso)"}</label>
        </section>
      </div>
      <div className="form-bar">
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cerrar</button>
      </div>
    </Drawer>
  );
}
