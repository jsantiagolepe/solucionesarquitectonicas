"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  activarIphone, actualizarTarea, asignarPuesto, borrarTarea, crearTarea, desactivarIphone, desconectarCalendario, leerTablero, type TareaForm,
} from "@/app/(portal)/admin/actions";
import { relativo } from "@/lib/obra/bitacora";
import { iniciales } from "@/lib/panel/metricas";
import { AVISO_CALENDARIO, SIGUIENTE, columna, enlaceCalendario, hoyColima, vence } from "@/lib/panel/tablero";
import { PUESTOS, ROL, TAREA_ESTADOS, type DatosTablero, type PersonaTablero, type Puesto, type ResultadoTablero, type TareaEstado, type TareaTablero } from "@/lib/panel/tipos";
import Drawer from "./Drawer";
import { Icon } from "./Icon";
import { Campo, Radios } from "./campos";
import "./tablero.css";

const CADA_MS = 60_000; // cada cuánto se ven los cambios de los demás
const HECHAS_A_LA_VISTA = 6;
const NOMBRE = Object.fromEntries(PUESTOS) as Record<Puesto, string>;
type Aviso = { ok: boolean; text: string };

function Cara({ p, nombre }: { p: PersonaTablero | null; nombre: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <span className={`tb-cara${p ? "" : " libre"}`}>{p?.img ? <img src={p.img} alt="" referrerPolicy="no-referrer" /> : iniciales(nombre)}</span>;
}

/** Panel > Tablero: las tareas del equipo en tres columnas. */
export default function Tablero({ inicial, yo, hoy: hoyInicial, cal, nueva }: { inicial: DatosTablero; yo: { id: string }; hoy: string; cal: string | null; nueva: boolean }) {
  const [datos, setDatos] = useState(inicial);
  const [hoy, setHoy] = useState(hoyInicial);
  const [aviso, setAviso] = useState<Aviso | null>(cal && Object.hasOwn(AVISO_CALENDARIO, cal) ? AVISO_CALENDARIO[cal] : null);
  const [filtro, setFiltro] = useState<Puesto | null>(null);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [equipo, setEquipo] = useState(false);
  const [calendario, setCalendario] = useState(false);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<TareaEstado | null>(null);
  const [todasHechas, setTodasHechas] = useState(false);
  const [enCurso, setEnCurso] = useState(0);
  // Solo se pinta la respuesta de lo ÚLTIMO que se pidió: si mueves dos tarjetas
  // seguidas, la respuesta de la primera no regresa la segunda a su lugar.
  const turno = useRef(0);

  const correr = useCallback(async (fn: () => Promise<ResultadoTablero>, callado = false): Promise<boolean> => {
    const n = ++turno.current;
    setEnCurso((k) => k + 1);
    let r: ResultadoTablero;
    try {
      r = await fn();
    } catch {
      r = { ok: false, message: "No se pudo conectar. Revisa tu internet." };
    }
    setEnCurso((k) => k - 1);
    if (r.tablero && n === turno.current) setDatos(r.tablero);
    if (!r.ok && !callado) setAviso({ ok: false, text: r.message });
    return r.ok;
  }, []);

  // Trae lo que movieron los demás: cada minuto y al volver a esta pestaña.
  const quieto = useRef(true);
  quieto.current = enCurso === 0 && !drag;
  useEffect(() => {
    const ver = () => {
      if (document.visibilityState !== "visible" || !quieto.current) return;
      setHoy(hoyColima()); // la pestaña se pudo quedar abierta desde ayer
      correr(leerTablero, true);
    };
    const t = setInterval(ver, CADA_MS);
    document.addEventListener("visibilitychange", ver);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", ver); };
  }, [correr]);

  useEffect(() => { if (cal) history.replaceState(null, "", "/admin"); }, [cal]);
  useEffect(() => {
    if (!aviso?.ok) return;
    const t = setTimeout(() => setAviso(null), 6000);
    return () => clearTimeout(t);
  }, [aviso]);

  function mover(id: string, estado: TareaEstado) {
    const t = datos.tareas.find((x) => x._id === id);
    if (!t || t.estado === estado) return;
    setDatos((d) => ({ ...d, tareas: d.tareas.map((x) => (x._id === id ? { ...x, estado, hechaEn: estado === "hecha" ? new Date().toISOString() : null } : x)) }));
    correr(() => actualizarTarea(id, { estado }));
  }

  const equipoVisible = datos.equipo.filter((e) => e.puesto in NOMBRE);
  const persona = (p: Puesto) => equipoVisible.find((e) => e.puesto === p)?.persona ?? null;
  // La cuenta puede traer el correo en vez del nombre (Apple no siempre lo da).
  const pidio = (t: TareaTablero) => {
    const e = equipoVisible.find((x) => x.persona && x.persona.id === t.creadaPor.id);
    return e ? NOMBRE[e.puesto] : t.creadaPor.nombre || "el equipo";
  };
  const tareas = filtro ? datos.tareas.filter((t) => t.puesto === filtro) : datos.tareas;
  const actual = abierta ? datos.tareas.find((t) => t._id === abierta) ?? null : null;
  const c = datos.calendario;

  return (
    <>
      <div className="vh">
        <div>
          <span className="mono" style={{ color: "var(--mute)" }}>Equipo</span>
          <h1>Tab<span className="serif">lero.</span></h1>
        </div>
        <div className="acts">
          {c.conectado || datos.iphone ? (
            <button className="chip-btn tb-cal on" onClick={() => setCalendario(true)}><Icon name="calendario" />Mi calendario está conectado</button>
          ) : c.disponible || datos.iphone === null ? (
            <button className="btn sm" onClick={() => setCalendario(true)}>{c.reconectar ? "Reconectar" : "Conectar"} mi calendario <i>→</i></button>
          ) : null}
          {datos.cuentas.length > 0 && <button className="chip-btn" onClick={() => setEquipo(true)}>Equipo</button>}
        </div>
      </div>

      {aviso && <div className={`tb-aviso ${aviso.ok ? "okmsg" : "errs"}`} role="status"><span>{aviso.text}</span><button onClick={() => setAviso(null)} aria-label="Cerrar aviso">×</button></div>}

      <div className="tb-equipo" role="group" aria-label="Ver las tareas de">
        {equipoVisible.map((e) => {
          const n = datos.tareas.filter((t) => t.puesto === e.puesto && t.estado !== "hecha").length;
          return (
            <button key={e.puesto} className={filtro === e.puesto ? "on" : ""} aria-pressed={filtro === e.puesto} onClick={() => setFiltro(filtro === e.puesto ? null : e.puesto)}>
              <Cara p={e.persona} nombre={NOMBRE[e.puesto]} />
              <span><b>{NOMBRE[e.puesto]}{e.persona?.id === yo.id && " (tú)"}</b><small>{ROL[e.puesto]}{!e.persona && " · todavía sin cuenta"}</small></span>
              <em title={`${n} sin terminar`}>{n}</em>
            </button>
          );
        })}
      </div>

      <Nueva puesto={filtro ?? datos.miPuesto ?? "desarrollo"} enfocar={nueva} crear={(f) => correr(() => crearTarea(f))} />

      <div className="tb-cols">
        {TAREA_ESTADOS.map(([estado, titulo]) => {
          const lista = columna(tareas, estado);
          const visibles = estado === "hecha" && !todasHechas ? lista.slice(0, HECHAS_A_LA_VISTA) : lista;
          return (
            <section
              key={estado} className={`kcol${over === estado ? " over" : ""}`} aria-label={titulo}
              onDragOver={(e) => { e.preventDefault(); setOver(estado); }}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
              onDrop={(e) => { e.preventDefault(); setOver(null); if (drag) mover(drag, estado); setDrag(null); }}
            >
              <header><b>{titulo}</b><small>{lista.length}</small></header>
              {visibles.map((t) => {
                const v = vence(t, hoy);
                return (
                  <article key={t._id} className={`kc tb-t${drag === t._id ? " drag" : ""}${estado === "hecha" ? " hecha" : ""}`} draggable onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", t._id); setDrag(t._id); }} onDragEnd={() => { setDrag(null); setOver(null); }}>
                    <button className="tb-abrir" onClick={() => setAbierta(t._id)}><b>{t.titulo}</b>{t.nota && <small>{t.nota}</small>}</button>
                    <div className="tb-pie">
                      <span className="tb-quien" title={NOMBRE[t.puesto]}>{NOMBRE[t.puesto] ? <><Cara p={persona(t.puesto)} nombre={NOMBRE[t.puesto]} />{NOMBRE[t.puesto].split(" ")[0]}</> : "Sin asignar"}</span>
                      {v && <span className={`tb-fecha ${v.tono}`} title={t.enCalendario ? "Está en su Google Calendar" : undefined}>{t.enCalendario && <Icon name="calendario" />}{v.texto}</span>}
                      <button className="chip-btn" onClick={() => mover(t._id, SIGUIENTE[estado].a)} aria-label={`${SIGUIENTE[estado].label}: ${t.titulo}`}>{SIGUIENTE[estado].label}</button>
                    </div>
                  </article>
                );
              })}
              {lista.length === 0 && <p className="tb-vacio">{estado === "pendiente" ? "Nada por hacer. Agrega una tarea arriba." : estado === "proceso" ? "Arrastra aquí lo que ya empezaste." : "Aquí se junta lo terminado."}</p>}
              {visibles.length < lista.length && <button className="tb-mas" onClick={() => setTodasHechas(true)}>Ver {lista.length - visibles.length} más</button>}
            </section>
          );
        })}
      </div>

      {actual && (
        <Editar
          key={actual._id} t={actual} pidio={pidio(actual)} conEnlace={!datos.iphone} onClose={() => setAbierta(null)}
          guardar={(cambios) => correr(() => actualizarTarea(actual._id, cambios))}
          borrar={() => correr(() => borrarTarea(actual._id))}
        />
      )}
      {calendario && <MiCalendario datos={datos} ocupado={enCurso > 0} onClose={() => setCalendario(false)} correr={correr} />}
      {equipo && <Equipo datos={datos} ocupado={enCurso > 0} onClose={() => setEquipo(false)} asignar={(p, id) => correr(() => asignarPuesto(p, id))} />}
    </>
  );
}

/** Alta rápida: escribe, elige para quién y Enter. El detalle se agrega abriendo la tarjeta. */
function Nueva({ puesto, enfocar, crear }: { puesto: Puesto; enfocar: boolean; crear: (f: TareaForm) => Promise<boolean> }) {
  const [titulo, setTitulo] = useState("");
  const [para, setPara] = useState<Puesto>(puesto);
  const [fecha, setFecha] = useState("");
  const [guardando, setGuardando] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setPara(puesto), [puesto]);
  useEffect(() => { if (enfocar) input.current?.focus(); }, [enfocar]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (titulo.trim().length < 2 || guardando) return input.current?.focus();
    setGuardando(true);
    const ok = await crear({ titulo: titulo.trim(), puesto: para, fecha });
    setGuardando(false);
    if (ok) { setTitulo(""); setFecha(""); }
    input.current?.focus();
  }

  return (
    <form className="tb-nueva" onSubmit={enviar}>
      <input ref={input} className="q" value={titulo} maxLength={140} onChange={(e) => setTitulo(e.target.value)} placeholder="¿Qué hay que hacer?" aria-label="Nueva tarea" />
      <select value={para} onChange={(e) => setPara(e.target.value as Puesto)} aria-label="Para quién">{PUESTOS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Para qué día (opcional)" title="Para qué día (opcional)" />
      <button className="btn sm" type="submit" disabled={guardando}>{guardando ? "Agregando…" : "Agregar"} <i>+</i></button>
    </form>
  );
}

function Editar({ t, pidio, conEnlace, onClose, guardar, borrar }: { t: TareaTablero; pidio: string; conEnlace: boolean; onClose: () => void; guardar: (c: Partial<TareaForm>) => Promise<boolean>; borrar: () => Promise<boolean> }) {
  const [f, setF] = useState({ titulo: t.titulo, nota: t.nota, puesto: t.puesto, estado: t.estado, fecha: t.fecha, hora: t.hora });
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(false);
  const pon = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const enlace = enlaceCalendario(f);

  async function hacer(fn: () => Promise<boolean>) {
    setOcupado(true);
    setError(false);
    if (await fn()) return onClose();
    setOcupado(false);
    setError(true);
  }

  return (
    <Drawer title="Tarea" onClose={onClose}>
      <form className="body" id="tb-editar" onSubmit={(e) => { e.preventDefault(); hacer(() => guardar({ ...f, titulo: f.titulo.trim() })); }}>
        <Campo label="Qué hay que hacer"><input value={f.titulo} required minLength={2} maxLength={140} onChange={(e) => pon("titulo", e.target.value)} /></Campo>
        <Radios label="Para" value={f.puesto} options={PUESTOS.map(([k, l]) => [k, l] as [Puesto, string])} onChange={(v) => pon("puesto", v)} />
        <Radios label="Estado" value={f.estado} options={TAREA_ESTADOS.map(([k, l]) => [k, l] as [TareaEstado, string])} onChange={(v) => pon("estado", v)} />
        <div className="fr">
          <Campo label="Fecha"><input type="date" value={f.fecha} onChange={(e) => pon("fecha", e.target.value)} /></Campo>
          <Campo label="Hora (opcional)"><input type="time" value={f.fecha ? f.hora : ""} disabled={!f.fecha} onChange={(e) => pon("hora", e.target.value)} /></Campo>
        </div>
        <Campo label="Nota"><textarea value={f.nota} maxLength={2000} onChange={(e) => pon("nota", e.target.value)} placeholder="Detalles, enlaces, medidas…" /></Campo>
        {t.enCalendario ? (
          <p className="note">Está en el Google Calendar de quien la hace; si cambias la fecha, se mueve sola.</p>
        ) : enlace && conEnlace ? (
          <a className="chip-btn tb-cal" href={enlace} target="_blank" rel="noopener"><Icon name="calendario" />Agregar a mi Google Calendar</a>
        ) : null}
        <p className="note">La pidió {pidio} · {relativo(t.createdAt)}</p>
        {error && <div className="errs" role="alert">No se pudo guardar. Revisa los datos e inténtalo otra vez.</div>}
      </form>
      <div className="form-bar">
        <button type="button" className="btn sm danger" disabled={ocupado} onClick={() => confirm(`¿Eliminar "${t.titulo}"?`) && hacer(borrar)}>Eliminar</button>
        <span className="sp" />
        <button type="submit" form="tb-editar" className="btn sm" disabled={ocupado}>{ocupado ? "Guardando…" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}

/** Dónde quiere ver sus tareas cada quien: Google Calendar o el calendario de Apple. */
function MiCalendario({ datos, ocupado, onClose, correr }: { datos: DatosTablero; ocupado: boolean; onClose: () => void; correr: (fn: () => Promise<ResultadoTablero>) => Promise<boolean> }) {
  const c = datos.calendario;
  const url = datos.iphone?.url;
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(url!);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      prompt("Copia el enlace:", url);
    }
  }
  return (
    <Drawer title="Mi calendario" onClose={onClose}>
      <div className="body">
        <p className="note">Tus tareas con fecha aparecen solas en tu calendario, con aviso. Elige el que uses en tu teléfono.</p>
        {c.disponible && (
          <section className="fs">
            <header><h2>Google Calendar</h2>{c.conectado && <span className="pill ok">Conectado</span>}{c.reconectar && <span className="pill warn">Hay que reconectar</span>}</header>
            <p className="note">{c.conectado ? <>Conectado con <b>{c.email}</b>. Los cambios se ven al momento.</> : "Para quien entra con su cuenta de Google. Los cambios se ven al momento."}</p>
            {c.conectado ? (
              <div className="chips"><button className="chip-btn bad" disabled={ocupado} onClick={() => confirm("¿Desconectar tu Google Calendar? Se quita el calendario de tareas de tu cuenta; las tareas siguen en el tablero.") && correr(desconectarCalendario)}>Desconectar</button></div>
            ) : (
              <a className="btn sm tb-ir" href="/api/panel/calendario/conectar">{c.reconectar ? "Reconectar" : "Conectar"} Google Calendar <i>→</i></a>
            )}
          </section>
        )}
        {datos.iphone !== undefined && (
          <section className="fs">
            <header><h2>iPhone, iPad y Mac</h2>{url && <span className="pill ok">Activo</span>}</header>
            {url ? (
              <>
                <p className="note">Abre esta página <b>en tu iPhone</b>, toca el botón y luego <b>Suscribirse</b>. Solo se hace una vez.</p>
                <a className="btn sm tb-ir" href={url.replace(/^https:/, "webcal:")}>Agregar a mi iPhone <i>→</i></a>
                <p className="note">El iPhone lo actualiza por su cuenta: un cambio puede tardar una hora o más en verse. El enlace es <b>privado</b>, no lo compartas: quien lo tenga puede ver tus tareas.</p>
                <div className="chips">
                  <button className="chip-btn" onClick={copiar}>{copiado ? "Copiado ✓" : "Copiar enlace"}</button>
                  <button className="chip-btn bad" disabled={ocupado} onClick={() => confirm("¿Apagar este enlace? El calendario deja de actualizarse en tu iPhone; después lo puedes borrar ahí.") && correr(desactivarIphone)}>Apagar enlace</button>
                </div>
              </>
            ) : (
              <>
                <p className="note">Para el calendario que ya trae el iPhone, aunque no tengas cuenta de Google.</p>
                <button className="btn sm tb-ir" disabled={ocupado} onClick={() => correr(activarIphone)}>{ocupado ? "Preparando…" : "Usar el calendario del iPhone"} <i>→</i></button>
              </>
            )}
          </section>
        )}
      </div>
      <div className="form-bar"><span className="sp" /><button className="btn sm line" onClick={onClose}>Cerrar</button></div>
    </Drawer>
  );
}

/** Quién ocupa cada puesto (solo el superadministrador). */
function Equipo({ datos, ocupado, onClose, asignar }: { datos: DatosTablero; ocupado: boolean; onClose: () => void; asignar: (p: Puesto, id: string | null) => void }) {
  return (
    <Drawer title="Equipo" onClose={onClose}>
      <div className="body">
        <p className="note">Elige con qué cuenta entra cada quien. Así sus tareas le llegan a su calendario.</p>
        {datos.equipo.filter((e) => e.puesto in NOMBRE).map((e) => (
          <Campo key={e.puesto} label={`${NOMBRE[e.puesto]} · ${ROL[e.puesto]}`}>
            <select value={e.persona?.id ?? ""} disabled={ocupado} onChange={(ev) => asignar(e.puesto, ev.target.value || null)}>
              <option value="">Nadie todavía</option>
              {datos.cuentas.map((c) => <option key={c.id} value={c.id}>{c.name === c.email ? c.email : `${c.name} · ${c.email}`}</option>)}
            </select>
          </Campo>
        ))}
        <p className="note">¿No aparece alguien? Que entre una vez en <b>/login</b> con su Google o su Apple y dale acceso de administrador en <a href="/admin/usuarios" style={{ textDecoration: "underline" }}>Usuarios</a>.</p>
      </div>
      <div className="form-bar"><span className="sp" /><button className="btn sm line" onClick={onClose}>Cerrar</button></div>
    </Drawer>
  );
}
