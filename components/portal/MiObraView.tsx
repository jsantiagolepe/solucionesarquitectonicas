"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { fechaFoto, fechaHora, firmaBitacora, fotosDe, fotosPorPartida, partidaDe, relativo, semanaDeObra } from "@/lib/obra/bitacora";
import { LOGO_D } from "@/components/Logo";
import { waLink } from "@/data/site";
import type { MiObra } from "@/lib/portal/session";
import {
  diasRestantes, etapasDe, fechaCorta, iniciales, mesAnio, money, partirTitulo, resumenPagos, semanas,
} from "@/lib/portal/vista";

function Brand() {
  return (
    <a href="/" className="brand" aria-label="Soluciones en arquitectura e inmobiliaria">
      <svg viewBox="260 430 750 490" aria-hidden="true"><path className="logo-path" d={LOGO_D} /></svg>
      <span className="bar" />
      <span className="txt"><b>Soluciones</b>en arquitectura<span className="inm">e inmobiliaria</span></span>
    </a>
  );
}

const PILL_PAGO = { pagado: ["ok", "Pagado"], proximo: ["warn", "Próximo"], programado: ["ink", "Programado"] } as const;

/** Portal del cliente con sus datos reales (mismo diseño que /cliente/demo). */
export default function MiObraView({ datos }: { datos: MiObra }) {
  const { cliente: c, obra: o } = datos;
  const etapas = o ? etapasDe(o) : [];
  const ahora = Math.max(0, etapas.findIndex((e) => e.status === "now"));
  const [sel, setSel] = useState(ahora);
  const [foto, setFoto] = useState(0);
  const [lb, setLb] = useState<string | null>(null);
  const [pct, setPct] = useState(0);
  const [anillo, setAnillo] = useState(false);
  const [solid, setSolid] = useState(false);
  const [seccion, setSeccion] = useState("resumen");
  const raiz = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [aviso, setAviso] = useState<string | null>(null);

  // Galería: primero lo que suben los oficiales (lo más nuevo), luego las fotos de la obra.
  const avances = o?.avances ?? [];
  const deBitacora = fotosDe(avances);
  // Cada foto de la bitácora va con su partida (Albañilería, Carpintería… o General).
  const [verPartida, setVerPartida] = useState("");
  const porPartida = fotosPorPartida(avances);
  const todas = [
    ...deBitacora.map(({ foto, avance }) => ({ url: foto.url, partida: partidaDe(avance), cap: o ? `${partidaDe(avance)} · ${semanaDeObra(fechaFoto(foto), o.startDate) ? `Sem ${semanaDeObra(fechaFoto(foto), o.startDate)} · ` : ""}${fechaHora(fechaFoto(foto))}` : "" })),
    ...(o?.photos ?? []).map((url) => ({ url, partida: "", cap: o?.title ?? "" })),
  ];
  const galeria = verPartida ? todas.filter((f) => f.partida === verPartida) : todas;
  const elegirPartida = (p: string) => { setVerPartida(p); setFoto(0); };
  const fotos = o?.photos ?? [];
  const pagos = resumenPagos(c.contractAmount, c.paid, c.payments);
  const sem = o ? semanas(o.startDate, o.endDate) : null;
  const dias = o ? diasRestantes(o.endDate) : null;
  const entrega = o ? mesAnio(o.endDate) || o.delivery : "";
  const hechas = etapas.filter((e) => e.status === "done").length;
  const progreso = o?.progress ?? 0;
  const [t1, t2] = partirTitulo(o?.title ?? "Tu obra");

  const nav = [
    ["resumen", "Resumen"],
    ...(o ? [["etapas", "Etapas"], ["avance", "Avance"], ["bitacora", "Bitácora"]] : []),
    ["pagos", "Pagos"],
    ...(c.documents.length ? [["documentos", "Documentos"]] : []),
  ];

  // En tiempo real: mientras la página está abierta se vuelve a pedir la obra
  // cada 30 s (y al regresar a la pestaña) y se avisa si hay fotos nuevas.
  const firma = firmaBitacora(avances);
  const firmaPrevia = useRef(firma);
  useEffect(() => {
    if (firma > firmaPrevia.current) {
      setAviso("Se subieron fotos nuevas de tu obra");
      const t = setTimeout(() => setAviso(null), 4000);
      firmaPrevia.current = firma;
      return () => clearTimeout(t);
    }
    firmaPrevia.current = firma;
  }, [firma]);
  useEffect(() => {
    const refrescar = () => { if (document.visibilityState === "visible") router.refresh(); };
    const t = setInterval(refrescar, 30_000);
    document.addEventListener("visibilitychange", refrescar);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", refrescar); };
  }, [router]);

  useEffect(() => {
    // Anillo y conteo del avance.
    const t = setTimeout(() => {
      setAnillo(true);
      const t0 = performance.now();
      const paso = (now: number) => {
        const k = Math.min(1, (now - t0) / 2400);
        setPct(Math.round(progreso * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    }, 300);
    // Aparición al hacer scroll y barras.
    const root = raiz.current;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      if (el.id === "bars") el.querySelectorAll<HTMLElement>("i").forEach((b, i) => setTimeout(() => { b.style.transform = `scaleX(${b.dataset.v})`; }, i * 80));
      else el.classList.add("in");
      io.unobserve(el);
    }), { threshold: 0.15 });
    root?.querySelectorAll(".rv, #bars").forEach((el) => io.observe(el));
    const onScroll = () => {
      setSolid(scrollY > innerHeight * 0.85);
      let cur = "resumen";
      root?.querySelectorAll<HTMLElement>("section[id]").forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s.id; });
      setSeccion(cur);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(t); io.disconnect(); removeEventListener("scroll", onScroll); };
  }, [progreso]);

  const e = etapas[sel];
  const eHechas = e ? e.tasks.filter((x) => x.done).length : 0;
  const eFoto = e ? e.photo || fotos[sel % Math.max(1, fotos.length)] : undefined;
  const avisoPago = waLink(`Hola, soy ${c.name} (contrato ${c.contract}). ${pagos.proximo ? `Quiero avisar/consultar mi pago de ${pagos.proximo.concept} por ${money(pagos.proximo.amount)}.` : "Tengo una duda sobre mis pagos."}`);

  return (
    <div ref={raiz}>
      <header className={`top${solid ? " solid" : ""}`}>
        <div className="wrap">
          <Brand />
          <nav className="mono">{nav.map(([id, l]) => <a key={id} href={`#${id}`} className={seccion === id ? "on" : ""}>{l}</a>)}</nav>
          <div className="me">
            <span className="who">{c.name}<small>{c.contract}</small></span>
            <span className="avatar">{iniciales(c.name)}</span>
            <form action="/api/cliente/logout" method="post"><button type="submit" className="mono salir">Salir</button></form>
          </div>
        </div>
      </header>

      <section className="hero" id="resumen">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {fotos[0] ? <img src={fotos[0]} alt={o?.title ?? ""} /> : <div className="hero-ph" />}
        <div className="wrap">
          <p className="mono hello">Hola, {c.name} · Tu obra hoy</p>
          <h1>{t1} <span className="serif">{t2}</span></h1>
          <div className="hero-grid">
            <div className="ring">
              <svg viewBox="0 0 100 100"><circle className="bg" cx="50" cy="50" r="46" /><circle className="fg" cx="50" cy="50" r="46" pathLength={1} style={{ strokeDashoffset: anillo ? 1 - progreso / 100 : 1 }} /></svg>
              <div className="val"><div><b>{pct}%</b><span className="mono" style={{ opacity: 0.6 }}>Avance total</span></div></div>
            </div>
            <div className="facts">
              <div><small className="mono">Etapa actual</small><b>{etapas[ahora]?.name ?? o?.stage ?? "Por iniciar"}</b><span>{etapas[ahora]?.tasks.length ? `${etapas[ahora].tasks.filter((x) => x.done).length} de ${etapas[ahora].tasks.length} actividades` : etapas[ahora]?.dates || o?.stage || ""}</span></div>
              {sem ? (
                <div><small className="mono">Semana de obra</small><b>{sem.actual}{sem.total ? <> <span className="serif" style={{ display: "inline", opacity: 1, fontSize: "inherit" }}>de</span> {sem.total}</> : null}</b><span>{c.status === "Atrasado" ? "Con ajustes al programa" : c.status === "Entregado" ? "Obra entregada" : "Al día con el programa"}</span></div>
              ) : (
                <div><small className="mono">Residente de obra</small><b>{o?.resident || "Por asignar"}</b><span>{c.status === "Atrasado" ? "Con ajustes al programa" : "Al día con el programa"}</span></div>
              )}
              <div><small className="mono">Entrega estimada</small><b>{entrega || "Por definir"}</b><span>{dias !== null ? (dias ? `${dias} días restantes` : "Fecha de entrega") : o?.resident ? `Residente: ${o.resident}` : ""}</span></div>
              <div><small className="mono">Pagado</small><b>{money(pagos.pagado)}</b><span>{pagos.pct}% de {money(pagos.total)}</span></div>
            </div>
          </div>
        </div>
      </section>

      {o && e && (
        <section id="etapas">
          <div className="wrap">
            <div className="sec-label"><span className="mono">Línea de tiempo</span><span className="mono">{hechas} de {etapas.length} etapas terminadas</span></div>
            <div className="head-row"><h2 className="big rv">Cada etapa, <span className="serif">a la vista.</span></h2><p className="rv">Toca una etapa para ver qué incluye, qué ya está listo y qué sigue. Desliza para ver todas.</p></div>
            <div className="tl">
              <div className="tl-row" style={{ gridTemplateColumns: `repeat(${etapas.length},minmax(150px,1fr))`, minWidth: etapas.length * 132 }}>
                <span className="tl-line" />
                <span className="tl-fill" style={{ width: `${((hechas + (etapas.some((x) => x.status === "now") ? 0.5 : 0)) / etapas.length) * 100}%` }} />
                {etapas.map((x, i) => (
                  <button key={i} type="button" className={`st ${x.status}${i === sel ? " sel" : ""}`} onClick={() => setSel(i)}>
                    <span className="node">{x.status === "done" ? "✓" : String(i + 1).padStart(2, "0")}</span>
                    <h4>{x.name}</h4>
                    <small className="mono">{x.dates}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="tl-detail">
              <div>
                <span className="mono" style={{ color: "var(--mute)" }}>Etapa {String(sel + 1).padStart(2, "0")}{e.dates ? ` · ${e.dates}` : ""}</span>
                <h3 style={{ marginTop: ".8rem" }}>{e.name} <span className="serif">{e.status === "done" ? "terminada." : e.status === "now" ? "en curso." : "por venir."}</span></h3>
                {e.description && <p>{e.description}</p>}
                {e.tasks.length > 0 && (
                  <>
                    <ul className="tasks">
                      {e.tasks.map((x, k) => (
                        <li key={k} className={x.done ? "y" : ""}>
                          <span><span className="ck">{x.done ? "✓" : ""}</span>{x.name}</span>
                          <span className={`pill ${x.done ? "ok" : e.status === "now" ? "warn" : "ink"}`}>{x.done ? "Listo" : e.status === "now" ? "En proceso" : "Pendiente"}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mono" style={{ marginTop: "1rem", color: "var(--mute)" }}>{eHechas} de {e.tasks.length} actividades</p>
                  </>
                )}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {eFoto && <div className="tl-img"><img src={eFoto} alt={e.name} /></div>}
            </div>
          </div>
        </section>
      )}

      {o && (
        <section className="dark" id="avance">
          <div className="wrap">
            <div className="sec-label"><span className="mono">Avance de obra</span><span className="mono">{o.updatedAt ? `Actualizado ${fechaCorta(o.updatedAt.slice(0, 10))}` : "Avance de obra"}</span></div>
            <div className="head-row"><h2 className="big rv">Así va <span className="serif">tu casa.</span></h2><p className="rv">{o.partidas.length ? "Porcentaje por partida según el residente de obra y las fotos tomadas en sitio." : "Fotos tomadas en sitio por el residente de obra."}</p></div>
            <div className={o.partidas.length ? "avance" : ""}>
              {o.partidas.length > 0 && (
                <ul className="bars" id="bars">
                  {o.partidas.map((p) => (
                    <li key={p.name} className={`${p.progress < 100 ? "part" : ""}${porPartida.get(p.name) ? " con-fotos" : ""}${verPartida === p.name ? " sel" : ""}`} onClick={porPartida.get(p.name) ? () => elegirPartida(verPartida === p.name ? "" : p.name) : undefined}>
                      <span>{p.name}{porPartida.get(p.name) ? <small className="mono"> · {porPartida.get(p.name)} fotos</small> : null}</span><b>{p.progress}%</b><span className="tr"><i data-v={p.progress / 100} /></span>
                    </li>
                  ))}
                </ul>
              )}
              {todas.length > 0 ? (
                <div>
                  {porPartida.size > 0 && (
                    <div className="mo-chips">
                      <button type="button" className={!verPartida ? "on" : ""} onClick={() => elegirPartida("")}>Todas · {todas.length}</button>
                      {[...porPartida].map(([p, n]) => <button key={p} type="button" className={verPartida === p ? "on" : ""} onClick={() => elegirPartida(p)}>{p} · {n}</button>)}
                    </div>
                  )}
                  <figure className="week" onClick={() => setLb(galeria[foto]?.url ?? null)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={galeria[foto]?.url} alt={`Foto ${foto + 1} de la obra`} />
                    <figcaption><span className="mono">{galeria[foto]?.cap}</span><span className="mono">{foto + 1} / {galeria.length}</span></figcaption>
                  </figure>
                  {galeria.length > 1 && (
                    <div className="thumbs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {galeria.slice(0, 12).map((f, i) => <button key={f.url + i} type="button" className={i === foto ? "on" : ""} onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1}`}><img src={f.url} alt="" loading="lazy" /></button>)}
                    </div>
                  )}
                  {deBitacora.length > 0 && <div className="cam mono"><i />Última foto {relativo(deBitacora[0].foto.subidaEn)}</div>}
                </div>
              ) : (
                <p className="mo-vacio">Pronto verás aquí las fotos de tu obra.</p>
              )}
            </div>
          </div>
        </section>
      )}

      <section id="pagos" style={{ background: "var(--bone)" }}>
        <div className="wrap">
          <div className="sec-label"><span className="mono">Estado de cuenta</span><span className="mono">Contrato {c.contract}</span></div>
          <div className="head-row"><h2 className="big rv">Tus pagos, <span className="serif">claros.</span></h2><p className="rv">Cada pago está ligado a un avance real de obra. Sin sorpresas ni cobros fuera de contrato.</p></div>
          <div className={c.payments.length ? "pay" : "pay solo"}>
            <div className="pay-card">
              <div><span className="mono" style={{ opacity: 0.6 }}>Valor del contrato</span><div className="big">{money(pagos.total)}</div><span className="mono" style={{ opacity: 0.5 }}>MXN · IVA incluido</span></div>
              <div className="stack">
                <i style={{ flex: pagos.pagado, background: "var(--paper)" }} />
                {pagos.enProximo > 0 && <i style={{ flex: pagos.enProximo, background: "var(--wood)" }} />}
                <i style={{ flex: pagos.porPagar, background: "rgba(255,255,255,.2)" }} />
              </div>
              <div className="legend">
                <span style={{ "--c": "var(--paper)" } as React.CSSProperties}>Pagado · {money(pagos.pagado)}</span>
                {pagos.enProximo > 0 && <span style={{ "--c": "var(--wood)" } as React.CSSProperties}>Próximo · {money(pagos.enProximo)}</span>}
                <span style={{ "--c": "rgba(255,255,255,.2)" } as React.CSSProperties}>Por pagar · {money(pagos.porPagar)}</span>
              </div>
              <div className="next">
                {pagos.proximo ? (
                  <div><span className="mono" style={{ opacity: 0.6 }}>Próximo pago{pagos.proximo.date ? ` · ${fechaCorta(pagos.proximo.date)}` : ""}</span><div style={{ fontSize: "1.5rem", fontWeight: 300, marginTop: ".3rem" }}>{money(pagos.proximo.amount)}</div><small style={{ opacity: 0.55 }}>{pagos.proximo.concept}</small></div>
                ) : (
                  <div><span className="mono" style={{ opacity: 0.6 }}>Saldo</span><div style={{ fontSize: "1.5rem", fontWeight: 300, marginTop: ".3rem" }}>{money(Math.max(0, pagos.total - pagos.pagado))}</div><small style={{ opacity: 0.55 }}>{pagos.pct}% pagado</small></div>
                )}
                <a className="btn light" href={avisoPago} target="_blank" rel="noopener">{pagos.proximo ? "Avisar pago" : "Dudas"} <i>→</i></a>
              </div>
            </div>
            {c.payments.length > 0 && (
              <div className="rv">
                <table className="pt">
                  <thead><tr><th>Concepto</th><th>Fecha</th><th>Monto</th><th>Estado</th></tr></thead>
                  <tbody>
                    {c.payments.map((p, i) => (
                      <tr key={i}><td>{p.concept}</td><td className="mono" style={{ color: "var(--mute)" }}>{p.date ? fechaCorta(p.date) : "—"}</td><td>{money(p.amount)}</td><td><span className={`pill ${PILL_PAGO[p.status][0]}`}>{PILL_PAGO[p.status][1]}</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      {c.documents.length > 0 && (
        <section className="dark" id="documentos">
          <div className="wrap">
            <div className="sec-label"><span className="mono">Documentos</span><span className="mono">Expediente digital</span></div>
            <div className="head-row"><h2 className="big rv">Todo en regla, <span className="serif">hasta la escritura.</span></h2><p className="rv">Tu expediente: contrato, licencia, planos firmados y lo que sigue hasta la entrega.</p></div>
            <div className="docs solo">
              <div>
                {c.documents.map((d, i) => {
                  const fila = (
                    <>
                      <span className="ic mono" style={{ fontSize: ".55rem" }}>{d.url ? "VER" : "PDF"}</span>
                      <div><b>{d.name}</b>{d.detail && <small>{d.detail}</small>}</div>
                      {d.status ? <span className={`pill ${d.tone}`}>{d.status}</span> : <span />}
                    </>
                  );
                  return d.url
                    ? <a key={i} className="doc link" href={d.url} target="_blank" rel="noopener noreferrer">{fila}</a>
                    : <div key={i} className="doc">{fila}</div>;
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {o && (
        <section id="bitacora">
          <div className="wrap">
            <div className="sec-label"><span className="mono">Bitácora de obra</span><span className="mono">{avances[0] ? `Última actualización ${relativo(avances[0].createdAt)}` : "Comunicación directa"}</span></div>
            <div className="head-row"><h2 className="big rv">Lo que pasó <span className="serif">en tu obra.</span></h2><p className="rv">Fotos y notas que sube tu equipo desde la obra, con la fecha y hora en que se tomó cada foto.</p></div>
            <div className="log">
              <div>
                {avances.length === 0 && <p className="mo-vacio" style={{ padding: "1.6rem 0" }}>Aún no hay registros. En cuanto tu equipo suba fotos desde la obra aparecerán aquí al momento.</p>}
                {avances.slice(0, 12).map((a) => {
                  const sem = semanaDeObra(a.createdAt, o.startDate);
                  return (
                    <article key={a._id} className="post">
                      <span className="av">{a.autor.tipo === "admin" ? "SA" : iniciales(a.autor.nombre.replace(/^Arq\.?\s*/i, ""))}</span>
                      <div>
                        <header>
                          <span><span className="mo-tag">{partidaDe(a)}</span> <b>{a.autor.tipo === "admin" ? "Soluciones en arquitectura e inmobiliaria" : a.autor.nombre}</b> <span className="mono" style={{ color: "var(--mute)", fontSize: ".62rem" }}>{a.autor.tipo === "admin" ? "Estudio" : "Residente de obra"}</span></span>
                          <small>{sem ? `Sem ${sem} · ` : ""}{fechaHora(a.createdAt)}</small>
                        </header>
                        {a.comentario && <p>{a.comentario}</p>}
                        {a.fotos.length > 0 && (
                          <div className="pics">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {a.fotos.map((f, i) => <img key={f.url + i} src={f.url} alt="" loading="lazy" title={f.tomadaEn ? `Tomada ${fechaHora(f.tomadaEn)}` : undefined} onClick={() => setLb(f.url)} />)}
                          </div>
                        )}
                        {a.fotos.length > 0 && <small className="mo-toma">{a.fotos[0].tomadaEn ? `Fotos tomadas en obra el ${fechaHora(a.fotos[0].tomadaEn)}` : `Subidas el ${fechaHora(a.fotos[0].subidaEn)}`}</small>}
                      </div>
                    </article>
                  );
                })}
              </div>
              <aside className="reply">
                <span className="mono">Tu equipo</span>
                <div className="team">
                  {o.oficiales.map((n) => <div key={n}><span>{n}<small>Residente de obra · fotos semanales</small></span></div>)}
                  {o.resident && <div><span>{o.resident}<small>Residente de obra</small></span></div>}
                  {c.seller && <div><span>{c.seller}<small>Asesor · pagos y documentos</small></span></div>}
                  <div><span>Soluciones en arquitectura e inmobiliaria<small>Arquitecto responsable</small></span></div>
                </div>
                <a className="btn" style={{ marginTop: "1.4rem" }} href={waLink(`Hola, soy ${c.name} (contrato ${c.contract}). Tengo una duda sobre mi obra.`)} target="_blank" rel="noopener">Escríbenos por WhatsApp <i>↗</i></a>
              </aside>
            </div>
          </div>
        </section>
      )}
      {!o && (
        <section id="contacto" className="mo-help">
          <div className="wrap">
            <div><span className="mono">¿Dudas sobre tu obra?</span><h3>Escríbenos y te responde <span className="serif">tu equipo.</span></h3></div>
            <a className="btn" href={waLink(`Hola, soy ${c.name} (contrato ${c.contract}). Tengo una duda sobre mi obra.`)} target="_blank" rel="noopener">WhatsApp <i>↗</i></a>
          </div>
        </section>
      )}

      <footer>
        <div className="wrap">
          <Brand />
          <span className="mono" style={{ opacity: 0.5 }}>Portal de clientes · {c.contract}</span>
          <form action="/api/cliente/logout" method="post"><button type="submit" className="mono salir">Cerrar sesión →</button></form>
        </div>
      </footer>
      <div className={`toast${aviso ? " on" : ""}`} role="status">{aviso}</div>
      <div className={`lb${lb ? " on" : ""}`} onClick={() => setLb(null)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {lb && <img src={lb} alt="" />}
      </div>
    </div>
  );
}
