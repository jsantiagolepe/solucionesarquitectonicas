"use client";

import { useState } from "react";
import { enlaceDe, LUGARES, type Lugar } from "@/lib/panel/estadisticas";
import { Campo } from "./campos";

/** Arma el enlace marcado de una publicación: con él se sabe cuánta gente trajo. */
export default function EnlacePublicacion({ paginas }: { paginas: [ruta: string, nombre: string][] }) {
  const [nombre, setNombre] = useState("");
  const [lugar, setLugar] = useState<Lugar>("facebook");
  const [ruta, setRuta] = useState("/");
  const [aviso, setAviso] = useState("");
  const enlace = enlaceDe(ruta, lugar, nombre);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace!);
      setAviso("Copiado");
    } catch {
      setAviso("No se pudo copiar: selecciónalo y cópialo a mano");
    }
    setTimeout(() => setAviso(""), 2500);
  };

  return (
    <div className="es-enlace">
      <div className="fr">
        <Campo label="Nombre de la publicación"><input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Punto Rioja navidad" maxLength={60} /></Campo>
        <Campo label="Dónde la vas a publicar">
          <select value={lugar} onChange={(e) => setLugar(e.target.value as Lugar)}>{LUGARES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </Campo>
        <Campo label="Qué página abre">
          <select value={ruta} onChange={(e) => setRuta(e.target.value)}>{paginas.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </Campo>
      </div>
      <div className="es-copiar">
        <output>{enlace ?? "Escribe el nombre y aquí sale el enlace."}</output>
        <button type="button" className="btn sm" disabled={!enlace} onClick={copiar}>{aviso === "Copiado" ? "Copiado" : "Copiar enlace"}</button>
      </div>
      {aviso && aviso !== "Copiado" && <p role="alert" className="es-v">{aviso}.</p>}
    </div>
  );
}
