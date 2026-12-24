"use client";

import { useMemo, useState } from "react";
import {
  actualizarAvance, borrarAvance, borrarOficial, cambiarAccesoOficial, crearAvanceAdmin, darAccesoOficial,
  guardarOficial, quitarAccesoOficial, quitarFotoAvance,
} from "@/app/(portal)/admin/actions";
import SubirAvance from "@/components/obra/SubirAvance";
import { PARTIDA_GENERAL, brecha, dondeSeTomo, enMetros, fechaHora, partidaDe, partidasDeObra, relativo } from "@/lib/obra/bitacora";
import { mensajeAccesoOficial, oficialAForm, oficialVacio, validarOficial, type OficialForm } from "@/lib/panel/forms";
import { iniciales } from "@/lib/panel/metricas";
import type { Avance, FotoAvance, Obra, Oficial, UsuarioPanel } from "@/lib/panel/tipos";
import { CERCA_M, linkMaps } from "@/lib/panel/ubicacion";
import AccesoPortal, { EstadoPortal } from "./AccesoPortal";
import CuentaGoogle from "./CuentaGoogle";
import Drawer from "./Drawer";
import MapaColonia from "./MapaColonia";
import { Campo, Errores, Toggle } from "./campos";
import { Vacio } from "./ui";
import { useAccion } from "./useAccion";

type Vista = "oficiales" | "bitacora";
const DIA = 864e5;

