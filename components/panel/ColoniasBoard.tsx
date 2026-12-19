"use client";

import { useState } from "react";
import { agregarColonia } from "@/app/(portal)/admin/actions";
import type { Casa, Colonia } from "@/lib/panel/tipos";
import { Campo } from "./campos";
import { useAccion } from "./useAccion";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Fraccionamientos y colonias (como en el panel de Inmo Js). */
export default function ColoniasBoard({ colonias, casas }: { colonias: Colonia[]; casas: Casa[] }) {
  const [city, setCity] = useState("Colima");
  const [colony, setColony] = useState("");
  const { pendiente, msg, correr } = useAccion();
  const cuantas = (c: Colonia) => casas.filter((x) => x.colony && norm(x.colony) === norm(c.colony)).length;

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Casas en venta</span>
          <h1>Fracciona<span className="serif">mientos.</span></h1>
          <p>Las colonias donde tienen casas: aparecen al dar de alta una casa y ayudan a que Google las encuentre por zona.</p>
        </div>
      </div>
      <div className="grid mat">
        <div className="card scroll">
          {colonias.length === 0 ? (
            <p style={{ color: "var(--mute)" }}>Todavía no hay fraccionamientos. Agrega el primero.</p>
          ) : (
            <table className="t">
              <thead><tr><th>Fraccionamiento</th><th>Ciudad</th><th className="r">Casas</th><th>Ubicación</th></tr></thead>
              <tbody>
                {colonias.map((c) => (
                  <tr key={`${c.city}|${c.colony}`}>
                    <td>{c.colony}</td>
                    <td>{c.city}</td>
                    <td className="r">{cuantas(c)}</td>
                    <td>{c.latitude && c.longitude ? <a className="chip-btn" href={`https://www.google.com/maps?q=${c.latitude},${c.longitude}`} target="_blank" rel="noopener">Ver mapa ↗</a> : <span className="pill warn">Sin ubicación</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="card" style={{ display: "grid", gap: "1rem" }}>
          <h3>Agregar fraccionamiento</h3>
          <Campo label="Ciudad"><input value={city} onChange={(e) => setCity(e.target.value)} /></Campo>
          <Campo label="Nombre"><input value={colony} onChange={(e) => setColony(e.target.value)} placeholder="Ej. Real Vista" /></Campo>
          <button className="btn sm" disabled={pendiente} onClick={() => correr(() => agregarColonia(city, colony), (r) => r.ok && setColony(""))}>{pendiente ? "Guardando…" : "Agregar"} <i>+</i></button>
          {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
          <p className="note">Ubicación y contorno en el mapa (como en Inmo Js): pendiente.</p>
        </div>
      </div>
    </>
  );
}
