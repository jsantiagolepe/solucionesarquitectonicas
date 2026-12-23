"use client";

import { useState } from "react";
import { abrirLinkMaps, agregarColonia, guardarUbicacion } from "@/app/(portal)/admin/actions";
import type { Casa, Colonia } from "@/lib/panel/tipos";
import { esLinkCorto, leerCoordenadas, linkMaps, RADIO, tieneUbicacion, ubicacionAForm, validarUbicacion, type UbicacionForm } from "@/lib/panel/ubicacion";
import { Campo, Errores, Toggle } from "./campos";
import Drawer from "./Drawer";
import MapaColonia from "./MapaColonia";
import { useAccion } from "./useAccion";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Fraccionamientos y colonias (como en el panel de Inmo Js). */
export default function ColoniasBoard({ colonias, casas }: { colonias: Colonia[]; casas: Casa[] }) {
  const [city, setCity] = useState("Colima");
  const [colony, setColony] = useState("");
  const [editando, setEditando] = useState<Colonia | null>(null);
  const { pendiente, msg, correr } = useAccion();
  const cuantas = (c: Colonia) => casas.filter((x) => x.colony && norm(x.colony) === norm(c.colony)).length;

  function agregar() {
    const nueva = { city: city.trim(), colony: colony.trim() };
    const ya = colonias.find((c) => norm(c.city) === norm(nueva.city) && norm(c.colony) === norm(nueva.colony));
    correr(() => agregarColonia(city, colony), (r) => {
      if (!r.ok) return;
      setColony("");
      setEditando(ya ?? nueva); // sigue con su ubicación
    });
  }

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Casas en venta</span>
          <h1>Fracciona<span className="serif">mientos.</span></h1>
          <p>Las colonias donde tienen casas y su ubicación: aparecen al dar de alta una casa y ayudan a que Google las encuentre por zona.</p>
        </div>
      </div>
      <div className="grid mat">
        <div className="card scroll">
          {colonias.length === 0 ? (
            <p style={{ color: "var(--mute)" }}>Todavía no hay fraccionamientos. Agrega el primero.</p>
          ) : (
            <table className="t">
              <thead><tr><th>Fraccionamiento</th><th>Ciudad</th><th className="r">Casas</th><th>Ubicación (GPS)</th><th /></tr></thead>
              <tbody>
                {colonias.map((c) => (
                  <tr key={`${c.city}|${c.colony}`}>
                    <td>{c.colony}</td>
                    <td>{c.city}</td>
                    <td className="r">{cuantas(c)}</td>
                    <td>
                      {tieneUbicacion(c)
                        ? <a href={linkMaps(c.latitude, c.longitude)} target="_blank" rel="noopener" title="Ver en Google Maps" style={{ whiteSpace: "nowrap" }}>{c.latitude.toFixed(5)}, {c.longitude.toFixed(5)} ↗</a>
                        : <span className="pill warn">Sin ubicación</span>}
                    </td>
                    <td className="r"><button className="chip-btn" aria-label={`Ubicación de ${c.colony}`} onClick={() => setEditando(c)}>{tieneUbicacion(c) ? "Editar" : "Agregar ubicación"}</button></td>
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
          <button className="btn sm" disabled={pendiente} onClick={agregar}>{pendiente ? "Guardando…" : "Agregar"} <i>+</i></button>
          {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
          <p className="note">Al agregarlo se abre el mapa para poner su ubicación.</p>
        </div>
      </div>
      {editando && <UbicacionDrawer key={`${editando.city}|${editando.colony}`} colonia={editando} onClose={() => setEditando(null)} />}
    </>
  );
}

function UbicacionDrawer({ colonia, onClose }: { colonia: Colonia; onClose: () => void }) {
  const [f, setF] = useState<UbicacionForm>(() => ubicacionAForm(colonia));
  const [link, setLink] = useState("");
  const [nota, setNota] = useState("");
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, correr } = useAccion();
  const set = <K extends keyof UbicacionForm>(k: K, v: UbicacionForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const poner = ([latitude, longitude]: [string, string]) => setF((x) => ({ ...x, latitude, longitude }));

  // Lo que se dibuja: lo que ya es válido de lo que está escrito.
  const punto = validarUbicacion({ ...f, radius: "", boundary: "" }).datos;
  const contorno = validarUbicacion({ ...f, radius: "", latitude: "", longitude: "" }).datos?.boundary ?? [];
  const radio = Number(f.radius);
  const centro = punto?.latitude != null && punto.longitude != null ? { lat: punto.latitude, lng: punto.longitude } : null;

  async function pegar(v: string) {
    setLink(v);
    setNota("");
    if (!v.trim()) return;
    const c = leerCoordenadas(v);
    if (c) { poner(c); return setNota("Listo: coordenadas tomadas del link."); }
    if (!esLinkCorto(v)) return setNota("Ese link no trae coordenadas.");
    setNota("Leyendo el link…");
    const r = await abrirLinkMaps(v).catch(() => null);
    if (r) poner(r);
    setNota(r ? "Listo: coordenadas tomadas del link." : "No pude leer ese link. Pega el link largo del navegador o las coordenadas.");
  }

  function guardar() {
    const v = validarUbicacion(f);
    setErrores(v.errores);
    if (!v.datos) return;
    correr(() => guardarUbicacion(colonia.city, colonia.colony, f), (r) => (r.ok ? onClose() : setErrores([r.message])));
  }

  return (
    <Drawer title={colonia.colony} onClose={onClose}>
      <div className="body">
        <Errores errores={errores} />
        <Campo label="Link de Google Maps" hint={nota || "Pégalo y se llenan las coordenadas."}>
          <input inputMode="url" value={link} onChange={(e) => void pegar(e.target.value)} placeholder="https://maps.app.goo.gl/…" />
        </Campo>
        <div>
          <MapaColonia centro={centro} radio={radio > 0 && radio <= 20000 ? radio : RADIO} contorno={contorno} onClick={(p) => poner([p.lat.toFixed(6), p.lng.toFixed(6)])} />
          <p className="note" style={{ marginTop: ".4rem" }}>Toca el mapa para poner el centro de {colonia.colony}.</p>
        </div>
        <div className="fr">
          <Campo label="Latitud">
            <input inputMode="text" value={f.latitude} placeholder="19.2433" onChange={(e) => { const c = leerCoordenadas(e.target.value); if (c) poner(c); else set("latitude", e.target.value); }} />
          </Campo>
          <Campo label="Longitud"><input inputMode="text" value={f.longitude} placeholder="-103.725" onChange={(e) => set("longitude", e.target.value)} /></Campo>
          <Campo label="Radio"><div className="suf"><input inputMode="numeric" value={f.radius} placeholder={String(RADIO)} onChange={(e) => set("radius", e.target.value)} /><em>m</em></div></Campo>
        </div>
        <Campo label="Contorno (opcional)" hint="Un punto por línea, “latitud, longitud”, en orden alrededor del fraccionamiento. Con 3 o más se dibuja su forma; vacío, un círculo.">
          <textarea value={f.boundary} spellCheck={false} placeholder={"19.2850, -103.7050\n19.2840, -103.7020\n19.2830, -103.7040"} onChange={(e) => set("boundary", e.target.value)} />
        </Campo>
        <Toggle checked={f.geoVerified} onChange={(v) => set("geoVerified", v)} label="Ya revisé en el mapa que la ubicación es correcta" />
      </div>
      <div className="form-bar">
        <button className="btn sm line" onClick={onClose} disabled={pendiente}>Cancelar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar ubicación"} <i>✓</i></button>
      </div>
    </Drawer>
  );
}
