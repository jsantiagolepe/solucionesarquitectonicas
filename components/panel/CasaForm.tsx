"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { borrarCasa, guardarCasa } from "@/app/(portal)/admin/actions";
import { identidadCasa, partirLote, unirLote } from "@/lib/panel/alta-casa";
import { casaAForm, casaVacia, validarCasa, type CasaForm as Form } from "@/lib/panel/forms";
import type { LogosConfig } from "@/lib/panel/logos";
import { ESTADO_CASA, SALE_STATUSES, type Casa, type Colonia } from "@/lib/panel/tipos";
import { Campo, Chips, Errores, Numero, Radios, Toggle } from "./campos";
import FotosCasa from "./FotosCasa";

const SUGERIDAS = ["Doble altura", "Jardín", "Cochera techada", "Cocina integral", "Cuarto de servicio", "Roof garden", "Acepta Infonavit", "Acepta Fovissste", "Crédito bancario"];

/** Alta y edición de una casa en venta (como "Nuevo" del panel de Inmo Js). */
export default function CasaForm({ casa, existentes, orden, colonias, logos }: { casa: Casa | null; existentes: { code: string; slug: string }[]; orden: number; colonias: Colonia[]; logos: LogosConfig }) {
  const router = useRouter();
  const [f, setF] = useState<Form>(casa ? casaAForm(casa) : casaVacia(orden));
  const [errores, setErrores] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [pendiente, start] = useTransition();
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const [frente, fondo] = partirLote(f.lotSize);
  // La casa nueva toma nombre, código y dirección de su fraccionamiento; una ya
  // publicada conserva los suyos (cambiar la dirección rompería sus enlaces).
  const auto = casa ? null : identidadCasa(f.colony, existentes);
  const clave = f.colony ? `${f.city}|${f.colony}` : "";
  const opciones = colonias.map((c) => ({ city: c.city, colony: c.colony })).sort((a, b) => a.colony.localeCompare(b.colony, "es"));
  if (clave && !opciones.some((c) => `${c.city}|${c.colony}` === clave)) opciones.unshift({ city: f.city, colony: f.colony });

  function guardar() {
    if (!casa && !auto) {
      setErrores(["Elige el fraccionamiento."]);
      return scrollTo({ top: 0, behavior: "smooth" });
    }
    const v = validarCasa({ ...f, ...auto });
    setErrores(v.errores);
    setMsg(null);
    if (!v.datos) return scrollTo({ top: 0, behavior: "smooth" });
    start(async () => {
      const r = await guardarCasa(casa?._id ?? null, f);
      if (!r.ok) { setErrores([r.message]); scrollTo({ top: 0, behavior: "smooth" }); return; }
      setMsg(r.message);
      router.push("/admin/casas");
      router.refresh();
    });
  }

  function eliminar() {
    if (!casa || !confirm(`¿Eliminar "${casa.title}"? Se quita de la página y sus fotos se borran si nadie más las usa.`)) return;
    start(async () => {
      const r = await borrarCasa(casa._id);
      if (!r.ok) return setErrores([r.message]);
      router.push("/admin/casas");
      router.refresh();
    });
  }

  return (
    <div className="form">
      <Errores errores={errores} />
      {msg && <div className="okmsg">{msg}</div>}
      <div className="form-grid">
        <div className="form">
          <section className="fs">
            <header><h2>Datos de la casa</h2><span className="mono">Aparecen en la ficha</span></header>
            <div className="fr-col">
              <Campo label="Fraccionamiento">
                <select value={clave} onChange={(e) => { const c = opciones.find((x) => `${x.city}|${x.colony}` === e.target.value); setF((x) => ({ ...x, city: c?.city ?? x.city, colony: c?.colony ?? "" })); }}>
                  <option value="">{casa ? "Sin fraccionamiento" : "Elige uno…"}</option>
                  {opciones.map((c) => <option key={`${c.city}|${c.colony}`} value={`${c.city}|${c.colony}`}>{c.colony} · {c.city}</option>)}
                </select>
              </Campo>
              <Campo label="Niveles">
                <select value={f.levels} onChange={(e) => set("levels", e.target.value)}>
                  {[...new Set(["1", "2", "3", "4", f.levels])].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </Campo>
            </div>
            <small className="note">¿No está en la lista? <Link href="/admin/fraccionamientos" style={{ textDecoration: "underline" }}>Agrégalo en Fraccionamientos</Link>.</small>
            {casa && <Campo label="Nombre"><input value={f.title} onChange={(e) => set("title", e.target.value)} /></Campo>}
            <dl className="auto-c" aria-live="polite">
              {!casa && <div><dt>Nombre</dt><dd>{auto?.title ?? "—"}</dd></div>}
              <div><dt>Código</dt><dd>{casa ? f.code : auto?.code ?? "—"}</dd></div>
              <div><dt>Dirección en la página</dt><dd>/casas/{casa ? f.slug : auto?.slug ?? "…"}</dd></div>
            </dl>
            {!casa && <small className="note">{auto ? "Se ponen solos según el fraccionamiento." : "Elige el fraccionamiento y se ponen solos."}</small>}
            <Radios label="Estado" value={f.saleStatus} options={SALE_STATUSES.map((s) => [s, ESTADO_CASA[s].label] as [typeof s, string])} onChange={(v) => set("saleStatus", v)} />
            {f.saleStatus === "preventa" && <Campo label="Entrega estimada"><input value={f.delivery} onChange={(e) => set("delivery", e.target.value)} placeholder="dic 2027" /></Campo>}
          </section>

          <section className="fs">
            <header><h2>Precio</h2><span className="mono">MXN</span></header>
            <div className="fr">
              <Campo label="Precio"><div className="pre"><em>$</em><Numero modo="pesos" value={f.price} onChange={(v) => set("price", v)} placeholder="4,850,000" /></div></Campo>
              {f.saleStatus === "preventa" && <Campo label="Precio anterior (tachado)"><div className="pre"><em>$</em><Numero modo="pesos" value={f.oldPrice} onChange={(v) => set("oldPrice", v)} /></div></Campo>}
            </div>
          </section>

          <section className="fs">
            <header><h2>Medidas y espacios</h2></header>
            <div className="fr">
              <Campo label="Construcción"><div className="suf"><Numero value={f.m2build} onChange={(v) => set("m2build", v)} /><em>m²</em></div></Campo>
              <Campo label="Terreno"><div className="suf"><Numero value={f.m2terrain} onChange={(v) => set("m2terrain", v)} /><em>m²</em></div></Campo>
              <Campo label="Frente × fondo"><div className="suf lote"><Numero aria-label="Frente en metros" value={frente} onChange={(v) => set("lotSize", unirLote(v, fondo))} placeholder="12" /><em>×</em><Numero aria-label="Fondo en metros" value={fondo} onChange={(v) => set("lotSize", unirLote(frente, v))} placeholder="25" /><em>m</em></div></Campo>
            </div>
            <div className="fr">
              <Campo label="Recámaras"><Numero modo="entero" value={f.rooms} onChange={(v) => set("rooms", v)} /></Campo>
              <Campo label="Baños"><Numero value={f.toilets} onChange={(v) => set("toilets", v)} placeholder="3.5" /></Campo>
              <Campo label="Estacionamiento"><div className="suf"><Numero modo="entero" value={f.parking} onChange={(v) => set("parking", v)} /><em>autos</em></div></Campo>
            </div>
          </section>

          <section className="fs">
            <header><h2>Descripción</h2></header>
            <Campo label="Resumen"><textarea value={f.resume} onChange={(e) => set("resume", e.target.value)} placeholder="Cómo es la casa, qué la hace especial, para quién es…" /></Campo>
            <Chips label="Características" value={f.details} onChange={(v) => set("details", v)} placeholder="Ej. Doble altura" />
            <div className="chips" style={{ marginTop: "-.4rem" }}>
              {SUGERIDAS.filter((s) => !f.details.includes(s)).map((s) => (
                <button type="button" key={s} className="chip-btn" onClick={() => set("details", [...f.details, s])}>+ {s}</button>
              ))}
            </div>
          </section>
        </div>

        <div className="form">
          <section className="fs">
            <header><h2>Fotos</h2><span className="mono">Se suben a Cloudinary</span></header>
            <FotosCasa value={f.photos} onChange={(v) => set("photos", v)} logos={logos} />
          </section>
          <section className="fs">
            <header><h2>Publicación</h2></header>
            <Toggle checked={f.status} onChange={(v) => set("status", v)} label="Publicada en la página" />
            <Toggle checked={f.top} onChange={(v) => set("top", v)} label="Destacada (tarjeta grande)" />
            <Campo label="Orden en el listado" hint="Menor primero."><Numero modo="entero" value={f.order} onChange={(v) => set("order", v)} /></Campo>
          </section>
          <section className="fs">
            <header><h2>Pendiente (del panel de Inmo Js)</h2></header>
            <p className="note">Constructora, apartado, ubicación de la casa en el mapa y exportar la ficha. Ver <b>PENDIENTES.md</b>.</p>
          </section>
        </div>
      </div>
      <div className="form-bar">
        {casa && <button className="btn sm danger" onClick={eliminar} disabled={pendiente}>Eliminar</button>}
        <span className="sp" />
        <Link href="/admin/casas" className="btn sm line">Cancelar</Link>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : casa ? "Guardar cambios" : "Publicar casa"} <i>→</i></button>
      </div>
    </div>
  );
}
