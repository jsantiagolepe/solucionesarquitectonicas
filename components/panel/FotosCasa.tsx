"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { DriveFile } from "@/lib/panel/carpeta-drive";
import { prepararFoto, subirFoto } from "@/lib/panel/foto";
import { bajarFoto } from "@/lib/panel/traer-drive";
import { ahorro, enMB } from "@/lib/panel/peso";
import { cargarImagen, ponerLogo, razon } from "@/lib/panel/logo-foto";
import { ANCHO_LOGO, ANCHO_MAX, ANCHO_MIN, dentro, medidaLogo, POSICIONES, puntoDe, type LogosConfig, type LogoSlot, type Posicion, type Punto } from "@/lib/panel/logos";
import { cld } from "@/lib/cloudinary";
import { Fotos } from "./campos";

// Copia de trabajo para acomodar el logo: ya a su tamaño final pero casi sin
// comprimir, para que la foto solo pierda calidad una vez (al subirla).
const COPIA = { calidad: 0.96, targetBytes: 12 * 1024 * 1024, siempre: true };

type Eleccion = LogoSlot | "sin";

interface Pendiente {
  id: string;
  file: File;
  pesaba: number; // bytes del archivo original
  vista: string; // object URL
  razon: number; // ancho / alto
  logo?: Eleccion; // sin elegir = el de todas
  punto?: Punto; // movido a mano
  reemplaza?: string; // foto ya subida a la que se le pone el logo
  error?: string;
}

/** Para que el formulario le pase las fotos de una carpeta de Drive. */
export interface FotosCasaRef { traer: (fotos: DriveFile[]) => Promise<void> }

/** Fotos de una casa: antes de subirlas se ve y se acomoda el logo (como en Inmo Js). */
export default function FotosCasa({ value, onChange, logos, ref }: { value: string[]; onChange: (v: string[]) => void; logos: LogosConfig; ref?: Ref<FotosCasaRef> }) {
  const [lista, setLista] = useState<Pendiente[]>([]);
  const [preparando, setPreparando] = useState(0);
  const [avisos, setAvisos] = useState<string[]>([]);
  const [resumen, setResumen] = useState<{ fotos: number; antes: number; ahora: number } | null>(null);
  const listaRef = useRef(lista);
  listaRef.current = lista;
  const actual = useRef(value);
  actual.current = value;
  const siguiente = useRef(0);

  useEffect(() => () => listaRef.current.forEach((p) => URL.revokeObjectURL(p.vista)), []);

  type Entrada = { nombre: string; pesaba?: number; leer: () => Promise<File>; reemplaza?: string };

  // De `aLaVez` en `aLaVez`, pero siempre en su orden.
  async function agregar(entradas: Entrada[], aLaVez = 1) {
    setAvisos([]);
    setResumen(null);
    setPreparando((n) => n + entradas.length);
    const preparar = async (e: Entrada): Promise<Pendiente | null> => {
      let vista = "";
      try {
        const file = await e.leer();
        vista = URL.createObjectURL(file);
        const img = await cargarImagen(vista);
        return { id: `${++siguiente.current}-${e.nombre}`, file, pesaba: e.pesaba ?? 0, vista, razon: razon(img), reemplaza: e.reemplaza };
      } catch (error) {
        if (vista) URL.revokeObjectURL(vista);
        setAvisos((a) => [...a, `${e.nombre}: ${(error as Error).message}`]);
        return null;
      }
    };
    for (let i = 0; i < entradas.length; i += aLaVez) {
      const grupo = await Promise.all(entradas.slice(i, i + aLaVez).map(preparar));
      setLista((l) => [...l, ...grupo.filter((p) => p !== null)]);
      setPreparando((n) => n - grupo.length);
    }
  }

  // Las de Drive ya llegan a su medida: se comprimen una sola vez, al subirlas.
  useImperativeHandle(ref, () => ({ traer: (fotos) => agregar(fotos.map((f) => ({ nombre: f.name, leer: () => bajarFoto(f) })), 4) }));

  const yaSubidas = (urls: string[]) =>
    agregar(urls.map((src) => ({
      nombre: `Foto ${value.indexOf(src) + 1}`,
      reemplaza: src,
      leer: async () => {
        const res = await fetch(src).catch(() => null);
        if (!res?.ok) throw new Error("no se pudo abrir la foto.");
        const blob = await res.blob();
        return prepararFoto(new File([blob], "foto.jpg", { type: blob.type }), COPIA);
      },
    })));

  function quitar(ids: string[]) {
    listaRef.current.filter((p) => ids.includes(p.id)).forEach((p) => URL.revokeObjectURL(p.vista));
    setLista((l) => l.filter((p) => !ids.includes(p.id)));
  }

  function subida(p: Pendiente, url: string, bytes: number) {
    if (p.pesaba) setResumen((r) => ({ fotos: (r?.fotos ?? 0) + 1, antes: (r?.antes ?? 0) + p.pesaba, ahora: (r?.ahora ?? 0) + bytes }));
    const v = actual.current;
    // Si la original se quitó mientras tanto, la nueva se agrega al final.
    const nuevo = p.reemplaza && v.includes(p.reemplaza) ? v.map((x) => (x === p.reemplaza ? url : x)) : [...v, url];
    actual.current = nuevo;
    onChange(nuevo);
    quitar([p.id]);
  }

  return (
    <>
      <Fotos
        value={value}
        onChange={onChange}
        carpeta="casas"
        alElegir={(files) => agregar(files.map((f) => ({ nombre: f.name, pesaba: f.size, leer: () => prepararFoto(f, COPIA) })))}
        alLogo={(src) => yaSubidas([src])}
      />
      {value.length > 0 && (
        <button type="button" className="chip-btn" style={{ justifySelf: "start" }} disabled={preparando > 0} onClick={() => yaSubidas(value)}>Poner logo a las fotos ya subidas</button>
      )}
      {preparando > 0 && lista.length === 0 && <small className="note" role="status">Aligerando {preparando} {preparando === 1 ? "foto" : "fotos"}…</small>}
      {resumen && lista.length === 0 && <div className="okmsg" role="status">{ahorro(resumen)}</div>}
      {avisos.length > 0 && lista.length === 0 && <div className="errs" role="alert">{avisos.map((a) => <span key={a}>{a}</span>)}</div>}
      {lista.length > 0 && (
        <EditorLogo
          lista={lista}
          preparando={preparando}
          avisos={avisos}
          logos={logos}
          cambiar={(id, c) => setLista((l) => l.map((p) => (p.id === id ? { ...p, ...c } : p)))}
          reacomodar={() => setLista((l) => l.map((p) => ({ ...p, punto: undefined })))}
          mismoLogo={() => setLista((l) => l.map((p) => ({ ...p, logo: undefined })))}
          quitar={quitar}
          subida={subida}
        />
      )}
    </>
  );
}

