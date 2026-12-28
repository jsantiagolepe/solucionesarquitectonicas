"use client";

import { useRef, useState } from "react";
import EstilosMuebles from "@/components/casas/EstilosMuebles";
import Muebles from "@/components/casas/Muebles";
import { ESPACIOS, ESTILOS, faltantes, ponerEn, type Espacio, type Estilo, type FotoAmueblada } from "@/lib/amueblado";
import { cld } from "@/lib/cloudinary";
import type { IaMuebles } from "@/lib/panel/amueblado-servidor";
import { subirFoto } from "@/lib/panel/foto";
import "./muebles-casa.css";

const PESOS_POR_FOTO = 1; // ~0.05 USD por imagen

async function pedir<T>(cuerpo: object): Promise<T> {
  const res = await fetch("/api/panel/amueblado", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.message || "No se pudieron poner los muebles.");
  return datos as T;
}

const clave = (photo: string, estilo: Estilo) => `${photo}|${estilo}`;

/** Muebles virtuales de una casa: se dice qué espacio es cada foto, la IA los pone
    (o se sube la foto ya amueblada) y aquí mismo se ve como la verá el cliente. */
export default function MueblesCasa({ fotos, value, onChange, ia }: { fotos: string[]; value: FotoAmueblada[]; onChange: (v: FotoAmueblada[]) => void; ia: IaMuebles }) {
  const [ocupadas, setOcupadas] = useState<Set<string>>(new Set());
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [viendo, setViendo] = useState<Record<string, Estilo | null>>({});
  const [avance, setAvance] = useState<{ va: number; de: number } | null>(null);
  const [revisando, setRevisando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const detener = useRef(false);
  // Varias fotos terminan mientras la lista cambia: siempre se parte de la última.
  const actual = useRef(value);
  actual.current = value;
  const poner = (photo: string, cambio: Partial<FotoAmueblada>) => {
    actual.current = ponerEn(actual.current, photo, cambio);
    onChange(actual.current);
  };

  const elegidas = value.filter((f) => fotos.includes(f.photo));
  const faltan = faltantes(value, fotos);
  const trabajando = revisando || avance !== null || ocupadas.size > 0;

  async function hacer(photo: string, estilo: Estilo, obtener: () => Promise<string>): Promise<boolean> {
    const k = clave(photo, estilo);
    setOcupadas((s) => new Set(s).add(k));
    setErrores(({ [k]: _, ...resto }) => resto);
    try {
      poner(photo, { [estilo]: await obtener() });
      setViendo((v) => ({ ...v, [photo]: estilo }));
      return true;
    } catch (e) {
      setErrores((x) => ({ ...x, [k]: (e as Error).message }));
      return false;
    } finally {
      setOcupadas((s) => { const n = new Set(s); n.delete(k); return n; });
    }
  }
  const amueblar = (photo: string, espacio: Espacio, estilo: Estilo) =>
    hacer(photo, estilo, async () => (await pedir<{ url: string }>({ photo, espacio, estilo })).url);

  async function buscar() {
    setRevisando(true);
    setAviso(null);
    try {
      const r = await pedir<{ photo: string; espacio: Espacio | null }[]>({ photos: fotos.slice(0, 30) });
      const nuevas = r.filter((f) => f.espacio && !actual.current.some((v) => v.photo === f.photo));
      nuevas.forEach((f) => poner(f.photo, { espacio: f.espacio! }));
      const n = r.filter((f) => f.espacio).length;
      setAviso(n ? `${n} de ${r.length} fotos se prestan para muebles. Revisa que el espacio esté bien.` : "Ninguna foto se presta para muebles.");
    } catch (e) {
      setAviso((e as Error).message);
    } finally {
      setRevisando(false);
    }
  }

  async function amueblarTodas() {
    detener.current = false;
    // De una en una: así el servidor no se satura y se puede detener.
    for (const [i, f] of faltan.entries()) {
      if (detener.current) break;
      setAvance({ va: i + 1, de: faltan.length });
      // Si la primera falla (saldo, llave), no tiene caso seguir con las demás.
      if (!(await amueblar(f.photo, f.espacio, f.estilo)) && i === 0) break;
    }
    setAvance(null);
  }

  if (!fotos.length) return <small className="note">Primero sube las fotos de la casa.</small>;
  return (
    <div className="mc">
      <p className="note">Dile a cada foto qué espacio es. Las de fachada, baño o pasillo se dejan sin muebles.</p>
      <div className="mc-acc">
        {ia.revisar && <button type="button" className="chip-btn" disabled={trabajando} onClick={buscar}>{revisando ? "Revisando fotos…" : "Buscar qué fotos sirven"}</button>}
        {ia.amueblar && faltan.length > 0 && (
          <button type="button" className="chip-btn sel" disabled={trabajando} onClick={amueblarTodas}>
            {avance ? `Amueblando ${avance.va} de ${avance.de}…` : `Amueblar todo (${faltan.length} ${faltan.length === 1 ? "imagen" : "imágenes"}, unos $${faltan.length * PESOS_POR_FOTO})`}
          </button>
        )}
        {avance && <button type="button" className="chip-btn" onClick={() => { detener.current = true; }}>Detener</button>}
      </div>
      {aviso && <small className="note" role="status">{aviso}</small>}
      {!ia.amueblar && <small className="note">Falta la llave de Google en el servidor para que se amueblen solas. Mientras, copia la instrucción, haz la foto en la app de Gemini y súbela aquí.</small>}

      <div className="mc-g">
        {fotos.map((photo, i) => {
          const f = value.find((x) => x.photo === photo);
          const estilo = viendo[photo] && f?.[viendo[photo]!] ? viendo[photo]! : null;
          return (
            <figure key={photo} className={f ? "on" : undefined}>
              <div className="mc-foto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cld(photo, 800)} alt={`Foto ${i + 1}`} loading="lazy" />
                {f && <Muebles src={estilo ? f[estilo]! : null} alt={`Foto ${i + 1} con muebles`} sizes="420px" />}
                {f && ESTILOS.some(([e]) => f[e]) && <EstilosMuebles foto={f} estilo={estilo} elegir={(e) => setViendo((v) => ({ ...v, [photo]: e }))} />}
              </div>
              <select
                aria-label={`Espacio de la foto ${i + 1}`}
                value={f?.espacio ?? ""}
                onChange={(e) => {
                  if (e.target.value) return poner(photo, { espacio: e.target.value as Espacio });
                  if (f && ESTILOS.some(([x]) => f[x]) && !confirm("¿Quitar los muebles de esta foto?")) return;
                  onChange(value.filter((x) => x.photo !== photo));
                }}
              >
                <option value="">Sin muebles</option>
                {ESPACIOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
              {f && ESTILOS.map(([e, nombre]) => (
                <Fila key={e} nombre={nombre} hay={!!f[e]} ocupada={ocupadas.has(clave(photo, e))} error={errores[clave(photo, e)]} bloqueada={avance !== null}
                  amueblar={ia.amueblar ? () => amueblar(photo, f.espacio, e) : undefined}
                  instruccion={ia.instrucciones[f.espacio]?.[e]}
                  subir={(file) => hacer(photo, e, () => subirFoto(file, "casas"))}
                  quitar={() => poner(photo, { [e]: undefined })} />
              ))}
            </figure>
          );
        })}
      </div>
      {elegidas.length > 0 && <small className="note">Revisa que no cambien muros, puertas ni ventanas. Lo que se ve aquí se publica al guardar la casa.</small>}
    </div>
  );
}

function Fila({ nombre, hay, ocupada, bloqueada, error, amueblar, instruccion, subir, quitar }: {
  nombre: string; hay: boolean; ocupada: boolean; bloqueada: boolean; error?: string;
  amueblar?: () => void; instruccion?: string; subir: (f: File) => void; quitar: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [copiada, setCopiada] = useState(false);
  const inactivo = ocupada || bloqueada;
  return (
    <div className="mc-fila">
      <b>{nombre}</b>
      <span role="status">{ocupada ? "Poniendo muebles…" : hay ? "Lista" : "Falta"}</span>
      <div>
        {amueblar && <button type="button" className="chip-btn" disabled={inactivo} onClick={amueblar}>{hay ? "Repetir" : "Amueblar"}</button>}
        {!amueblar && instruccion && (
          <button type="button" className="chip-btn" onClick={() => navigator.clipboard.writeText(instruccion).then(() => { setCopiada(true); setTimeout(() => setCopiada(false), 2000); })}>
            {copiada ? "Copiada" : "Copiar instrucción"}
          </button>
        )}
        <button type="button" className="chip-btn" disabled={inactivo} onClick={() => input.current?.click()}>Subir</button>
        {hay && <button type="button" className="chip-btn" disabled={inactivo} aria-label={`Quitar ${nombre}`} onClick={quitar}>Quitar</button>}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files?.[0]) subir(e.target.files[0]); e.target.value = ""; }} />
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
