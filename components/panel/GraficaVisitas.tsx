"use client";

import { useState } from "react";
import { etiqueta, numero, topeDe, type Punto, type Unidad } from "@/lib/panel/estadisticas";

const TITULO: Record<Unidad, string> = { hora: "Personas por hora", dia: "Personas por día", mes: "Personas por mes" };

/** Barras de personas en el tiempo. El detalle sale al pasar el mouse, al tocar o
    con las flechas del teclado; la tabla de abajo trae los mismos números. */
export default function GraficaVisitas({ unidad, puntos }: { unidad: Unidad; puntos: Punto[] }) {
  const [i, setI] = useState<number | null>(null);
  const n = puntos.length;
  const tope = topeDe(Math.max(...puntos.map((p) => p.personas)));
  const cada = Math.ceil(n / 7); // cuántas etiquetas caben abajo
  const punto = i === null ? null : puntos[i];

  const apuntar = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setI(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n))));
  };
  const tecla = (e: React.KeyboardEvent) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    setI((v) => Math.min(n - 1, Math.max(0, (v ?? (paso > 0 ? -1 : n)) + paso)));
  };

  return (
    <div className="card es-g">
      <div className="ch"><h3>{TITULO[unidad]}</h3></div>
      <div className="es-plot">
        <div className="es-eje" aria-hidden="true"><span>{numero(tope)}</span><span>{numero(tope / 2)}</span><span>0</span></div>
        <div
          className="es-area" role="group" tabIndex={0} aria-label={`${TITULO[unidad]}. Usa las flechas para ver cada una.`}
          onPointerMove={apuntar} onPointerDown={apuntar} onPointerLeave={(e) => { if (e.pointerType === "mouse") setI(null); }}
          onKeyDown={tecla} onBlur={() => setI(null)}
        >
          {puntos.map((p, k) => (
            <span key={p.clave} className={`es-b${k === i ? " on" : ""}`}>
              <i style={{ height: `${(p.personas / tope) * 100}%` }} />
              {(n - 1 - k) % cada === 0 && <small>{etiqueta(p.clave, unidad)}</small>}
            </span>
          ))}
          {punto && (
            <div className="es-tip" role="status" style={{ left: `clamp(5.5rem, ${((i! + 0.5) / n) * 100}%, calc(100% - 5.5rem))` }}>
              <b>{numero(punto.personas)} {punto.personas === 1 ? "persona" : "personas"}</b>
              <span>{numero(punto.vistas)} {punto.vistas === 1 ? "página vista" : "páginas vistas"}</span>
              <span>{etiqueta(punto.clave, unidad, true)}</span>
            </div>
          )}
        </div>
      </div>
      <details className="es-t">
        <summary>Ver en tabla</summary>
        <div className="scroll">
          <table className="t">
            <thead><tr><th>{unidad === "hora" ? "Hora" : unidad === "dia" ? "Día" : "Mes"}</th><th className="r">Personas</th><th className="r">Páginas vistas</th></tr></thead>
            <tbody>
              {[...puntos].reverse().filter((p) => p.vistas > 0 || p.personas > 0).map((p) => (
                <tr key={p.clave}><td>{etiqueta(p.clave, unidad, true)}</td><td className="r">{numero(p.personas)}</td><td className="r">{numero(p.vistas)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
