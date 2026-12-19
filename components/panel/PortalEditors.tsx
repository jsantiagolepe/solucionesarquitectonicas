"use client";

import { useState } from "react";
import { money } from "@/lib/panel/metricas";
import {
  PLANTILLA_PARTIDAS, plantillaEtapas, sumaPagado,
  type DocumentoForm, type EtapaForm, type PagoForm, type PartidaForm,
} from "@/lib/panel/portal-forms";
import { DOC_TONOS, ETAPA_ESTADOS, PAGO_ESTADOS, type EtapaEstado } from "@/lib/panel/tipos";

/* Editores de las piezas que ve el cliente en su portal (/cliente). */

const mover = <T,>(xs: T[], de: number, a: number) => {
  if (a < 0 || a >= xs.length) return xs;
  const c = [...xs];
  const [x] = c.splice(de, 1);
  c.splice(a, 0, x);
  return c;
};
const cambiar = <T,>(xs: T[], i: number, parche: Partial<T>) => xs.map((x, k) => (k === i ? { ...x, ...parche } : x));
const quitar = <T,>(xs: T[], i: number) => xs.filter((_, k) => k !== i);

function Cabeza({ titulo, nota, children }: { titulo: string; nota: string; children?: React.ReactNode }) {
  return (
    <header className="pe-head">
      <div><h2>{titulo}</h2><p>{nota}</p></div>
      <div className="pe-acts">{children}</div>
    </header>
  );
}

const ESTADO_PILL: Record<EtapaEstado, string> = { done: "ok", now: "warn", todo: "off" };

