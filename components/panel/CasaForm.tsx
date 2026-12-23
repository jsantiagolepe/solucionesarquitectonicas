"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { borrarCasa, guardarCasa } from "@/app/(portal)/admin/actions";
import { casaAForm, casaVacia, numero, slugify, validarCasa, type CasaForm as Form } from "@/lib/panel/forms";
import { money } from "@/lib/panel/metricas";
import type { LogosConfig } from "@/lib/panel/logos";
import { ESTADO_CASA, SALE_STATUSES, type Casa, type Colonia } from "@/lib/panel/tipos";
import { Campo, Chips, Errores, Radios, Toggle } from "./campos";
import FotosCasa from "./FotosCasa";

const SUGERIDAS = ["Doble altura", "Jardín", "Cochera techada", "Cocina integral", "Cuarto de servicio", "Roof garden", "Acepta Infonavit", "Acepta Fovissste", "Crédito bancario"];

/** Alta y edición de una casa en venta (como "Nuevo" del panel de Inmo Js). */
export default function CasaForm({ casa, codigo, orden, colonias, logos }: { casa: Casa | null; codigo: string; orden: number; colonias: Colonia[]; logos: LogosConfig }) {
  const router = useRouter();
  const [f, setF] = useState<Form>(casa ? casaAForm(casa) : casaVacia(codigo, orden));
  const [slugTocado, setSlugTocado] = useState(!!casa);
  const [errores, setErrores] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [pendiente, start] = useTransition();
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const precio = numero(f.price);

  function guardar() {
    const v = validarCasa(f);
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
            <div className="fr">
              <Campo label="Nombre"><input value={f.title} onChange={(e) => { set("title", e.target.value); if (!slugTocado) set("slug", slugify(e.target.value)); }} placeholder="Residencia Volados" /></Campo>
              <Campo label="Código"><input value={f.code} onChange={(e) => set("code", e.target.value.toUpperCase())} /></Campo>
            </div>
            <Campo label="Dirección en la página" hint={`www.solucionesenarquitectura.com/casas/${f.slug || "…"}`}>
              <div className="pre"><em>/casas/</em><input value={f.slug} onChange={(e) => { setSlugTocado(true); set("slug", e.target.value); }} /></div>
            </Campo>
            <Radios label="Estado" value={f.saleStatus} options={SALE_STATUSES.map((s) => [s, ESTADO_CASA[s].label] as [typeof s, string])} onChange={(v) => set("saleStatus", v)} />
            <div className="fr">
              <Campo label="Fraccionamiento o colonia">
                <input list="colonias" value={f.colony} onChange={(e) => set("colony", e.target.value)} placeholder="Elige o escribe" />
              </Campo>
              <Campo label="Texto de la zona" hint="Si no hay fecha de entrega, se muestra en la tarjeta."><input value={f.zone} onChange={(e) => set("zone", e.target.value)} placeholder="Fraccionamiento residencial" /></Campo>
            </div>
            <datalist id="colonias">{colonias.map((c) => <option key={`${c.city}|${c.colony}`} value={c.colony}>{c.city}</option>)}</datalist>
            <div className="fr">
              <Campo label="Niveles"><input inputMode="numeric" value={f.levels} onChange={(e) => set("levels", e.target.value)} /></Campo>
              {f.saleStatus === "preventa" && <Campo label="Entrega estimada"><input value={f.delivery} onChange={(e) => set("delivery", e.target.value)} placeholder="dic 2027" /></Campo>}
            </div>
          </section>

          <section className="fs">
            <header><h2>Precio</h2><span className="mono">MXN</span></header>
            <div className="fr">
              <Campo label="Precio" hint={precio ? money(precio) : undefined}><div className="pre"><em>$</em><input inputMode="numeric" value={f.price} onChange={(e) => set("price", e.target.value)} placeholder="4850000" /></div></Campo>
              {f.saleStatus === "preventa" && <Campo label="Precio anterior (tachado)"><div className="pre"><em>$</em><input inputMode="numeric" value={f.oldPrice} onChange={(e) => set("oldPrice", e.target.value)} /></div></Campo>}
            </div>
          </section>

          <section className="fs">
            <header><h2>Medidas y espacios</h2></header>
            <div className="fr">
              <Campo label="Construcción"><div className="suf"><input inputMode="decimal" value={f.m2build} onChange={(e) => set("m2build", e.target.value)} /><em>m²</em></div></Campo>
              <Campo label="Terreno"><div className="suf"><input inputMode="decimal" value={f.m2terrain} onChange={(e) => set("m2terrain", e.target.value)} /><em>m²</em></div></Campo>
              <Campo label="Medidas del terreno"><input value={f.lotSize} onChange={(e) => set("lotSize", e.target.value)} placeholder="12 × 25" /></Campo>
            </div>
            <div className="fr">
              <Campo label="Recámaras"><input inputMode="numeric" value={f.rooms} onChange={(e) => set("rooms", e.target.value)} /></Campo>
              <Campo label="Baños"><input inputMode="decimal" value={f.toilets} onChange={(e) => set("toilets", e.target.value)} placeholder="3.5" /></Campo>
              <Campo label="Estacionamiento"><div className="suf"><input inputMode="numeric" value={f.parking} onChange={(e) => set("parking", e.target.value)} /><em>autos</em></div></Campo>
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
            <Campo label="Orden en el listado" hint="Menor primero."><input inputMode="numeric" value={f.order} onChange={(e) => set("order", e.target.value)} /></Campo>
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