/** Operación > Residente de obra (en el código y el backend, "oficial"): quién sube las fotos de cada obra y la bitácora completa. */
export default function OficialesBoard({ oficiales, obras, avances, vistaInicial = "oficiales", usuarios = [], superadmin = false }: { oficiales: Oficial[]; obras: Obra[]; avances: Avance[]; vistaInicial?: Vista; usuarios?: UsuarioPanel[]; superadmin?: boolean }) {
  const [vista, setVista] = useState<Vista>(vistaInicial);
  const [editando, setEditando] = useState<string | "nuevo" | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [filtroObra, setFiltroObra] = useState("");
  const [filtroAutor, setFiltroAutor] = useState("");
  const [filtroPartida, setFiltroPartida] = useState("");
  const [ahora] = useState(() => Date.now());

  const obraDe = useMemo(() => new Map(obras.map((o) => [o._id, o])), [obras]);
  const activas = obras.filter((o) => o.stage !== "Entregada");
  const conFotosSemana = new Set(avances.filter((a) => a.fotos.some((f) => ahora - new Date(f.subidaEn).getTime() < 7 * DIA)).map((a) => a.obraId));
  const sinFotos = activas.filter((o) => !conFotosSemana.has(o._id));
  const oficialDeObra = (id: string) => oficiales.filter((o) => o.active && o.obraIds.includes(id)).map((o) => o.name);
  const actual = editando && editando !== "nuevo" ? oficiales.find((o) => o._id === editando) ?? null : null;

  const lista = avances.filter((a) => (!filtroObra || a.obraId === filtroObra) && (!filtroAutor || (filtroAutor === "admin" ? a.autor.tipo === "admin" : a.autor.id === filtroAutor)) && (!filtroPartida || partidaDe(a) === filtroPartida));
  const partidasFiltro = [PARTIDA_GENERAL, ...new Set(filtroObra ? partidasDeObra(obraDe.get(filtroObra)) : avances.map(partidaDe).filter((p) => p !== PARTIDA_GENERAL))];

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Operación</span>
          <h1>Residente <span className="serif">de obra.</span></h1>
          <p>Arquitectos que visitan cada obra, toman las fotos de avance y las suben desde su celular. El cliente las ve al momento en su portal.</p>
        </div>
        <div className="acts">
          <div className="seg">
            <button className={vista === "oficiales" ? "on" : ""} onClick={() => setVista("oficiales")}>Residentes</button>
            <button className={vista === "bitacora" ? "on" : ""} onClick={() => setVista("bitacora")}>Bitácora de fotos</button>
          </div>
          {vista === "oficiales"
            ? <button className="btn sm" onClick={() => setEditando("nuevo")}>Nuevo residente <i>+</i></button>
            : <button className="btn sm" onClick={() => setSubiendo(true)}>Subir fotos <i>↑</i></button>}
        </div>
      </div>


      <div className="of-cuerpo">
      {vista === "oficiales" ? (
        <>
          {oficiales.length === 0 ? (
            <Vacio title="Todavía no hay residentes" text="Da de alta al arquitecto que visita las obras, asígnale sus obras y dale acceso para que suba las fotos desde su celular.">
              <button className="btn sm" onClick={() => setEditando("nuevo")}>Nuevo residente <i>+</i></button>
            </Vacio>
          ) : (
            <div className="card scroll">
              <table className="t">
                <thead><tr><th>Residente</th><th>Obras asignadas</th><th>Última subida</th><th className="r">Fotos 7 días</th><th>Portal</th><th>Estado</th><th /></tr></thead>
                <tbody>
                  {oficiales.map((o) => (
                    <tr key={o._id} style={o.active ? undefined : { opacity: 0.55 }}>
                      <td><div className="who"><span className="a">{iniciales(o.name.replace(/^Arq\.?\s*/i, "")) || "?"}</span><span>{o.name}<small>{o.phone || o.email || o.username || "Sin contacto"}</small></span></div></td>
                      <td><div className="of-obras">{o.obraIds.length ? o.obraIds.map((id) => obraDe.get(id)?.title).filter(Boolean).slice(0, 3).map((t) => <span key={t}>{t}</span>) : <em>Sin obras</em>}{o.obraIds.length > 3 && <span>+{o.obraIds.length - 3}</span>}</div></td>
                      <td>{relativo(o.ultimaSubida, ahora)}</td>
                      <td className="r">{o.fotosSemana}</td>
                      <td><EstadoPortal username={o.username} userId={o.userId} accessEnabled={o.accessEnabled} /></td>
                      <td><span className={`pill ${o.active ? "ok" : "off"}`}>{o.active ? "Activo" : "Baja"}</span></td>
                      <td><button className="chip-btn" onClick={() => setEditando(o._id)}>Editar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {sinFotos.length > 0 && (
            <section className="card of-pend">
              <header><h2>Sin fotos esta semana</h2><span className="mono">{sinFotos.length} {sinFotos.length === 1 ? "obra" : "obras"}</span></header>
              <ul>
                {sinFotos.map((o) => {
                  const ult = avances.find((a) => a.obraId === o._id)?.createdAt ?? null;
                  const quien = oficialDeObra(o._id);
                  return (
                    <li key={o._id}>
                      <b>{o.title}</b>
                      <span>{quien.length ? quien.join(", ") : <em>Sin residente asignado</em>}</span>
                      <span className="mono">Última: {relativo(ult, ahora)}</span>
                      <button className="chip-btn" onClick={() => { setFiltroObra(o._id); setVista("bitacora"); setSubiendo(true); }}>Subir yo</button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      ) : (
        <>
          <div className="bt-filtros">
            <select value={filtroObra} onChange={(e) => { setFiltroObra(e.target.value); setFiltroPartida(""); }} aria-label="Filtrar por obra">
              <option value="">Todas las obras</option>
              {obras.map((o) => <option key={o._id} value={o._id}>{o.title}</option>)}
            </select>
            <select value={filtroAutor} onChange={(e) => setFiltroAutor(e.target.value)} aria-label="Filtrar por autor">
              <option value="">Todos</option>
              {oficiales.map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
              <option value="admin">El estudio (panel)</option>
            </select>
            <select value={filtroPartida} onChange={(e) => setFiltroPartida(e.target.value)} aria-label="Filtrar por partida">
              <option value="">Todas las partidas</option>
              {partidasFiltro.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <span className="mono">{lista.length} {lista.length === 1 ? "registro" : "registros"}</span>
          </div>
          {lista.length === 0 ? (
            <Vacio title="Sin registros" text="Aquí aparece cada subida con la hora en que se tomó y se subió cada foto.">
              <button className="btn sm" onClick={() => setSubiendo(true)}>Subir fotos <i>↑</i></button>
            </Vacio>
          ) : (
            <div className="bt-lista">{lista.map((a) => <AvanceCard key={a._id} a={a} obra={a.obraId ? obraDe.get(a.obraId) : undefined} />)}</div>
          )}
        </>
      )}
      </div>

      {editando && (
        <OficialEditor key={editando} oficial={actual} obras={obras} avances={avances} usuarios={usuarios} superadmin={superadmin} onCreado={(id) => setEditando(id)} onClose={() => setEditando(null)} />
      )}
      {subiendo && (
        <Drawer title="Subir fotos de avance" onClose={() => setSubiendo(false)}>
          <div className="body">
            <p className="note">Se registran a nombre del estudio. Úsalo cuando el residente no pudo subirlas; la fecha de toma se lee de cada foto.</p>
            <SubirAvance key={filtroObra} obras={obras.filter((o) => o.stage !== "Entregada").map((o) => ({ _id: o._id, title: o.title, partidas: partidasDeObra(o) }))} obraInicial={filtroObra || undefined} crearAvance={crearAvanceAdmin} rutaFoto="/api/panel/avance-foto" />
          </div>
        </Drawer>
      )}
    </>
  );
}

function AvanceCard({ a, obra }: { a: Avance; obra?: Obra }) {
  const { pendiente, msg, correr } = useAccion();
  const [grande, setGrande] = useState<string | null>(null);
  const [mapa, setMapa] = useState<FotoAvance | null>(null);
  const puntoObra = obra?.lat && obra.lng ? { lat: obra.lat, lng: obra.lng } : null;
  const oculto = a.visible === false;
  return (
    <article className={`bt-item${oculto ? " oculto" : ""}`}>
      <header>
        <div>
          <b>{a.obra?.title ?? obra?.title ?? "Obra eliminada"}</b>
          <span>{a.autor.nombre || "—"} · {a.autor.tipo === "admin" ? "Estudio" : "Residente"}</span>
        </div>
        <div className="bt-meta">
          <span className="sa-tag">{partidaDe(a)}</span>
          {oculto && <span className="pill warn">Oculto al cliente</span>}
          <span className="mono">{fechaHora(a.createdAt)}</span>
        </div>
      </header>
      {a.comentario && <p>{a.comentario}</p>}
      {a.fotos.length > 0 && (
        <ul className="bt-fotos">
          {a.fotos.map((f, i) => {
            const b = brecha(f);
            return (
              <li key={f.url + i}>
                <button type="button" className="bt-img" onClick={() => setGrande(f.url)} aria-label="Ver foto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.url} alt="" loading="lazy" />
                </button>
                <div className="bt-log">
                  <span>Tomada <b>{f.tomadaEn ? fechaHora(f.tomadaEn) : "—"}</b></span>
                  <span>Subida <b>{fechaHora(f.subidaEn)}</b></span>
                  <span className={b.alerta ? "alerta" : "bien"}>{b.texto}</span>
                  {a.autor.tipo === "oficial" && (f.lugar
                    ? <button type="button" className={`bt-lugar ${dondeSeTomo(f).alerta ? "alerta" : f.enObra ? "bien" : ""}`} onClick={() => setMapa(f)}>{dondeSeTomo(f).texto}</button>
                    : <span>{dondeSeTomo(f).texto}</span>)}
                </div>
                <button type="button" className="bt-x" disabled={pendiente} onClick={() => confirm("¿Quitar esta foto? Se borra también para el cliente.") && correr(() => quitarFotoAvance(a._id, i))} aria-label="Quitar foto">×</button>
              </li>
            );
          })}
        </ul>
      )}
      <footer className="chips">
        <button className="chip-btn" disabled={pendiente} onClick={() => { const c = prompt("Comentario", a.comentario); if (c !== null) correr(() => actualizarAvance(a._id, { comentario: c })); }}>Editar comentario</button>
        <select className="bt-partida" value={partidaDe(a)} disabled={pendiente} onChange={(e) => correr(() => actualizarAvance(a._id, { partida: e.target.value }))} aria-label="Partida de las fotos">
          {[PARTIDA_GENERAL, ...partidasDeObra(obra)].filter((p, i, xs) => xs.indexOf(p) === i).map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <button className="chip-btn" disabled={pendiente} onClick={() => correr(() => actualizarAvance(a._id, { visible: oculto }))}>{oculto ? "Mostrar al cliente" : "Ocultar al cliente"}</button>
        <button className="chip-btn bad" disabled={pendiente} onClick={() => confirm("¿Eliminar este registro y sus fotos? No se puede deshacer.") && correr(() => borrarAvance(a._id))}>Eliminar</button>
        {msg && !msg.ok && <span className="bt-err">{msg.text}</span>}
      </footer>
      {mapa?.lugar && (
        <Drawer title="Dónde se tomó" onClose={() => setMapa(null)}>
          <div className="body">
            <p className="note">
              {dondeSeTomo(mapa).texto}{mapa.lugar.precision !== null && `, con un margen de ${enMetros(mapa.lugar.precision)}`}. El punto rojo es la foto{puntoObra ? " y el negro, la obra" : "; la obra todavía no tiene su punto en el mapa (Obras → Editar)"}.
            </p>
            <MapaColonia centro={puntoObra} radio={CERCA_M} puntos={[mapa.lugar]} etiqueta="Mapa: dónde se tomó la foto" />
            <a className="chip-btn" href={linkMaps(mapa.lugar.lat, mapa.lugar.lng)} target="_blank" rel="noopener">Abrir en Google Maps</a>
          </div>
        </Drawer>
      )}
      {grande && (
        <div className="bt-lb" onClick={() => setGrande(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={grande} alt="" />
        </div>
      )}
    </article>
  );
}

function OficialEditor({ oficial, obras, avances, onCreado, onClose, usuarios, superadmin }: { oficial: Oficial | null; obras: Obra[]; avances: Avance[]; onCreado: (id: string) => void; onClose: () => void; usuarios: UsuarioPanel[]; superadmin: boolean }) {
  const [f, setF] = useState<OficialForm>(() => {
    const inicial = oficial ? oficialAForm(oficial) : oficialVacio();
    // Una obra ya eliminada haría que el backend rechace el cambio.
    return { ...inicial, obraIds: inicial.obraIds.filter((id) => obras.some((o) => o._id === id)) };
  });
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, msg, correr } = useAccion();
  const set = <K extends keyof OficialForm>(k: K, v: OficialForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const marcar = (id: string, si: boolean) => set("obraIds", si ? [...new Set([...f.obraIds, id])] : f.obraIds.filter((x) => x !== id));
  const suyos = oficial ? avances.filter((a) => a.autor.tipo === "oficial" && a.autor.id === oficial._id).slice(0, 6) : [];

  function guardar() {
    const v = validarOficial(f);
    setErrores(v.errores);
    if (!v.datos) return;
    correr(() => guardarOficial(oficial?._id ?? null, f), (r) => { if (r.ok && !oficial && r.id) onCreado(r.id); });
  }
  function eliminar() {
    if (!oficial || !confirm(`¿Eliminar a ${oficial.name}? Sus fotos se quedan en la bitácora. Pierde el acceso al portal.`)) return;
    correr(() => borrarOficial(oficial._id), (r) => r.ok && onClose());
  }

  return (
    <Drawer title={oficial ? oficial.name : "Nuevo residente"} onClose={onClose}>
      <div className="body">
        <section className="fs" style={{ padding: 0, border: 0, background: "transparent" }}>
          <header><h2>Datos</h2></header>
          <Campo label="Nombre"><input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Arq. Mariana Torres" /></Campo>
          <div className="fr">
            <Campo label="Teléfono / WhatsApp"><input inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="312 000 0000" /></Campo>
            <Campo label="Correo"><input inputMode="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></Campo>
          </div>
          <Toggle checked={f.active} onChange={(v) => set("active", v)} label={f.active ? "Activo: puede entrar y subir fotos" : "De baja: no puede entrar"} />
        </section>
        <section className="fs" style={{ padding: 0, border: 0, background: "transparent" }}>
          <header><h2>Obras asignadas</h2><span className="mono">{f.obraIds.length} de {obras.length}</span></header>
          <p className="note">Solo podrá subir fotos a estas obras. Lo que suba lo ve el cliente ligado a cada una.</p>
          <ul className="of-check">
            {obras.map((o) => (
              <li key={o._id} className={o.stage === "Entregada" ? "dim" : ""}>
                <label>
                  <input type="checkbox" checked={f.obraIds.includes(o._id)} onChange={(e) => marcar(o._id, e.target.checked)} />
                  <span><b>{o.title}</b><small>{[o.client, o.stage, `${o.progress}%`].filter(Boolean).join(" · ")}</small></span>
                </label>
              </li>
            ))}
          </ul>
        </section>
        <Campo label="Notas internas" hint="El residente no las ve."><textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Campo>
        <Errores errores={errores} />
        {msg && <div className={msg.ok ? "okmsg" : "errs"}>{msg.text}</div>}
        {oficial && <CuentaGoogle tipo="oficial" registroId={oficial._id} userId={oficial.userId} usuarios={usuarios} superadmin={superadmin} />}
        {oficial ? (
          <AccesoPortal
            nombre={oficial.name} telefono={oficial.phone} email={oficial.email} username={oficial.username} accessEnabled={oficial.accessEnabled} lastLoginAt={oficial.lastLoginAt}
            etiqueta="Respaldo de Google" rutaLogin="/login" asunto="Tu acceso para subir fotos de obra · Soluciones en arquitectura e inmobiliaria" quien="el residente" mensaje={mensajeAccesoOficial}
            dar={(u, p) => darAccesoOficial(oficial._id, u, p)} cambiar={(en) => cambiarAccesoOficial(oficial._id, en)} quitar={() => quitarAccesoOficial(oficial._id)}
          />
        ) : <p className="note">Guarda al residente para darle usuario y contraseña.</p>}
        {oficial && (
          <section className="fs">
            <header><h2>Actividad</h2><span className="mono">{oficial.fotosTotal} fotos en total</span></header>
            {suyos.length ? (
              <ul className="of-act">
                {suyos.map((a) => <li key={a._id}><b>{a.obra?.title ?? "—"}</b><span>{a.fotos.length} {a.fotos.length === 1 ? "foto" : "fotos"}{a.comentario ? ` · ${a.comentario.slice(0, 60)}${a.comentario.length > 60 ? "…" : ""}` : ""}</span><small className="mono">{fechaHora(a.createdAt)}</small></li>)}
              </ul>
            ) : <p className="note">Todavía no ha subido fotos.</p>}
          </section>
        )}
      </div>
      <div className="form-bar">
        {oficial && <button className="btn sm danger" onClick={eliminar} disabled={pendiente}>Eliminar</button>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cerrar</button>
        <button className="btn sm" onClick={guardar} disabled={pendiente}>{pendiente ? "Guardando…" : oficial ? "Guardar cambios" : "Crear residente"} <i>→</i></button>
      </div>
    </Drawer>
  );
}
