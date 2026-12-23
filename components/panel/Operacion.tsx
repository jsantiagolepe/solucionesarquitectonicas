"use client";

import { useState } from "react";
import type { Obra } from "@/lib/panel/tipos";

/** Aviso mientras el servidor no tenga estas secciones (o si falló). */
export function SinServidor({ error }: { error: string | null }) {
  if (!error) return null;
  return <div className="err-band">{/ 404 /.test(` ${error} `) ? "Esta sección ya está lista, pero falta publicar la versión nueva del backend. Mientras tanto no se puede guardar." : `No se pudieron leer los datos del servidor (${error}). Recarga la página en un momento.`}</div>;
}

/** Casillas para elegir una o varias obras. */
export function ElegirObras({ obras, value, onChange }: { obras: Obra[]; value: string[]; onChange: (v: string[]) => void }) {
  if (!obras.length) return <p className="note">Todavía no hay obras registradas.</p>;
  return (
    <ul className="of-check">
      {obras.map((o) => (
        <li key={o._id} className={o.stage === "Entregada" ? "dim" : ""}>
          <label>
            <input type="checkbox" checked={value.includes(o._id)} onChange={(e) => onChange(e.target.checked ? [...value, o._id] : value.filter((x) => x !== o._id))} />
            <span><b>{o.title}</b><small>{[o.client, o.stage].filter(Boolean).join(" · ")}</small></span>
          </label>
        </li>
      ))}
    </ul>
  );
}

/** Select con opciones sugeridas y "Otro" para escribir. */
export function ConOtro({ value, opciones, onChange, label }: { value: string; opciones: string[]; onChange: (v: string) => void; label: string }) {
  const [otro, setOtro] = useState(!!value && !opciones.includes(value));
  return (
    <>
      <select aria-label={label} value={otro ? "__otro" : value} onChange={(e) => { const o = e.target.value === "__otro"; setOtro(o); onChange(o ? "" : e.target.value); }}>
        <option value="">Elige…</option>
        {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        <option value="__otro">Otro (escribir)</option>
      </select>
      {otro && <input aria-label={`${label}: otro`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Escríbelo" />}
    </>
  );
}
