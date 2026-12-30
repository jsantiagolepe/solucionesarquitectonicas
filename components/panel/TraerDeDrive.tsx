"use client";

import { useState } from "react";
import type { DriveFile } from "@/lib/panel/carpeta-drive";
import type { Ficha } from "@/lib/panel/ficha";
import { abrirCarpeta, pedirFicha } from "@/lib/panel/traer-drive";
import { Campo } from "./campos";

/** El enlace de una carpeta de Google Drive: trae sus fotos y llena los datos con su ficha. */
export default function TraerDeDrive({ onFicha, onFotos, hayMarcas }: { onFicha: (f: Ficha) => boolean; onFotos: (fotos: DriveFile[]) => Promise<void>; hayMarcas: boolean }) {
  const [enlace, setEnlace] = useState("");
  const [abriendo, setAbriendo] = useState(false);
  const [leyendo, setLeyendo] = useState(false);
  const [avisos, setAvisos] = useState<string[]>([]);
  const avisar = (a: string) => setAvisos((x) => [...x, a]);

  async function leer(textos: Parameters<typeof pedirFicha>[0]) {
    if (!textos.length) return avisar("La carpeta no trae ficha en texto o Word: llena los datos a mano.");
    setLeyendo(true);
    try {
      if (!onFicha(await pedirFicha(textos))) avisar("La ficha no trae datos que se puedan llenar.");
    } catch (e) {
      avisar((e as Error).message);
    } finally {
      setLeyendo(false);
    }
  }

  async function traer() {
    if (!enlace.trim() || abriendo) return;
    setAbriendo(true);
    setAvisos([]);
    try {
      const c = await abrirCarpeta(enlace);
      if (c.folders > 0) avisar(`La carpeta trae ${c.folders === 1 ? "otra carpeta" : `otras ${c.folders} carpetas`} adentro: pega su enlace para traer esas fotos.`);
      if (!c.photos.length && !c.texts.length) return avisar("Esa carpeta no tiene fotos ni ficha.");
      if (!c.photos.length) avisar("Esa carpeta no tiene fotos.");
      await Promise.all([leer(c.texts), onFotos(c.photos)]);
      setEnlace("");
    } catch (e) {
      avisar((e as Error).message);
    } finally {
      setAbriendo(false);
    }
  }

  return (
    <div className="drive-t">
      <Campo label="Traer de una carpeta de Google Drive">
        <input
          type="url"
          value={enlace}
          placeholder="Pega aquí el enlace de la carpeta"
          autoComplete="off"
          onChange={(e) => setEnlace(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); traer(); } }}
        />
      </Campo>
      <button type="button" className="btn sm" onClick={traer} disabled={!enlace.trim() || abriendo}>{abriendo ? "Trayendo…" : "Traer fotos y datos"}</button>
      <div className="drive-e" role="status">
        {leyendo && <small className="note">Leyendo la ficha…</small>}
        {!leyendo && hayMarcas && <small className="revisar-n">En rojo: lo que llenó la ficha. Revísalo antes de publicar.</small>}
      </div>
      {avisos.length > 0 && <div className="errs" role="alert">{avisos.map((a) => <span key={a}>{a}</span>)}</div>}
    </div>
  );
}
