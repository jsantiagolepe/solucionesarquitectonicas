"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { anotarPublicado, borrarMultimedia, desconectarDrive, guardarMultimedia, quitarPublicacion } from "@/app/(portal)/admin/actions";
import {
  AVISO_DRIVE, ESTADO, FILTROS, MAX_TEXTO, POSTS_URL, REDES, REELS_URL, TIPOS, clavePost, cuando, deTipo, dia, diaDe, nombreRed, ordenar, peso, postsQueFaltan, reelsQueFaltan, textoCompleto, textoRepetido, ultimoPost,
  type DatosMultimedia, type DriveEstado, type Filtro, type FiltroTipo, type Multimedia, type PostHecho, type Red, type ReelHecho,
} from "@/lib/panel/multimedia";
import { medir, subirMultimedia, type Medido } from "@/lib/panel/subir-multimedia";
import Drawer from "./Drawer";
import { Icon } from "./Icon";
import PalabrasClave from "./PalabrasClave";
import { Campo, Errores, Radios, Toggle } from "./campos";
import { Kpi, PageHead, Vacio } from "./ui";
import { useAccion } from "./useAccion";
import "./multimedia.css";

type Aviso = { ok: boolean; text: string };
const Contacto = createContext(""); // WhatsApp y página: van al final de cada texto
const mini = (id: string) => `/api/panel/multimedia/${id}/mini`;
const archivo = (id: string) => `/api/panel/multimedia/${id}/archivo`;
const duracion = (s: number) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;

/** Estudio > Multimedia: los reels e imágenes para redes, su texto y qué se ha publicado. */
export default function MultimediaBoard({ datos, superadmin, aviso: inicial }: { datos: DatosMultimedia; superadmin: boolean; aviso: string | null }) {
  const { drive, lista, siguiente, hoy } = datos;
  const [aviso, setAviso] = useState<Aviso | null>(inicial && Object.hasOwn(AVISO_DRIVE, inicial) ? AVISO_DRIVE[inicial] : null);
  const [tipo, setTipo] = useState<FiltroTipo>("todo");
  const [filtro, setFiltro] = useState<Filtro>("todo");
  const [abierta, setAbierta] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [palabras, setPalabras] = useState(false);

  // El aviso de Google llega en la dirección: se quita para que no salga otra vez al recargar.
  useEffect(() => { if (inicial) history.replaceState(null, "", "/admin/multimedia"); }, [inicial]);

  const cuenta = (e: Filtro, de = lista) => (e === "todo" ? de.length : de.filter((m) => m.estado === e).length);
  const delTipo = useMemo(() => deTipo(lista, tipo), [lista, tipo]);
  const visibles = useMemo(() => ordenar(filtro === "todo" ? delTipo : delTipo.filter((m) => m.estado === filtro)), [delTipo, filtro]);
  const actual = lista.find((m) => m._id === abierta);
  const sigue = lista.find((m) => m._id === siguiente);
  const subir = drive.conectado && <button className="btn sm" onClick={() => setSubiendo(true)}>Subir reel o imagen <i>+</i></button>;

  return (
    <Contacto value={datos.contacto ?? ""}>
      <PageHead title="Multimedia" serif="para redes." sub="Tus reels e imágenes, con su texto y lo que ya se publicó.">
        <button className="btn sm line" onClick={() => setPalabras(true)}>Palabras clave</button>
        {subir}
      </PageHead>
      {aviso && (
        <div className={`mm-aviso ${aviso.ok ? "ok" : "bad"}`} role="status">
          {aviso.text}<button onClick={() => setAviso(null)} aria-label="Cerrar aviso">×</button>
        </div>
      )}
      <Drive drive={drive} superadmin={superadmin} avisar={setAviso} />
      {drive.conectado && <TraerReels lista={lista} hoy={hoy} avisar={setAviso} />}

      {lista.length > 0 && (
        <>
          <div className="grid kpis mm-k">
            <Kpi dark label="Listos" value={cuenta("listo")} sub={sigue ? <>Sigue: {sigue.titulo}</> : "Marca alguno como listo"} />
            <Kpi label="Enviados" value={cuenta("enviado")} sub="Te llegaron y falta publicarlos" />
            <Kpi label="Publicados" value={cuenta("publicado")} sub="En total" />
            <Kpi label="Borradores" value={cuenta("borrador")} sub="Falta tu visto bueno" />
          </div>
          <div className="mm-fs">
            <nav className="mm-tipos" aria-label="Ver posts o reels">
              {TIPOS.map(([t, nombre]) => (
                <button key={t} className={tipo === t ? "on" : ""} aria-pressed={tipo === t} onClick={() => setTipo(t)}>{nombre} <em>{deTipo(lista, t).length}</em></button>
              ))}
            </nav>
            <nav className="seg mm-f" aria-label="Filtrar por estado">
              {FILTROS.filter(([f]) => f !== "error" || cuenta("error")).map(([f, nombre]) => (
                <button key={f} className={filtro === f ? "on" : ""} aria-pressed={filtro === f} onClick={() => setFiltro(f)}>{nombre} <em>{cuenta(f, delTipo)}</em></button>
              ))}
            </nav>
          </div>
          {visibles.length === 0 ? <Vacio title="Nada por aquí" text={`No hay ${tipo === "reel" ? "reels" : tipo === "imagen" ? "posts" : "contenido"} con ese estado.`} /> : (
            <div className="mm-g">{visibles.map((m) => <Tarjeta key={m._id} m={m} hoy={hoy} siguiente={siguiente} abrir={() => setAbierta(m._id)} />)}</div>
          )}
        </>
      )}

      {drive.conectado && lista.length === 0 && (
        <Vacio title="Todavía no hay nada" text="Sube tu primer reel, o trae los 30 posts que ya están hechos.">{subir}</Vacio>
      )}
      {drive.conectado && <TraerPosts lista={lista} avisar={setAviso} />}

      {palabras && <PalabrasClave hoy={hoy} onClose={() => setPalabras(false)} />}
      {subiendo && <Subir lista={lista} onClose={() => setSubiendo(false)} avisar={setAviso} />}
      {actual && <Detalle key={actual._id} m={actual} lista={lista} hoy={hoy} siguiente={siguiente} onClose={() => setAbierta(null)} avisar={setAviso} />}
    </Contacto>
  );
}

