"use client";

import { useRef, useState, type FormEvent } from "react";
import { waLink } from "@/data/site";
import { medirAccion } from "@/lib/medir";
import { TIPOS, mensajeDeContacto } from "@/lib/prospectos";

/** Formulario que guarda a la persona interesada y abre WhatsApp con el mensaje escrito. */
export default function ContactForm() {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [tipo, setTipo] = useState<string>(TIPOS[0][0]);
  const [msg, setMsg] = useState("");
  const [falta, setFalta] = useState(false);
  // Los mismos datos llevan la misma clave: dos clics no lo guardan dos veces.
  const ultima = useRef({ datos: "", clave: "" });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) { setFalta(true); return; }
    const datos = { nombre, telefono, tipo, mensaje: msg };
    const firma = JSON.stringify(datos);
    if (ultima.current.datos !== firma) ultima.current = { datos: firma, clave: crypto.randomUUID() };
    // Sin esperar: WhatsApp debe abrirse con el clic (si no, el navegador lo bloquea).
    void fetch("/api/prospectos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...datos, clave: ultima.current.clave }),
      keepalive: true,
    }).catch(() => {});
    window.open(waLink(mensajeDeContacto(datos)), "_blank", "noopener");
    medirAccion("formulario", "contacto");
  };

  return (
    <form className="rv d1" noValidate onSubmit={enviar}>
      <div className="field">
        <label className="mono" htmlFor="fName">Nombre</label>
        <input id="fName" value={nombre} onChange={(e) => { setNombre(e.target.value); setFalta(false); }}
          placeholder={falta ? "Escribe tu nombre, por favor" : "¿Cómo te llamas?"} autoComplete="name" aria-invalid={falta || undefined} />
      </div>
      <div className="field">
        <label className="mono" htmlFor="fTel">Teléfono (opcional)</label>
        <input id="fTel" type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)}
          placeholder="Para llamarte si lo prefieres" autoComplete="tel" maxLength={20} />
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
