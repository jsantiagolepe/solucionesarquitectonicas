"use client";

import { useEffect, useState } from "react";
import { generarPassword, sugerirUsuario } from "@/lib/panel/forms";
import type { Resultado } from "@/lib/panel/tipos";
import { Campo } from "./campos";
import { useAccion } from "./useAccion";

const fecha = (s: string | null) => (s ? new Date(s).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "nunca");

export function EstadoPortal({ username, userId, accessEnabled }: { username: string | null; userId?: string | null; accessEnabled: boolean }) {
  if (!username && !userId) return <span className="pill off">Sin acceso</span>;
  if (!accessEnabled) return <span className="pill warn">Desactivado</span>;
  return <span className="pill ok">{userId ? "Entra con Google" : "Usuario y contraseña"}</span>;
}

interface Props {
  /** A quién: para el mensaje y las confirmaciones. */
  nombre: string;
  telefono: string;
  email: string;
  username: string | null;
  accessEnabled: boolean;
  lastLoginAt: string | null;
  /** "/login · Soy cliente" */
  etiqueta: string;
  /** Ruta que se manda en el mensaje ("/login"). */
  rutaLogin: string;
  asunto: string;
  quien: string; // "el cliente", "el oficial"
  mensaje: (nombre: string, usuario: string, password: string, url: string) => string;
  dar: (usuario: string, password: string) => Promise<Resultado>;
  cambiar: (enabled: boolean) => Promise<Resultado>;
  quitar: () => Promise<Resultado>;
}

/** Usuario y contraseña de un portal (cliente u oficial). La contraseña solo se ve al crearla. */
export default function AccesoPortal(p: Props) {
  const tiene = !!p.username;
  const [cambiando, setCambiando] = useState(!tiene);
  const [usuario, setUsuario] = useState(p.username ?? sugerirUsuario(p.nombre));
  const [password, setPassword] = useState("");
  const [entregar, setEntregar] = useState<{ usuario: string; password: string } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [origen, setOrigen] = useState("");
  const { pendiente, msg, correr } = useAccion();
  useEffect(() => { setOrigen(location.origin); setPassword(generarPassword()); }, []);

  const texto = entregar ? p.mensaje(p.nombre, entregar.usuario, entregar.password, `${origen}${p.rutaLogin}`) : "";
  const tel = p.telefono.replace(/\D/g, "");
  const correo = `mailto:${encodeURIComponent(p.email || "")}?subject=${encodeURIComponent(p.asunto)}&body=${encodeURIComponent(texto)}`;
  const wa = tel ? `https://wa.me/${tel.length === 10 ? `52${tel}` : tel}?text=${encodeURIComponent(texto)}` : null;

  function guardar() {
    const u = usuario.trim().toLowerCase();
    correr(() => p.dar(u, password), (r) => {
      if (r.ok) { setEntregar({ usuario: u, password }); setCambiando(false); }
    });
  }

  return (
    <section className="fs">
      <header><h2>Usuario y contraseña</h2><span className="mono">{p.etiqueta}</span></header>
      <p className="note">Por si no puede entrar con Google. Entra en /login → “Entrar con usuario y contraseña”.</p>
      {tiene && !cambiando && (
        <>
          <div className="fr">
            <div className="ff"><span>Usuario</span><b style={{ fontWeight: 400 }}>{p.username}</b></div>
            <div className="ff"><span>Estado</span><EstadoPortal username={p.username} accessEnabled={p.accessEnabled} /></div>
            <div className="ff"><span>Último acceso</span><b style={{ fontWeight: 400 }}>{fecha(p.lastLoginAt)}</b></div>
          </div>
          <div className="chips">
            <button className="chip-btn" onClick={() => { setPassword(generarPassword()); setCambiando(true); setEntregar(null); }}>Cambiar contraseña</button>
            <button className="chip-btn" disabled={pendiente} onClick={() => correr(() => p.cambiar(!p.accessEnabled))}>{p.accessEnabled ? "Desactivar acceso" : "Activar acceso"}</button>
            <button className="chip-btn bad" disabled={pendiente} onClick={() => confirm(`¿Quitarle el acceso a ${p.nombre}? Se borra su usuario y contraseña.`) && correr(() => p.quitar(), (r) => r.ok && setCambiando(true))}>Quitar acceso</button>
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
          <span className="mono">Datos para {p.quien} · solo se muestran ahora</span>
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
          {!p.email && <small>No tiene correo guardado: se abrirá tu correo para que escribas la dirección.</small>}
        </div>
      )}
    </section>
  );
}