/** Dónde se guardan los archivos: conectar, abrir la carpeta y cuánto espacio queda. */
function Drive({ drive, superadmin, avisar }: { drive: DriveEstado; superadmin: boolean; avisar: (a: Aviso | null) => void }) {
  const { pendiente, correr } = useAccion();
  const conectar = superadmin && drive.disponible && <a className="btn sm" href="/api/panel/drive/conectar">{drive.reconectar ? "Volver a conectar" : "Conectar Google Drive"} <i>→</i></a>;
  if (!drive.conectado) {
    return (
      <div className="card mm-conecta">
        <div>
          <h3>{drive.reconectar ? "Hay que volver a conectar Google Drive" : "Conecta el Google Drive del negocio"}</h3>
          <p>
            {drive.reconectar
              ? <>Los archivos siguen en la cuenta <b>{drive.email}</b>. Conecta esa misma para poder subir y ver contenido.</>
              : "Ahí se guardan los videos y las imágenes. Al conectarlo se crean dos carpetas: “Por publicar” y “Publicados”. La página solo puede ver lo que ella misma suba, no el resto de tu Drive."}
          </p>
          {!superadmin && <p>Lo conecta el administrador principal.</p>}
          {superadmin && !drive.disponible && <p className="bad">Falta configurar la conexión con Google en el servidor.</p>}
        </div>
        {conectar}
      </div>
    );
  }
  const { usado, total } = drive.espacio ?? { usado: 0, total: null };
  return (
    <div className="mm-drive">
      <span><i className="on" /> Google Drive: <b>{drive.email}</b></span>
      {drive.espacio && <span>{peso(usado)}{total ? ` de ${peso(total)} usados` : " usados"}</span>}
      {drive.carpeta && <a href={drive.carpeta} target="_blank" rel="noopener">Abrir la carpeta</a>}
      {superadmin && (
        <button disabled={pendiente} onClick={() => confirm("¿Desconectar Google Drive? Tus archivos se quedan ahí, pero no podrás verlos ni subir desde el panel hasta volver a conectarlo.") && correr(desconectarDrive, (r) => avisar({ ok: r.ok, text: r.message }))}>
          Desconectar
        </button>
      )}
    </div>
  );
}

