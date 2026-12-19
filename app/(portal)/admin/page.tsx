import Link from "next/link";
import { Foto, Kpi } from "@/components/panel/ui";
import { AGENDA } from "@/lib/panel/demo";
import { alertas, corto, enVenta, margen, money, obrasActivas, promedio, sobreEjercida, suma } from "@/lib/panel/metricas";
import { panelLista, requireAdmin } from "@/lib/panel/session";
import { ESTADO_CASA, type Casa, type Modelo, type Obra } from "@/lib/panel/tipos";

export const metadata = { title: "Tablero" };

function saludo() {
  const h = Number(new Intl.DateTimeFormat("es-MX", { hour: "numeric", hour12: false, timeZone: "America/Mexico_City" }).format(new Date()));
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

export default async function Tablero() {
  const [user, obrasR, modelosR, casasR] = await Promise.all([
    requireAdmin(),
    panelLista<Obra>("/obras"),
    panelLista<Modelo>("/modelos"),
    panelLista<Casa>("/todas"),
  ]);
  const obras = obrasR.datos, modelos = modelosR.datos, casas = casasR.datos;
  const activas = obrasActivas(obras);
  const presupuesto = suma(activas, (o) => o.budget);
  const ejercido = suma(activas, (o) => o.spent);
  const venta = enVenta(casas);
  const apartadas = casas.filter((c) => c.saleStatus === "apartada");
  const vendidas = casas.filter((c) => c.saleStatus === "vendida");
  const avisos = alertas(obras, casas, modelos);
  const margenProm = promedio(modelos.filter((m) => m.price > 0), (m) => margen(m.price, m.cost));
  const maxObra = Math.max(1, ...activas.map((o) => Math.max(o.budget, o.spent)));
  const hoy = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Mexico_City" }).format(new Date());
  const nombre = user.name.split(/\s+/)[0] || "Arquitecto";
  const error = obrasR.error || casasR.error || modelosR.error;

  return (
    <section className="view">
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>{hoy}</span>
          <h1>{saludo()}, <span className="serif">{nombre}.</span></h1>
        </div>
        <div className="acts">
          <Link href="/admin/obras?nueva=1" className="btn sm line">Nueva obra <i>+</i></Link>
          <Link href="/admin/casas/nueva" className="btn sm">Nueva casa en venta <i>+</i></Link>
        </div>
      </div>
      {error && <div className="err-band">Algunos datos no se pudieron leer del servidor ({error}).</div>}

      {/* ===== Estudio: arquitectura y construcción ===== */}
      <div className="world">
        <h2>Estudio <span className="serif">y obra.</span></h2>
        <span className="mono">Arquitectura · construcción</span>
        <Link href="/admin/obras">Ver obras →</Link>
      </div>
      <div className="grid kpis">
        <Kpi dark label="Obras activas" value={activas.length} sub={`${activas.filter((o) => o.progress >= 85).length} por entregar · ${obras.length - activas.length} entregadas`} spark={[3, 4, 4, 5, 6, 6, Math.max(activas.length, 1)]} href="/admin/obras" />
        <Kpi label="Avance promedio" value={`${Math.round(promedio(activas, (o) => o.progress))}%`} sub="De las obras en curso" />
        <Kpi label="Presupuesto en obra" value={corto(presupuesto)} sub={presupuesto ? `${Math.round((ejercido / presupuesto) * 100)}% ejercido · ${corto(ejercido)}` : "Sin obras activas"} />
        <Kpi label="Modelos en catálogo" value={modelos.length} sub={modelos.length ? `Margen promedio ${Math.round(margenProm * 100)}%` : "Agrega tu primer modelo"} href="/admin/modelos" />
      </div>
      <div className="grid dash">
        <div className="card">
          <div className="ch"><h3>Presupuesto vs. ejercido por obra</h3><span className="mono" style={{ color: "var(--mute)" }}>MXN</span></div>
          {activas.length === 0 ? (
            <p style={{ color: "var(--mute)" }}>No hay obras en curso.</p>
          ) : (
            <div className="bars-o">
              {activas.map((o) => (
                <div className="r" key={o._id}>
                  <span className="n" title={o.title}>{o.title}</span>
                  <span className="tr" title={`Presupuesto ${money(o.budget)} · ejercido ${money(o.spent)} · avance ${o.progress}%`}>
                    <i className="p" style={{ width: `${(o.budget / maxObra) * 100}%`, opacity: 0.12 }} />
                    <i className="p" style={{ width: `${(o.budget / maxObra) * (o.progress / 100) * 100}%` }} />
                    <i className="g" style={{ width: `${(o.spent / maxObra) * 100}%`, background: sobreEjercida(o) ? "var(--bad)" : "var(--wood)" }} />
                  </span>
                  <b>{corto(o.spent)} <span style={{ color: "var(--mute)" }}>/ {corto(o.budget)}</span></b>
                </div>
              ))}
            </div>
          )}
          <div className="lg"><span style={{ ["--c" as string]: "var(--ink)" }}>Avance físico</span><span style={{ ["--c" as string]: "var(--wood)" }}>Ejercido</span><span style={{ ["--c" as string]: "var(--bad)" }}>Ejercido de más</span></div>
        </div>
        <div className="card">
          <div className="ch"><h3>Agenda de hoy</h3><span className="pill warn">Ejemplo</span></div>
          <div className="agenda">
            {AGENDA.map((a) => (
              <div key={a[0]}><span className="h">{a[0]}</span><span><b>{a[1]}</b><small>{a[2]}</small></span></div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid obras-mini">
        {[...activas].sort((a, b) => b.progress - a.progress).slice(0, 3).map((o) => (
          <Link className="card om" href="/admin/obras" key={o._id}>
            <Foto src={o.photos?.[0]} w={200} />
            <div>
              <b>{o.title}</b>
              <small>{o.client || "Sin cliente"} · {o.stage}</small>
              <div className="mini"><i style={{ transform: `scaleX(${o.progress / 100})` }} /></div>
              <span className="mono" style={{ fontSize: ".62rem", color: "var(--mute)" }}>{o.progress}%{o.delivery ? ` · entrega ${o.delivery}` : ""}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* ===== Casas en venta ===== */}
      <div className="world">
        <h2>Casas <span className="serif">en venta.</span></h2>
        <span className="mono">Inventario · ventas</span>
        <Link href="/admin/casas">Ver inventario →</Link>
      </div>
      <div className="grid kpis">
        <Kpi dark label="A la venta" value={`${venta.length} casas`} sub={`${corto(suma(venta, (c) => c.price))} en valor`} href="/admin/casas" />
        <Kpi label="En preventa" value={casas.filter((c) => c.saleStatus === "preventa").length} sub="Con precio de preventa" />
        <Kpi label="Apartadas" value={apartadas.length} sub={apartadas.length ? corto(suma(apartadas, (c) => c.price)) + " por cerrar" : "Ninguna por ahora"} />
        <Kpi label="Vendidas" value={vendidas.length} sub={vendidas.length ? corto(suma(vendidas, (c) => c.price)) + " vendidos" : "Todavía ninguna"} />
      </div>
      <div className="grid sale-mini">
        {venta.slice(0, 3).map((c) => (
          <Link className="card om" href={`/admin/casas/${c._id}`} key={c._id}>
            <Foto src={c.photos?.[0]} w={200} />
            <div>
              <b>{c.title}</b>
              <small>{c.code} · {ESTADO_CASA[c.saleStatus]?.label}</small>
              <span style={{ fontSize: "1.15rem", fontWeight: 300, letterSpacing: "-.02em" }}>{money(c.price)}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid dash" style={{ marginTop: "1rem" }}>
        <div className="card" id="avisos">
          <div className="ch"><h3>Avisos</h3><span className="mono" style={{ color: "var(--mute)" }}>{avisos.length} pendientes</span></div>
          <div className="alerts">
            {avisos.length === 0 ? (
              <p style={{ color: "var(--mute)" }}>Todo en orden.</p>
            ) : (
              avisos.slice(0, 8).map((a) => (
                <Link key={a.texto} href={a.href} style={{ ["--c" as string]: `var(--${a.tono})` }}><i />{a.texto}</Link>
              ))
            )}
          </div>
        </div>
        <div className="card" style={{ background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)" }}>
          <span className="mono" style={{ opacity: 0.55 }}>Margen promedio de modelos</span>
          <div style={{ fontSize: "4.4rem", fontWeight: 200, letterSpacing: "-.06em", lineHeight: 1, margin: ".8rem 0" }}>
            {(margenProm * 100).toFixed(1)}<span className="serif" style={{ fontSize: "2.4rem" }}>%</span>
          </div>
          <p style={{ opacity: 0.6, lineHeight: 1.6 }}>
            Sobre {modelos.length} modelos del catálogo. Meta del estudio: 25%.
            {modelos.length > 0 && ` El de menor margen es ${[...modelos].sort((a, b) => margen(a.price, a.cost) - margen(b.price, b.cost))[0].title}.`}
          </p>
        </div>
      </div>
    </section>
  );
}
