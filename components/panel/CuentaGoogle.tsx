"use client";

import { useState } from "react";
import { desligarGoogle, ligarGoogle } from "@/app/(portal)/admin/actions";
import { iniciales } from "@/lib/panel/metricas";
import type { UsuarioPanel } from "@/lib/panel/tipos";
import { useAccion } from "./useAccion";

export function Avatar({ u }: { u: Pick<UsuarioPanel, "img" | "name"> }) {
  // eslint-disable-next-line @next/next/no-img-element
  return u.img ? <img className="av-img" src={u.img} alt="" referrerPolicy="no-referrer" /> : <span className="a">{iniciales(u.name) || "?"}</span>;
}

/** Cuentas de Google que se pueden ligar: no son admin ni superadmin y no están ligadas a otra ficha de este tipo. */
export const libresPara = (tipo: "cliente" | "oficial", usuarios: UsuarioPanel[]) =>
  usuarios
    .filter((u) => !u.superadmin && u.estado !== "admin" && !(tipo === "cliente" ? u.cliente : u.oficial))
    .sort((a, b) => Number(b.estado === "pendiente") - Number(a.estado === "pendiente"));

/** En la ficha de un cliente u oficial: con qué cuenta de Google entra. */
export default function CuentaGoogle({ tipo, registroId, userId, usuarios, superadmin }: {
  tipo: "cliente" | "oficial";
  registroId: string;
  userId: string | null | undefined;
  usuarios: UsuarioPanel[];
  superadmin: boolean;
}) {
  const ligada = userId ? usuarios.find((u) => u.id === userId) : undefined;
  const libres = libresPara(tipo, usuarios);
  const [sel, setSel] = useState("");
  const { pendiente, msg, correr } = useAccion();
  const destino = tipo === "cliente" ? "su obra (/cliente)" : "sus obras (/oficial)";

  return (
    <section className="fs cg">
      <header><h2>Cuenta de Google</h2><span className="mono">Entrada principal</span></header>
      {userId ? (
        <div className="cg-ligada">
          {ligada ? <div className="who"><Avatar u={ligada} /><span>{ligada.name}<small>{ligada.email}</small></span></div> : <span className="note">Cuenta ligada (ya no aparece en Usuarios).</span>}
          <span className="pill ok">Entra con Google a {destino}</span>
          {superadmin && <button className="chip-btn bad" disabled={pendiente} onClick={() => confirm("¿Desligar la cuenta de Google? Ya no podrá entrar con ella.") && correr(() => desligarGoogle(tipo, registroId))}>Desligar</button>}
        </div>
      ) : superadmin ? (
        <>
          <p className="note">Pídele que entre una vez en /login con su Google: su cuenta aparece aquí como pendiente y la ligas.</p>
          <div className="cg-sel">
            <select value={sel} onChange={(e) => setSel(e.target.value)} aria-label="Cuenta de Google">
              <option value="">{libres.length ? "Elige la cuenta…" : "No hay cuentas pendientes"}</option>
              {libres.map((u) => <option key={u.id} value={u.id}>{u.name} · {u.email}{u.estado === "pendiente" ? " (pendiente)" : ""}</option>)}
            </select>
            <button className="btn sm" disabled={!sel || pendiente} onClick={() => correr(() => ligarGoogle(tipo, registroId, sel), (r) => r.ok && setSel(""))}>Ligar <i>→</i></button>
          </div>
        </>
      ) : (
        <p className="note">Sin cuenta de Google ligada. Solo el superadministrador liga cuentas (Configuración → Usuarios).</p>
      )}
      {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
    </section>
  );
}