function EditorLogo({ lista, preparando, avisos, logos, cambiar, reacomodar, mismoLogo, quitar, subida }: {
  lista: Pendiente[]; preparando: number; avisos: string[]; logos: LogosConfig;
  cambiar: (id: string, c: Partial<Pendiente>) => void; reacomodar: () => void; mismoLogo: () => void;
  quitar: (ids: string[]) => void; subida: (p: Pendiente, url: string, bytes: number) => void;
}) {
  const [logo, setLogo] = useState<Eleccion>(logos.porDefecto);
  const [posicion, setPosicion] = useState<Posicion>("abajoDerecha");
  const [ancho, setAncho] = useState(ANCHO_LOGO);
  const [razones, setRazones] = useState<Partial<Record<LogoSlot, number>>>({});
  const [avance, setAvance] = useState<{ va: number; de: number } | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  const ocupado = avance !== null;
  const nuevas = lista.some((p) => !p.reemplaza);

  useEffect(() => {
    for (const l of logos.logos) cargarImagen(l.url).then((i) => setRazones((r) => ({ ...r, [l.slot]: razon(i) }))).catch(() => undefined);
  }, [logos]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    caja.current?.focus();
    return () => { document.body.style.overflow = prev; };
  }, []);

  const eleccion = (p: Pendiente) => p.logo ?? logo;
  const logoDe = (p: Pendiente) => logos.logos.find((l) => l.slot === eleccion(p)) ?? null;
  const colocar = (p: Pendiente, slot: LogoSlot) => {
    const m = medidaLogo(ancho, p.razon, razones[slot] ?? 3);
    return { m, punto: p.punto ? dentro(p.punto, m) : puntoDe(posicion, p.id, m, p.razon) };
  };

  function cancelar() {
    if (ocupado) return;
    if (nuevas && !confirm("¿Cerrar sin subir estas fotos?")) return;
    quitar(lista.map((p) => p.id));
  }

  async function subirTodas() {
    const porSubir = [...lista];
    setAvance({ va: 0, de: porSubir.length });
    // De una en una: el backend limita las subidas por minuto.
    for (const [i, p] of porSubir.entries()) {
      setAvance({ va: i + 1, de: porSubir.length });
      const l = logoDe(p);
      // Una ya subida y "sin logo" se queda como estaba.
      if (p.reemplaza && !l) { quitar([p.id]); continue; }
      try {
        const file = l ? await ponerLogo(p.file, l.url, colocar(p, l.slot).punto, ancho) : await prepararFoto(p.file, { siempre: true });
        subida(p, await subirFoto(file, "casas"), file.size);
      } catch (e) {
        cambiar(p.id, { error: (e as Error).message || "No se pudo subir." });
      }
    }
    setAvance(null);
  }

  return (
    <div className="logo-ed" role="dialog" aria-modal="true" aria-label="Logo en las fotos" ref={caja} tabIndex={-1} onKeyDown={(e) => e.key === "Escape" && cancelar()}>
      <header>
        <div><h2>Logo en las fotos</h2><p className="note">Arrastra el logo para moverlo. Así como se ve, así se sube.</p></div>
        <button type="button" className="ib" aria-label="Cerrar" onClick={cancelar} disabled={ocupado}>×</button>
      </header>
      <fieldset className="logo-op" disabled={ocupado}>
        <div className="ff">
          <span>Logo para todas</span>
          <div className="radios" role="radiogroup" aria-label="Logo para todas">
            {[...logos.logos.map((l) => [l.slot, l.label] as [Eleccion, string]), ["sin", "Sin logo"] as [Eleccion, string]].map(([v, t]) => (
              <button key={v} type="button" role="radio" aria-checked={logo === v} className={logo === v ? "on" : ""} onClick={() => { setLogo(v); mismoLogo(); }}>{t}</button>
            ))}
          </div>
        </div>
        <label className="ff">
          <span>Posición</span>
          <select value={posicion} onChange={(e) => { setPosicion(e.target.value as Posicion); reacomodar(); }}>
            {POSICIONES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label className="ff">
          <span>Tamaño · {Math.round(ancho * 100)} %</span>
          <input type="range" min={ANCHO_MIN} max={ANCHO_MAX} step={0.01} value={ancho} onChange={(e) => setAncho(Number(e.target.value))} />
        </label>
      </fieldset>
      <div className="logo-g">
        {avisos.length > 0 && <div className="errs" role="alert" style={{ gridColumn: "1/-1" }}>{avisos.map((a) => <span key={a}>{a}</span>)}</div>}
        {lista.map((p) => {
          const l = logoDe(p);
          const c = l ? colocar(p, l.slot) : null;
          return (
            <figure key={p.id}>
              <Marco p={p} logoUrl={l ? cld(l.url, 1200) : null} punto={c?.punto ?? null} ancho={c?.m.w ?? 0} mover={ocupado ? undefined : (punto) => c && cambiar(p.id, { punto: dentro(punto, c.m) })} />
              <figcaption>
                <select aria-label="Logo de esta foto" value={String(eleccion(p))} disabled={ocupado} onChange={(e) => cambiar(p.id, { logo: e.target.value === "sin" ? "sin" : (Number(e.target.value) as LogoSlot) })}>
                  {logos.logos.map((x) => <option key={x.slot} value={x.slot}>{x.label}</option>)}
                  <option value="sin">Sin logo</option>
                </select>
                <button type="button" className="chip-btn" disabled={ocupado} onClick={() => quitar([p.id])}>{p.reemplaza ? "Dejar igual" : "Quitar"}</button>
              </figcaption>
              {p.pesaba > 0 && <small className="note">El original pesa {enMB(p.pesaba)}. Se sube ligera, máximo 1.5 MB.</small>}
              {p.error && <small style={{ color: "var(--bad)" }} role="alert">{p.error}</small>}
            </figure>
          );
        })}
        {preparando > 0 && <div className="note" role="status">Aligerando {preparando} más…</div>}
      </div>
      <footer>
        <span className="note" role="status">{avance ? `Subiendo ${avance.va} de ${avance.de}…` : "Al terminar, guarda la casa para publicar los cambios."}</span>
        <button type="button" className="btn sm line" onClick={cancelar} disabled={ocupado}>Cancelar</button>
        <button type="button" className="btn sm" onClick={subirTodas} disabled={ocupado || preparando > 0}>{ocupado ? "Subiendo…" : `Subir ${lista.length} ${lista.length === 1 ? "foto" : "fotos"}`} <i>↑</i></button>
      </footer>
    </div>
  );
}

