"use client";

import { useState, type FormEvent } from "react";
import { waLink } from "@/data/site";

const TIPOS = [
  ["Comprar una casa", "Comprar casa"],
  ["Construir casa nueva", "Construir"],
  ["Remodelación", "Remodelación"],
  ["Renders 3D", "Renders 3D"],
  ["Interiorismo", "Interiorismo"],
];

/** Formulario que arma el mensaje y abre WhatsApp. (Con el backend se guardará también como prospecto en el CRM.) */
export default function ContactForm() {
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState(TIPOS[0][0]);
  const [msg, setMsg] = useState("");
  const [falta, setFalta] = useState(false);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) { setFalta(true); return; }
    const txt = `Hola, soy ${nombre.trim()}. Me interesa: ${tipo}.${msg.trim() ? "\n" + msg.trim() : ""}`;
    window.open(waLink(txt), "_blank", "noopener");
  };

  return (
    <form className="rv d1" noValidate onSubmit={enviar}>
      <div className="field">
        <label className="mono" htmlFor="fName">Nombre</label>
        <input id="fName" value={nombre} onChange={(e) => { setNombre(e.target.value); setFalta(false); }}
          placeholder={falta ? "Escribe tu nombre, por favor" : "¿Cómo te llamas?"} autoComplete="name" aria-invalid={falta || undefined} />
      </div>
      <div className="field">
        <span className="mono flabel">Tipo de proyecto</span>
        <div className="types" role="radiogroup" aria-label="Tipo de proyecto">
          {TIPOS.map(([v, l]) => (
            <label key={v}>
              <input type="radio" name="t" value={v} checked={tipo === v} onChange={() => setTipo(v)} />
              <span className="chip">{l}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="field">
        <label className="mono" htmlFor="fMsg">Mensaje</label>
        <textarea id="fMsg" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Terreno de 8 × 20 m, quiero una casa de dos niveles…" />
      </div>
      <button className="send" type="submit">Enviar por WhatsApp <i>→</i></button>
    </form>
  );
}