function Foto({ m }: { m: Multimedia }) {
  const [falta, setFalta] = useState(false);
  if (falta) return <span className="mm-sin"><Icon name="multimedia" /></span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={mini(m._id)} alt="" loading="lazy" onError={() => setFalta(true)} />;
}

function Copiar({ m, className = "chip-btn" }: { m: { texto: string; hashtags: string }; className?: string }) {
  const texto = textoCompleto(m, useContext(Contacto));
  const [dice, setDice] = useState("Copiar texto");
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setDice("Copiado");
    } catch {
      setDice("No se pudo copiar");
    }
    setTimeout(() => setDice("Copiar texto"), 2000);
  }
  return <button type="button" className={className} onClick={copiar} disabled={!texto}>{dice}</button>;
}

function Tarjeta({ m, hoy, siguiente, abrir }: { m: Multimedia; hoy: string; siguiente: string | null; abrir: () => void }) {
  return (
    <article className={`card mm-t${m.estado === "publicado" ? " ya" : ""}`}>
      <button className="mm-ph" onClick={abrir} aria-label={`Abrir ${m.titulo}`}>
        <Foto m={m} />
        {m.tipo === "reel" && <span className="mm-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 6 10 6-10 6z" /></svg></span>}
      </button>
      <div className="mm-bd">
        <div className="mm-et">
          <span className={`pill ${ESTADO[m.estado].tono}`}>{ESTADO[m.estado].nombre}</span>
          <small>{m.tipo === "reel" ? `Reel${m.segundos ? ` ${duracion(m.segundos)}` : ""}` : "Post"}</small>
        </div>
        <h3>{m.titulo}</h3>
        <p>{cuando(m, hoy, siguiente)}</p>
        <div className="mm-act"><Copiar m={m} /><button className="chip-btn mm-abrir" onClick={abrir}>Abrir</button></div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- textos */

interface Textos { titulo: string; texto: string; hashtags: string; fecha: string }

function CamposTexto({ f, set, igual }: { f: Textos; set: (k: keyof Textos, v: string) => void; igual?: Multimedia }) {
  const contacto = useContext(Contacto);
  const largo = textoCompleto(f, contacto).length;
  return (
    <>
      <Campo label="Título (solo para reconocerlo)"><input value={f.titulo} maxLength={120} onChange={(e) => set("titulo", e.target.value)} placeholder="¿Ya tienes terreno? Construimos tu casa." /></Campo>
      <Campo label="Texto de la publicación" hint={largo > MAX_TEXTO ? `Son ${largo} letras con tu contacto y los hashtags: el máximo es ${MAX_TEXTO}.` : contacto ? "Al copiarlo o enviarlo se agregan solos tu WhatsApp, tu página y los hashtags." : undefined}>
        <textarea rows={8} value={f.texto} onChange={(e) => set("texto", e.target.value)} />
      </Campo>
      {igual && <p className="mm-igual" role="status">Es el mismo texto de “{igual.titulo}”. Cámbiale al menos la primera línea, para no repetirlo.</p>}
      <Campo label="Hashtags"><input value={f.hashtags} maxLength={400} onChange={(e) => set("hashtags", e.target.value)} placeholder="#SolucionesEnArquitectura #ArquitectosColima" /></Campo>
      <Campo label="Día para publicarlo (opcional)" hint="Sin fecha, sale cuando le toque su turno."><input type="date" value={f.fecha} onChange={(e) => set("fecha", e.target.value)} /></Campo>
    </>
  );
}

/* ---------------------------------------------------------------- subir */

function Subir({ lista, onClose, avisar }: { lista: Multimedia[]; onClose: () => void; avisar: (a: Aviso) => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [medido, setMedido] = useState<Medido | null>(null);
  const [f, setF] = useState<Textos>({ titulo: "", texto: "", hashtags: "", fecha: "" });
  const [listo, setListo] = useState(true);
  const [errores, setErrores] = useState<string[]>([]);
  const [leyendo, setLeyendo] = useState(false);
  const [parte, setParte] = useState<number | null>(null);
  const [over, setOver] = useState(false);
  const set = (k: keyof Textos, v: string) => setF((x) => ({ ...x, [k]: v }));
  const conTexto = lista.filter((m) => m.texto).sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));

  useEffect(() => () => { if (medido) URL.revokeObjectURL(medido.url); }, [medido]);

  async function elegir(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setErrores([]);
    setLeyendo(true);
    try {
      setMedido(await medir(file));
    } catch (e) {
      setErrores([(e as Error).message]);
    } finally {
      setLeyendo(false);
    }
  }

  async function guardar() {
    const mal = [!medido && "Elige el video o la imagen.", f.titulo.trim().length < 2 && "Ponle un título para reconocerlo.", listo && !f.texto.trim() && "Escribe el texto, o quítale “Listo para publicar”."].filter(Boolean) as string[];
    setErrores(mal);
    if (mal.length || !medido) return;
    setParte(0);
    try {
      const message = await subirMultimedia(medido, { ...f, listo }, setParte);
      avisar({ ok: true, text: `“${f.titulo.trim()}”: ${message.toLowerCase()}.` });
      router.refresh();
      onClose();
    } catch (e) {
      setErrores([(e as Error).message]);
      setParte(null);
    }
  }

  const ocupado = parte !== null;
  return (
    <Drawer title="Subir reel o imagen" onClose={() => { if (!ocupado || confirm("Se está subiendo el archivo. ¿Cancelar?")) onClose(); }}>
      <div className="body">
        <Errores errores={errores} />
        {medido ? (
          <div className="mm-previa">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {medido.tipo === "reel" ? <video src={medido.url} controls playsInline muted /> : <img src={medido.url} alt="" />}
            <div>
              <b>{medido.tipo === "reel" ? "Reel" : "Imagen"}</b>
              <small>{[medido.ancho ? `${medido.ancho} × ${medido.alto}` : "", medido.segundos ? duracion(medido.segundos) : "", peso(medido.archivo.size)].filter(Boolean).join(" · ")}</small>
              {medido.tipo === "reel" && medido.ancho > 0 && medido.ancho >= medido.alto && <small className="warn">Este video es horizontal: los reels van verticales.</small>}
              <button type="button" className="chip-btn" disabled={ocupado} onClick={() => input.current?.click()}>Cambiar</button>
            </div>
          </div>
        ) : (
          <button type="button" className={`drop mm-drop${over ? " over" : ""}`} onClick={() => input.current?.click()} disabled={leyendo}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); elegir(e.dataTransfer.files); }}>
            <Icon name="subir" />{leyendo ? "Leyendo el archivo…" : "Elige el video o la imagen"}<small>o arrástralo aquí · MP4, MOV, JPG o PNG</small>
          </button>
        )}
        <input ref={input} type="file" hidden accept="video/mp4,video/quicktime,image/*,.heic,.heif,.mov" onChange={(e) => { elegir(e.target.files); e.target.value = ""; }} />
        {conTexto.length > 0 && (
          <Campo label="Partir del texto de un post (opcional)" hint="Cámbiale algo después: que no quede idéntico.">
            <select value="" onChange={(e) => { const m = lista.find((x) => x._id === e.target.value); if (m) setF((x) => ({ ...x, titulo: m.titulo, texto: m.texto, hashtags: m.hashtags })); }}>
              <option value="">Elige uno para copiar su texto…</option>
              {conTexto.map((m) => <option key={m._id} value={m._id}>{m.titulo}</option>)}
            </select>
          </Campo>
        )}
        <CamposTexto f={f} set={set} igual={textoRepetido(f.texto, lista)} />
        <Toggle checked={listo} onChange={setListo} label={listo ? "Listo para publicar" : "Borrador: no se publica hasta que lo apruebes"} />
      </div>
      <div className="form-bar">
        {ocupado && <span className="mm-sube" role="status"><i style={{ width: `${Math.round(parte * 100)}%` }} />{parte < 1 ? `Subiendo ${Math.round(parte * 100)} %` : "Revisando que llegó completo…"}</span>}
        <span className="sp" />
        <button className="btn sm line" onClick={onClose} disabled={ocupado}>Cancelar</button>
        <button className="btn sm" onClick={guardar} disabled={ocupado || leyendo}>{ocupado ? "Subiendo…" : "Subir"} <i>↑</i></button>
      </div>
    </Drawer>
  );
}