/** La foto en su proporción, con el logo encima (se arrastra con mouse o dedo). */
function Marco({ p, logoUrl, punto, ancho, mover }: { p: Pendiente; logoUrl: string | null; punto: Punto | null; ancho: number; mover?: (p: Punto) => void }) {
  const marco = useRef<HTMLDivElement>(null);
  const agarre = useRef<{ dx: number; dy: number } | null>(null);
  const en = (e: React.PointerEvent): Punto => {
    const r = marco.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  return (
    <div className="logo-m" ref={marco} style={{ aspectRatio: String(p.razon) }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.vista} alt="Foto por subir" draggable={false} />
      {logoUrl && punto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt="Logo"
          draggable={false}
          className="lg-i"
          style={{ left: `${punto.x * 100}%`, top: `${punto.y * 100}%`, width: `${ancho * 100}%` }}
          onPointerDown={(e) => {
            if (!mover) return;
            e.preventDefault();
            const a = en(e);
            e.currentTarget.setPointerCapture(e.pointerId);
            agarre.current = { dx: punto.x - a.x, dy: punto.y - a.y };
          }}
          onPointerMove={(e) => {
            if (!agarre.current || !mover) return;
            const a = en(e);
            mover({ x: a.x + agarre.current.dx, y: a.y + agarre.current.dy });
          }}
          onPointerUp={() => { agarre.current = null; }}
          onPointerCancel={() => { agarre.current = null; }}
        />
      )}
    </div>
  );
}