/** Línea de tiempo: etapas con fechas, estado, descripción y actividades. */
export function EtapasEditor({ value, onChange, etapaActual }: { value: EtapaForm[]; onChange: (v: EtapaForm[]) => void; etapaActual: number }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const plantilla = () => {
    if (value.length && !confirm("¿Reemplazar las etapas actuales por la plantilla?")) return;
    const v = plantillaEtapas(etapaActual);
    onChange(v);
    setAbierta(v.findIndex((e) => e.status === "now"));
  };
  const marcar = (i: number, status: EtapaEstado) => {
    // Solo una "en curso": al elegirla, las anteriores quedan terminadas y las siguientes por venir.
    if (status === "now") onChange(value.map((e, k) => ({ ...e, status: k < i ? "done" : k === i ? "now" : e.status === "now" ? "todo" : e.status })));
    else onChange(cambiar(value, i, { status }));
  };
  return (
    <section className="fs pe">
      <Cabeza titulo="Etapas (línea de tiempo)" nota="El cliente ve cada etapa, sus fechas y qué actividades ya están listas.">
        <button type="button" className="chip-btn" onClick={plantilla}>Usar plantilla</button>
        <button type="button" className="chip-btn" onClick={() => { onChange([...value, { name: "", dates: "", status: "todo", description: "", photo: "", tasks: [] }]); setAbierta(value.length); }}>+ Etapa</button>
      </Cabeza>
      {value.length === 0 && <p className="note">Sin etapas: el portal muestra solo la etapa general de la obra. Usa la plantilla para empezar.</p>}
      <ol className="pe-etapas">
        {value.map((e, i) => {
          const hechas = e.tasks.filter((x) => x.done).length;
          return (
            <li key={i} className={abierta === i ? "on" : ""}>
              <button type="button" className="pe-sum" onClick={() => setAbierta(abierta === i ? null : i)}>
                <span className="n mono">{String(i + 1).padStart(2, "0")}</span>
                <b>{e.name || "Etapa sin nombre"}</b>
                <small>{e.dates}</small>
                <span className={`pill ${ESTADO_PILL[e.status]}`}>{ETAPA_ESTADOS.find((s) => s[0] === e.status)?.[1]}</span>
                <small className="mono">{e.tasks.length ? `${hechas}/${e.tasks.length}` : ""}</small>
                <span className="car">{abierta === i ? "−" : "+"}</span>
              </button>
              {abierta === i && (
                <div className="pe-body">
                  <div className="fr">
                    <label className="ff"><span>Nombre</span><input value={e.name} onChange={(ev) => onChange(cambiar(value, i, { name: ev.target.value }))} placeholder="Acabados" /></label>
                    <label className="ff"><span>Fechas</span><input value={e.dates} onChange={(ev) => onChange(cambiar(value, i, { dates: ev.target.value }))} placeholder="Dic 2026 – Mar 2027" /></label>
                  </div>
                  <div className="ff"><span>Estado</span>
                    <div className="chips">{ETAPA_ESTADOS.map(([k, l]) => <button type="button" key={k} className={`chip-btn${e.status === k ? " sel" : ""}`} onClick={() => marcar(i, k)}>{l}</button>)}</div>
                  </div>
                  <label className="ff"><span>Qué incluye</span><textarea rows={2} value={e.description} onChange={(ev) => onChange(cambiar(value, i, { description: ev.target.value }))} /></label>
                  <div className="ff"><span>Actividades · {hechas} de {e.tasks.length} listas</span>
                    <ul className="pe-tasks">
                      {e.tasks.map((x, k) => (
                        <li key={k}>
                          <input type="checkbox" checked={x.done} onChange={(ev) => onChange(cambiar(value, i, { tasks: cambiar(e.tasks, k, { done: ev.target.checked }) }))} aria-label="Lista" />
                          <input value={x.name} onChange={(ev) => onChange(cambiar(value, i, { tasks: cambiar(e.tasks, k, { name: ev.target.value }) }))} placeholder="Pisos de mármol" />
                          <button type="button" className="x" onClick={() => onChange(cambiar(value, i, { tasks: quitar(e.tasks, k) }))} aria-label="Quitar actividad">×</button>
                        </li>
                      ))}
                    </ul>
                    <button type="button" className="chip-btn" onClick={() => onChange(cambiar(value, i, { tasks: [...e.tasks, { name: "", done: false }] }))}>+ Actividad</button>
                  </div>
                  <label className="ff"><span>Foto de la etapa (opcional)</span><input value={e.photo} onChange={(ev) => onChange(cambiar(value, i, { photo: ev.target.value }))} placeholder="https://… · si la dejas vacía usa una foto de la obra" /></label>
                  <div className="chips">
                    <button type="button" className="chip-btn" onClick={() => { onChange(mover(value, i, i - 1)); setAbierta(i - 1); }} disabled={i === 0}>↑ Subir</button>
                    <button type="button" className="chip-btn" onClick={() => { onChange(mover(value, i, i + 1)); setAbierta(i + 1); }} disabled={i === value.length - 1}>↓ Bajar</button>
                    <button type="button" className="chip-btn bad" onClick={() => { onChange(quitar(value, i)); setAbierta(null); }}>Quitar etapa</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** "Así va tu casa": porcentaje por partida. */
export function PartidasEditor({ value, onChange }: { value: PartidaForm[]; onChange: (v: PartidaForm[]) => void }) {
  return (
    <section className="fs pe">
      <Cabeza titulo="Avance por partida" nota="Las barras de “Así va tu casa”. Actualízalas cada semana.">
        {value.length === 0 && <button type="button" className="chip-btn" onClick={() => onChange(PLANTILLA_PARTIDAS.map((name) => ({ name, progress: "0" })))}>Usar plantilla</button>}
        <button type="button" className="chip-btn" onClick={() => onChange([...value, { name: "", progress: "0" }])}>+ Partida</button>
      </Cabeza>
      <ul className="pe-rows">
        {value.map((p, i) => (
          <li key={i} className="pe-part">
            <input value={p.name} onChange={(e) => onChange(cambiar(value, i, { name: e.target.value }))} placeholder="Instalación eléctrica" aria-label="Partida" />
            <input type="range" min={0} max={100} step={5} value={Number(p.progress) || 0} onChange={(e) => onChange(cambiar(value, i, { progress: e.target.value }))} aria-label="Avance" />
            <span className="mono">{Number(p.progress) || 0}%</span>
            <button type="button" className="x" onClick={() => onChange(quitar(value, i))} aria-label="Quitar partida">×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Pagos uno por uno. Lo abonado del cliente se calcula de los pagados. */
export function PagosEditor({ value, onChange, total }: { value: PagoForm[]; onChange: (v: PagoForm[]) => void; total: number }) {
  const limpios = value.map((p) => ({ amount: Number(p.amount.replace(/[^\d.]/g, "")) || 0, status: p.status }));
  const pagado = sumaPagado(limpios);
  const programado = limpios.reduce((s, p) => s + p.amount, 0);
  return (
    <section className="fs pe">
      <Cabeza titulo="Pagos" nota={value.length ? `Pagado ${money(pagado)} · programado ${money(programado)}${total && programado !== total ? ` · el contrato es ${money(total)}` : ""}` : "Opcional. Si capturas pagos, lo abonado se calcula solo."}>
        <button type="button" className="chip-btn" onClick={() => onChange([...value, { concept: value.length ? `Estimación ${value.length}` : "Anticipo · firma de contrato", date: "", amount: "", status: value.length ? "programado" : "pagado" }])}>+ Pago</button>
      </Cabeza>
      <ul className="pe-rows">
        {value.map((p, i) => (
          <li key={i} className="pe-pago">
            <input value={p.concept} onChange={(e) => onChange(cambiar(value, i, { concept: e.target.value }))} placeholder="Estimación 1 · Cimentación" aria-label="Concepto" />
            <input type="date" value={p.date} onChange={(e) => onChange(cambiar(value, i, { date: e.target.value }))} aria-label="Fecha" />
            <input inputMode="numeric" value={p.amount} onChange={(e) => onChange(cambiar(value, i, { amount: e.target.value }))} placeholder="415,000" aria-label="Monto" />
            <select value={p.status} onChange={(e) => onChange(cambiar(value, i, { status: e.target.value as PagoForm["status"] }))} aria-label="Estado">
              {PAGO_ESTADOS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <button type="button" className="x" onClick={() => onChange(quitar(value, i))} aria-label="Quitar pago">×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Expediente: contrato, licencia, planos… con enlace (Drive, Dropbox). */
export function DocumentosEditor({ value, onChange }: { value: DocumentoForm[]; onChange: (v: DocumentoForm[]) => void }) {
  return (
    <section className="fs pe">
      <Cabeza titulo="Documentos" nota="Lo que el cliente puede consultar. El enlace es opcional (Google Drive, Dropbox…).">
        <button type="button" className="chip-btn" onClick={() => onChange([...value, { name: "", detail: "", status: "", tone: "ink", url: "" }])}>+ Documento</button>
      </Cabeza>
      <ul className="pe-rows">
        {value.map((d, i) => (
          <li key={i} className="pe-doc">
            <input value={d.name} onChange={(e) => onChange(cambiar(value, i, { name: e.target.value }))} placeholder="Contrato de obra" aria-label="Documento" />
            <input value={d.detail} onChange={(e) => onChange(cambiar(value, i, { detail: e.target.value }))} placeholder="Firmado · 05 feb 2026" aria-label="Detalle" />
            <input value={d.status} onChange={(e) => onChange(cambiar(value, i, { status: e.target.value }))} placeholder="Firmado" aria-label="Estado" />
            <select value={d.tone} onChange={(e) => onChange(cambiar(value, i, { tone: e.target.value as DocumentoForm["tone"] }))} aria-label="Color">
              {DOC_TONOS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <input className="url" value={d.url} onChange={(e) => onChange(cambiar(value, i, { url: e.target.value }))} placeholder="https://drive.google.com/…" aria-label="Enlace" />
            <button type="button" className="x" onClick={() => onChange(quitar(value, i))} aria-label="Quitar documento">×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
