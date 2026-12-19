"use client";

import Link from "next/link";
import { useState } from "react";
import { borrarCasa, cambiarEstadoCasa, publicarCasa } from "@/app/(portal)/admin/actions";
import { corto, enVenta, money, suma } from "@/lib/panel/metricas";
import { ESTADO_CASA, SALE_STATUSES, type Casa, type SaleStatus } from "@/lib/panel/tipos";
import { Foto, Kpi, Vacio } from "./ui";
import { useAccion } from "./useAccion";

const FILTROS: ["all" | SaleStatus, string][] = [["all", "Todas"], ["disponible", "Disponibles"], ["preventa", "Preventa"], ["apartada", "Apartadas"], ["vendida", "Vendidas"]];

/** Inventario de casas en venta (lo del panel de Inmo Js, con el estilo de aP). */
export default function CasasBoard({ casas }: { casas: Casa[] }) {
  const [filtro, setFiltro] = useState<"all" | SaleStatus>("all");
  const [q, setQ] = useState("");
  const { pendiente, msg, correr } = useAccion();
  const venta = enVenta(casas);
  const lista = casas.filter(
    (c) => (filtro === "all" || c.saleStatus === filtro) && `${c.title} ${c.code} ${c.zone ?? ""} ${c.colony ?? ""}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Casas en venta</span>
          <h1>Inventario <span className="serif">en venta.</span></h1>
          <p>Casas propias: disponibles, en preventa, apartadas y vendidas. Lo que cambies aquí se ve en la página.</p>
        </div>
        <div className="acts">
          <div className="seg">
            {FILTROS.map(([k, l]) => <button key={k} className={filtro === k ? "on" : ""} onClick={() => setFiltro(k)}>{l}</button>)}
          </div>
          <Link href="/admin/casas/nueva" className="btn sm">Nueva casa <i>+</i></Link>
        </div>
      </div>
      <div className="grid inv-k">
        <Kpi dark label="Inventario a la venta" value={`${venta.length} casas`} sub={`${corto(suma(venta, (c) => c.price))} en valor`} />
        <Kpi label="Preventa" value={casas.filter((c) => c.saleStatus === "preventa").length} sub="Con entrega futura" />
        <Kpi label="Apartadas" value={casas.filter((c) => c.saleStatus === "apartada").length} sub="Por cerrar" />
        <Kpi label="Ocultas en la página" value={casas.filter((c) => c.status === false).length} sub="No se publican" />
      </div>
      <div className="search" style={{ maxWidth: 420, marginBottom: "1rem" }}>
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, código o zona" aria-label="Buscar casas" />
      </div>
      {msg && <div className={msg.ok ? "okmsg" : "errs"} style={{ marginBottom: "1rem" }}>{msg.text}</div>}
      {casas.length === 0 ? (
        <Vacio title="Todavía no hay casas" text="Da de alta la primera casa en venta con sus datos y fotos; aparecerá en la página.">
          <Link href="/admin/casas/nueva" className="btn sm">Nueva casa <i>+</i></Link>
        </Vacio>
      ) : (
        <div className="grid inv">
          {lista.map((c) => {
            const e = ESTADO_CASA[c.saleStatus] ?? ESTADO_CASA.disponible;
            return (
              <article className={`card iv${c.status === false ? " hidden" : ""}`} key={c._id}>
                <div className="ph">
                  <Foto src={c.photos?.[0]} w={720} alt={c.title} />
                  <span className={`pill ${e.pill}`}>{e.label}</span>
                  <span className="code mono">{c.code}</span>
                  {c.status === false && <span className="vis mono">Oculta</span>}
                </div>
                <div className="bd">
                  <div>
                    <h3>{c.title}</h3>
                    <span className="loc">{c.delivery ? `Entrega ${c.delivery}` : c.zone || c.colony || "Colima"} · {c.levels ?? 1} {c.levels === 1 ? "nivel" : "niveles"}</span>
                  </div>
                  <div className="pr">
                    <b>{money(c.price)}</b>
                    {c.oldPrice ? <s style={{ color: "var(--mute)", fontSize: ".9rem" }}>{money(c.oldPrice)}</s> : <span className="mono" style={{ color: "var(--mute)", fontSize: ".62rem" }}>MXN</span>}
                  </div>
                  <div className="st4">
                    <div><b>{c.m2build || "—"}</b><small>m²</small></div>
                    <div><b>{c.rooms ?? "—"}</b><small>Recámaras</small></div>
                    <div><b>{c.toilets ?? "—"}</b><small>Baños</small></div>
                    <div><b>{c.photos?.length ?? 0}</b><small>Fotos</small></div>
                  </div>
                  <div className="act">
                    <select className="st" value={c.saleStatus} disabled={pendiente} aria-label={`Estado de ${c.title}`} onChange={(ev) => correr(() => cambiarEstadoCasa(c._id, ev.target.value as SaleStatus))}>
                      {SALE_STATUSES.map((s) => <option key={s} value={s}>{ESTADO_CASA[s].label}</option>)}
                    </select>
                    <Link href={`/admin/casas/${c._id}`} className="chip-btn">Editar</Link>
                    <button className="chip-btn" disabled={pendiente} onClick={() => correr(() => publicarCasa(c._id, c.status === false))}>{c.status === false ? "Publicar" : "Ocultar"}</button>
                    {c.status !== false && <a className="chip-btn" href={`/casas/${c.slug}`} target="_blank" rel="noopener">Ver ficha ↗</a>}
                    <button className="chip-btn bad" disabled={pendiente} onClick={() => confirm(`¿Eliminar "${c.title}" (${c.code})? Se quita de la página y sus fotos se borran si nadie más las usa.`) && correr(() => borrarCasa(c._id))}>Eliminar</button>
                  </div>
                </div>
              </article>
            );
          })}
          {lista.length === 0 && <p style={{ color: "var(--mute)" }}>Sin resultados.</p>}
        </div>
      )}
    </>
  );
}
