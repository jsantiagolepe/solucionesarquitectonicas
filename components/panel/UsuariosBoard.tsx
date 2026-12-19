"use client";

import { actualizarUsuario } from "@/app/(portal)/admin/actions";
import { iniciales } from "@/lib/panel/metricas";
import type { PanelUser, UsuarioPanel } from "@/lib/panel/tipos";
import { useAccion } from "./useAccion";

const fecha = (s: string | null) => (s ? new Date(s).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }) : "—");

/** Quién puede entrar al panel. Todo lo valida el backend. */
export default function UsuariosBoard({ usuarios, yo }: { usuarios: UsuarioPanel[]; yo: PanelUser }) {
  const { pendiente, msg, correr } = useAccion();
  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Configuración</span>
          <h1>Usua<span className="serif">rios.</span></h1>
          <p>Quién puede entrar al panel. Entran con su cuenta de Google; el acceso lo da un administrador.</p>
        </div>
      </div>
      <p className="note" style={{ marginBottom: "1.2rem" }}>
        Para dar acceso a alguien: que entre una vez en <b>/login → Administrador</b> con su cuenta de Google (verá que no tiene acceso) y aparecerá
        aquí; cámbiale el rol a <b>Administrador</b>. Mientras la app de Google esté en modo de prueba, su correo también debe estar en los
        usuarios de prueba del proyecto <b>solucionesarquitectonicas</b> en Google Cloud.
      </p>
      {msg && <div className={msg.ok ? "okmsg" : "errs"} style={{ marginBottom: "1rem" }}>{msg.text}</div>}
      <div className="card scroll">
        <table className="t">
          <thead><tr><th>Cuenta</th><th>Rol</th><th>Estado</th><th>Último acceso</th><th>Alta</th></tr></thead>
          <tbody>
            {usuarios.map((u) => {
              const soyYo = u.id === yo.id;
              return (
                <tr key={u.id}>
                  <td>
                    <div className="who">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {u.img ? <img className="av-img" src={u.img} alt="" referrerPolicy="no-referrer" /> : <span className="a">{iniciales(u.name) || "?"}</span>}
                      <span>{u.name}{soyYo && " (tú)"}<small>{u.email}</small></span>
                    </div>
                  </td>
                  <td>
                    <select value={u.role} disabled={pendiente || soyYo} aria-label={`Rol de ${u.email}`} onChange={(e) => correr(() => actualizarUsuario(u.id, { role: e.target.value as "admin" | "user" }))}>
                      <option value="admin">Administrador</option>
                      <option value="user">Sin acceso</option>
                    </select>
                  </td>
                  <td>
                    <label className="toggle"><input type="checkbox" checked={u.status} disabled={pendiente || soyYo} onChange={(e) => correr(() => actualizarUsuario(u.id, { status: e.target.checked }))} />{u.status ? "Activa" : "Deshabilitada"}</label>
                  </td>
                  <td>{fecha(u.lastLoginAt)}</td>
                  <td>{fecha(u.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
