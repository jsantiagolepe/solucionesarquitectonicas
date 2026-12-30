"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cld } from "@/lib/cloudinary";
import { limpiarNumero, mostrarNumero, type ModoNumero } from "@/lib/panel/alta-casa";
import { mover } from "@/lib/panel/forms";
import { subirFoto } from "@/lib/panel/foto";
import { Icon } from "./Icon";

/* Campos reutilizables de los formularios del panel. */

/** `revisar`: lo llenó la ficha; va en rojo hasta que se cambia a mano. */
export function Campo({ label, hint, revisar, children }: { label: string; hint?: string; revisar?: boolean; children: React.ReactNode }) {
  return (
    <label className={`ff${revisar ? " revisar" : ""}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** Solo números. En "pesos" las comas se ponen solas; el valor se guarda sin comas. */
export function Numero({ value, onChange, modo = "decimal", ...resto }: { value: string; onChange: (v: string) => void; modo?: ModoNumero; placeholder?: string; "aria-label"?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const cursor = useRef<number | null>(null); // cifras a la izquierda del cursor
  const texto = mostrarNumero(value, modo);
  // Al entrar o salir una coma el cursor debe seguir junto a la misma cifra.
  useLayoutEffect(() => {
    const el = input.current;
    if (cursor.current === null || !el || document.activeElement !== el) return;
    let i = 0;
    for (let n = cursor.current; i < texto.length && n > 0; i++) if (texto[i] !== ",") n--;
    el.setSelectionRange(i, i);
    cursor.current = null;
  });
  const [, repintar] = useState(0);
  return (
    <input
      {...resto}
      ref={input}
      inputMode={modo === "decimal" ? "decimal" : "numeric"}
      autoComplete="off"
      value={texto}
      onChange={(e) => {
        const corte = e.target.selectionStart ?? e.target.value.length;
        const nuevo = limpiarNumero(e.target.value, modo);
        cursor.current = Math.min(nuevo.length, e.target.value.slice(0, corte).replace(modo === "decimal" ? /[^\d.,]/g : /\D/g, "").length);
        if (nuevo === value) repintar((n) => n + 1);
        else onChange(nuevo);
      }}
    />
  );
}

export function Radios<T extends string>({ value, options, onChange, label }: { value: T; options: readonly (T | [T, string])[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="ff">
      <span>{label}</span>
      <div className="radios" role="radiogroup" aria-label={label}>
        {options.map((o) => {
          const [v, l] = Array.isArray(o) ? o : [o, o];
          return (
            <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? "on" : ""} onClick={() => onChange(v)}>
              {l}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Lista de características ("Doble altura", "Acepta Infonavit"…). */
export function Chips({ value, onChange, label, placeholder, rojas }: { rojas?: ReadonlySet<string>; value: string[]; onChange: (v: string[]) => void; label: string; placeholder: string }) {
  const [nuevo, setNuevo] = useState("");
  const agregar = () => {
    const t = nuevo.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setNuevo("");
  };
  return (
    <div className="ff">
      <span>{label}</span>
      {value.length > 0 && (
        <div className="chips">
          {value.map((c) => (
            <span key={c} className={rojas?.has(c) ? "revisar" : undefined}>
              {c}
              <button type="button" aria-label={`Quitar ${c}`} onClick={() => onChange(value.filter((x) => x !== c))}>×</button>
            </span>
          ))}
        </div>
      )}
      <div className="chip-add">
        <input value={nuevo} placeholder={placeholder} onChange={(e) => setNuevo(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregar(); } }} />
        <button type="button" className="chip-btn" onClick={agregar}>Agregar</button>
      </div>
    </div>
  );
}

/** `alElegir` recibe las fotos en vez de subirlas (para ponerles el logo antes);
    `alLogo` agrega el botón para ponérselo a una que ya está subida.
    Fotos: subir varias (se aligeran en el navegador y van a Cloudinary por el
    backend), ordenar, elegir portada (la primera) y quitar. */
export function Fotos({ value, onChange, carpeta, label = "Fotos", alElegir, alLogo }: { value: string[]; onChange: (v: string[]) => void; carpeta: "casas" | "obras" | "modelos" | "proyectos"; label?: string; alElegir?: (files: File[]) => void; alLogo?: (src: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const actual = useRef(value);
  actual.current = value;

  async function subir(files: FileList | File[]) {
    const lista = [...files].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!lista.length) return;
    if (alElegir) return alElegir(lista);
    setError(null);
    setSubiendo((n) => n + lista.length);
    // De una en una: el backend limita las subidas por minuto.
    for (const file of lista) {
      try {
        const url = await subirFoto(file, carpeta);
        onChange([...actual.current, url]);
      } catch (e) {
        setError(`${file.name}: ${(e as Error).message}`);
      } finally {
        setSubiendo((n) => n - 1);
      }
    }
  }

  return (
    <div className="ff">
      <span>{label} · {value.length} {value.length === 1 ? "foto" : "fotos"} · la primera es la portada</span>
      <div className="photos">
        {value.map((src, i) => (
          <div className="photo" key={src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cld(src, 360)} alt={`Foto ${i + 1}`} />
            {i === 0 && <span className="cover">Portada</span>}
            <div className="tools">
              <span style={{ display: "flex", gap: ".25rem" }}>
                <button type="button" aria-label="Mover a la izquierda" disabled={i === 0} onClick={() => onChange(mover(value, i, i - 1))}>←</button>
                <button type="button" aria-label="Mover a la derecha" disabled={i === value.length - 1} onClick={() => onChange(mover(value, i, i + 1))}>→</button>
              </span>
              <span style={{ display: "flex", gap: ".25rem" }}>
                {alLogo && <button type="button" aria-label="Poner logo" title="Poner logo" onClick={() => alLogo(src)}>aP</button>}
                {i > 0 && <button type="button" aria-label="Usar de portada" title="Usar de portada" onClick={() => onChange(mover(value, i, 0))}>★</button>}
                <button type="button" aria-label="Quitar foto" title="Quitar" onClick={() => onChange(value.filter((x) => x !== src))}>×</button>
              </span>
            </div>
          </div>
        ))}
        {Array.from({ length: subiendo }, (_, k) => (
          <div className="photo up" key={`up${k}`}>Subiendo…<span className="bar" /></div>
        ))}
        <button
          type="button"
          className={`drop${over ? " over" : ""}`}
          onClick={() => input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); subir(e.dataTransfer.files); }}
        >
          <Icon name="subir" />
          Agregar fotos
          <small style={{ opacity: 0.7 }}>o arrástralas aquí · se aligeran solas</small>
        </button>
      </div>
      <input ref={input} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={(e) => { if (e.target.files) subir(e.target.files); e.target.value = ""; }} />
      {error && <small style={{ color: "var(--bad)" }}>{error}</small>}
    </div>
  );
}

export function Errores({ errores }: { errores: string[] }) {
  if (!errores.length) return null;
  return <div className="errs" role="alert">{errores.map((e) => <span key={e}>{e}</span>)}</div>;
}
