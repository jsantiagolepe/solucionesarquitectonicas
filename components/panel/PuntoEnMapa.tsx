"use client";

import { useState } from "react";
import { abrirLinkMaps } from "@/app/(portal)/admin/actions";
import { CERCA_M, esLinkCorto, leerCoordenadas } from "@/lib/panel/ubicacion";
import { Campo } from "./campos";
import MapaColonia from "./MapaColonia";

const r6 = (n: number) => Math.round(n * 1e6) / 1e6;

/** Dónde está la obra: pegando el link de Google Maps, las coordenadas o tocando el mapa. */
export default function PuntoEnMapa({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [nota, setNota] = useState("");
  const c = leerCoordenadas(value);

  async function escribir(v: string) {
    setNota("");
    const largo = leerCoordenadas(v);
    onChange(largo ? largo.join(", ") : v);
    if (largo || !esLinkCorto(v)) return;
    setNota("Leyendo el link…");
    const r = await abrirLinkMaps(v).catch(() => null);
    if (r) onChange(r.join(", "));
    setNota(r ? "" : "No pude leer ese link. Pega el link largo del navegador o las coordenadas.");
  }

  return (
    <>
      <Campo label="Punto en el mapa" hint={nota || "Pega el link de Google Maps. Sirve para saber si las fotos del residente se tomaron en la obra."}>
        <input value={value} onChange={(e) => escribir(e.target.value)} placeholder="19.2433, -103.725" />
      </Campo>
      <div className="chips"><button type="button" className="chip-btn" onClick={() => setAbierto(!abierto)}>{abierto ? "Cerrar mapa" : c ? "Ver en el mapa" : "Elegir en el mapa"}</button></div>
      {abierto && (
        <MapaColonia
          centro={c ? { lat: Number(c[0]), lng: Number(c[1]) } : null} radio={CERCA_M} etiqueta="Mapa: toca donde está la obra"
          onClick={(p) => { setNota(""); onChange(`${r6(p.lat)}, ${r6(p.lng)}`); }}
        />
      )}
    </>
  );
}