/* --------------------------------------------------------------- detalle */

function Detalle({ m, lista, hoy, siguiente, onClose, avisar }: { m: Multimedia; lista: Multimedia[]; hoy: string; siguiente: string | null; onClose: () => void; avisar: (a: Aviso) => void }) {
  const [f, setF] = useState<Textos>({ titulo: m.titulo, texto: m.texto, hashtags: m.hashtags, fecha: m.fecha });
  const [errores, setErrores] = useState<string[]>([]);
  const { pendiente, correr } = useAccion();
  const set = (k: keyof Textos, v: string) => setF((x) => ({ ...x, [k]: v }));
  const porAprobar = ["borrador", "listo", "error"].includes(m.estado);
  const [estado, setEstado] = useState<"borrador" | "listo">(m.estado === "listo" ? "listo" : "borrador");
  const cambio = (Object.keys(f) as (keyof Textos)[]).some((k) => f[k] !== m[k]) || (porAprobar && estado !== (m.estado === "listo" ? "listo" : "borrador"));
  const [pub, setPub] = useState<Anotacion | null>(null); // lo que se está anotando en "Ya lo publiqué"
  const fin = (cerrar: boolean) => (r: { ok: boolean; message: string }) => {
    setErrores(r.ok ? [] : [r.message]);
    if (r.ok && cerrar) { avisar({ ok: true, text: r.message + (/[.!]$/.test(r.message) ? "" : ".") }); onClose(); }
  };
  // Un solo botón guarda todo: lo que se cambió del texto y la publicación que se esté anotando.
  async function guardar() {
    if (cambio) {
      const r = await guardarMultimedia(m._id, { ...f, ...(porAprobar ? { estado } : {}) });
      if (!r.ok || !pub) return r;
    }
    const enlace = pub!.enlace.trim();
    return anotarPublicado(m._id, { ...pub!, enlace: enlace && !/^https?:\/\//i.test(enlace) ? `https://${enlace}` : enlace });
  }
  return (
    <Drawer title={m.titulo} onClose={onClose}>
      <div className="body">
        <div className="mm-previa g">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {m.tipo === "reel" ? <video src={archivo(m._id)} poster={mini(m._id)} controls playsInline preload="none" /> : <a href={archivo(m._id)} target="_blank" rel="noopener"><img src={archivo(m._id)} alt={m.titulo} /></a>}
          <div>
            <span className={`pill ${ESTADO[m.estado].tono}`}>{ESTADO[m.estado].nombre}</span>
            <b>{cuando(m, hoy, siguiente)}</b>
            <small>{[m.ancho ? `${m.ancho} × ${m.alto}` : "", m.segundos ? duracion(m.segundos) : "", peso(m.bytes)].filter(Boolean).join(" · ")}</small>
            <small>Subido {m.subidoPor ? `por ${m.subidoPor} ` : ""}el {diaDe(m.createdAt, hoy)}</small>
            <Copiar m={f} />
            <a className="chip-btn" href={`${archivo(m._id)}?descargar`} download>Descargar</a>
          </div>
        </div>

        <Publicaciones m={m} hoy={hoy} ocupado={pendiente} pub={pub} setPub={setPub} quitar={(id) => correr(() => quitarPublicacion(m._id, id), fin(false))} />

        {porAprobar && <Radios label="¿Se puede publicar?" value={estado} onChange={setEstado} options={[["listo", "Listo para publicar"], ["borrador", "Todavía no (borrador)"]]} />}
        <CamposTexto f={f} set={set} igual={textoRepetido(f.texto, lista, m._id)} />
        <Errores errores={errores} />
      </div>
      <div className="form-bar">
        <button className="btn sm danger" disabled={pendiente} onClick={() => confirm(`¿Borrar “${m.titulo}”? En Drive queda 30 días en la papelera, pero su texto y su historial se pierden aquí.`) && correr(() => borrarMultimedia(m._id), fin(true))}>Borrar</button>
        <span className="sp" />
        <button className="btn sm line" onClick={onClose}>Cerrar</button>
        <button className="btn sm" disabled={pendiente || (!cambio && !pub) || pub?.fecha === ""} onClick={() => correr(guardar, fin(true))}>{pendiente ? "Guardando…" : pub ? "Guardar publicación" : "Guardar"} <i>→</i></button>
      </div>
    </Drawer>
  );
}

interface Anotacion { red: Red; fecha: string; enlace: string }

/** Dónde y cuándo se publicó, y anotar una publicación hecha a mano (la guarda el botón de abajo). */
function Publicaciones({ m, hoy, ocupado, pub, setPub, quitar }: { m: Multimedia; hoy: string; ocupado: boolean; pub: Anotacion | null; setPub: (p: Anotacion | null) => void; quitar: (id: string) => void }) {
  return (
    <div className="mm-pub">
      <header><span className="mono">Publicaciones</span>{pub ? <button className="chip-btn" onClick={() => setPub(null)}>Cancelar</button> : <button className="chip-btn" onClick={() => setPub({ red: "facebook", fecha: hoy, enlace: "" })}>Ya lo publiqué</button>}</header>
      {m.publicaciones.length === 0 && !pub && <p>Todavía no se ha publicado.</p>}
      {m.publicaciones.length > 0 && (
        <ul>
          {m.publicaciones.map((p) => (
            <li key={p._id}>
              <span><b>{nombreRed(p.red)}</b><small>{diaDe(p.fecha, hoy)}{p.por ? ` · ${p.por}` : ""}</small></span>
              {/^https?:\/\//.test(p.enlace) && <a href={p.enlace} target="_blank" rel="noopener">Ver</a>}
              <button disabled={ocupado} aria-label={`Quitar ${nombreRed(p.red)} del historial`} title="Quitar del historial" onClick={() => confirm("¿Quitar esta publicación del historial? En la red no se borra nada.") && quitar(p._id)}>×</button>
            </li>
          ))}
        </ul>
      )}
      {pub && (
        <div className="mm-anota">
          <Radios label="¿Dónde?" value={pub.red} onChange={(red) => setPub({ ...pub, red })} options={REDES} />
          <div className="fr">
            <Campo label="¿Qué día?"><input type="date" value={pub.fecha} max={hoy} onChange={(e) => setPub({ ...pub, fecha: e.target.value })} /></Campo>
            <Campo label="Enlace (opcional)"><input inputMode="url" value={pub.enlace} onChange={(e) => setPub({ ...pub, enlace: e.target.value })} placeholder="https://www.facebook.com/…" /></Campo>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------- reels que dejó hechos Claude */

const DESCARTADOS = "mm-reels-descartados"; // solo en este navegador
const leerDescartados = (): string[] => { try { const x = JSON.parse(localStorage.getItem(DESCARTADOS) ?? "[]"); return Array.isArray(x) ? x : []; } catch { return []; } };

function TraerReels({ lista, hoy, avisar }: { lista: Multimedia[]; hoy: string; avisar: (a: Aviso) => void }) {
  const router = useRouter();
  const [hay, setHay] = useState<ReelHecho[]>([]);
  const [va, setVa] = useState<{ n: number; de: number; parte: number } | null>(null);

  // El índice puede ir por delante de los videos: solo se ofrecen los que ya están arriba.
  useEffect(() => {
    let vivo = true;
    (async () => {
      const res = await fetch(REELS_URL, { cache: "no-cache" });
      const faltan = res.ok ? reelsQueFaltan(await res.json(), lista, leerDescartados()) : [];
      const estan = await Promise.all(faltan.map(async (r) => {
        const v = await fetch(r.url, { method: "HEAD", cache: "no-cache" });
        const bytes = Number(v.headers.get("content-length"));
        return v.ok && !(bytes && lista.some((m) => m.bytes === bytes)); // si pesa igual, ya lo subieron a mano
      }));
      if (vivo) setHay(faltan.filter((_, i) => estan[i]));
    })().catch(() => {}); // sin internet a GitHub, simplemente no se ofrece nada
    return () => { vivo = false; };
  }, [lista]);

  if (!hay.length) return null;
  const varios = hay.length > 1;

  async function traer() {
    let n = 0;
    try {
      for (const r of hay) {
        setVa({ n, de: hay.length, parte: 0 });
        const v = await fetch(r.url);
        if (!v.ok) throw new Error(`No se pudo bajar “${r.titulo}”.`);
        const medido = await medir(new File([await v.blob()], r.url.split("/").at(-1)!, { type: /\.mov$/i.test(r.url) ? "video/quicktime" : "video/mp4" }));
        URL.revokeObjectURL(medido.url);
        await subirMultimedia(medido, { titulo: r.titulo, texto: r.texto, hashtags: r.hashtags, fecha: r.fecha, listo: true, clave: r.clave }, (parte) => setVa({ n, de: hay.length, parte }));
        n++;
      }
      avisar({ ok: true, text: n === 1 ? "Listo: se guardó el reel en Drive, con su texto y su fecha." : `Listo: se guardaron ${n} reels en Drive, con su texto y su fecha.` });
    } catch (e) {
      avisar({ ok: false, text: `${n ? `Se guardaron ${n}. ` : ""}${(e as Error).message} Vuelve a tocar el botón para seguir con los que faltan.` });
    }
    setVa(null);
    router.refresh();
  }

  function descartar() {
    if (!confirm(varios ? "¿Quitar estos reels de la lista? No se guardarán en Multimedia." : "¿Quitar este reel de la lista? No se guardará en Multimedia.")) return;
    try { localStorage.setItem(DESCARTADOS, JSON.stringify([...leerDescartados(), ...hay.map((r) => r.clave)])); } catch { /* sin almacenamiento: vuelve a salir al recargar */ }
    setHay([]);
  }

  return (
    <div className="card mm-conecta">
      <div>
        <h3>{va ? `Guardando ${va.n + 1} de ${va.de}…` : varios ? `Hay ${hay.length} reels nuevos hechos por Claude` : "Hay un reel nuevo hecho por Claude"}</h3>
        {va ? <p>No cierres esta página hasta que termine.</p> : (
          <ul className="mm-nuevos">{hay.map((r) => <li key={r.clave}><a href={r.url} target="_blank" rel="noopener">{r.titulo}</a>{r.fecha && <small>{dia(r.fecha, hoy)}</small>}</li>)}</ul>
        )}
        {va && <span className="mm-barra"><i style={{ width: `${((va.n + va.parte) / va.de) * 100}%` }} /></span>}
      </div>
      {!va && <div className="mm-act"><button className="btn sm" onClick={traer}>{varios ? "Traer los reels" : "Traer el reel"} <i>↓</i></button><button className="btn sm line" onClick={descartar}>{varios ? "No los quiero" : "No lo quiero"}</button></div>}
    </div>
  );
}

/* -------------------------------------------------- los 30 posts ya hechos */

function TraerPosts({ lista, avisar }: { lista: Multimedia[]; avisar: (a: Aviso) => void }) {
  const router = useRouter();
  const [va, setVa] = useState<{ n: number; de: number } | null>(null);
  const ya = ultimoPost(lista);
  if (!va && ya >= 30) return null;

  async function traer() {
    let n = 0;
    setVa({ n: 0, de: 30 - ya });
    try {
      const faltan = postsQueFaltan((await (await fetch(POSTS_URL)).json()) as PostHecho[], lista);
      setVa({ n: 0, de: faltan.length });
      for (const p of faltan) {
        const foto = await fetch(p.imagen);
        if (!foto.ok) throw new Error(`No se pudo leer la imagen del post ${p.numero}.`);
        const clave = clavePost(p.numero);
        const medido = await medir(new File([await foto.blob()], `${clave}.jpg`, { type: "image/jpeg" }));
        URL.revokeObjectURL(medido.url);
        await subirMultimedia(medido, { titulo: p.titulo, texto: p.texto, hashtags: p.hashtags, fecha: "", listo: true, clave });
        setVa({ n: ++n, de: faltan.length });
      }
      avisar({ ok: true, text: `Listo: se guardaron ${n} posts en Drive.` });
    } catch (e) {
      avisar({ ok: false, text: `${n ? `Se guardaron ${n}. ` : ""}${(e as Error).message} Vuelve a tocar el botón y sigue donde se quedó.` });
    }
    setVa(null);
    router.refresh();
  }

  return (
    <div className="card mm-conecta mm-posts">
      <div>
        <h3>{va ? `Guardando ${Math.min(va.n + 1, va.de)} de ${va.de}…` : ya ? `Te quedaste en el post ${ya} de 30` : "Trae los 30 posts que ya están hechos"}</h3>
        <p>{va ? "No cierres esta página hasta que termine." : "Son las imágenes que te llegan por correo, con su texto y sus hashtags. Se guardan en tu Drive y quedan como listas."}</p>
        {va && <span className="mm-barra"><i style={{ width: `${(va.n / va.de) * 100}%` }} /></span>}
      </div>
      {!va && <button className="btn sm line" onClick={traer}>Traer los posts <i>↓</i></button>}
    </div>
  );
}
