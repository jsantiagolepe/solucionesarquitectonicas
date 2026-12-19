"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { LOGO_D } from "@/components/Logo";

type Modo = "cliente" | "oficial" | "admin";

const SL: Record<Modo, { img: string; cap: string }[]> = {
  cliente: [{ img: "/img/casa-cochera.webp", cap: "Portal de clientes" }, { img: "/img/piedra-3.webp", cap: "Interiores en obra" }, { img: "/img/verde-2.webp", cap: "Obra terminada" }],
  oficial: [{ img: "/img/avance-escalera.webp", cap: "Fotos de avance" }, { img: "/img/avance-plafon.webp", cap: "Bitácora de obra" }, { img: "/img/obra-1.webp", cap: "Cada semana, en sitio" }],
  admin: [{ img: "/img/plano-planta-baja.webp", cap: "Panel del estudio" }, { img: "/img/verde-1.webp", cap: "Obras en curso" }, { img: "/img/obra-2.webp", cap: "Casas en venta" }],
};
const TXT: Record<Modo, { v: [string, string]; h: [string, string]; p: string }> = {
  cliente: { v: ["Tu casa,", "en tiempo real."], h: ["Bienvenido", "de vuelta."], p: "Consulta el avance de tu obra, tus planos y tus pagos desde un solo lugar." },
  oficial: { v: ["Cada semana,", "en la obra."], h: ["Oficial", "de obra."], p: "Sube las fotos de avance de tus obras desde el celular; el cliente las ve al momento." },
  admin: { v: ["El estudio,", "bajo control."], h: ["Panel del", "estudio."], p: "Obras, modelos, casas en venta, clientes y la página web en un mismo tablero." },
};
const ERRORES: Record<string, string> = {
  sesion: "Tu sesión terminó. Vuelve a entrar con Google.",
  acceso: "Tu cuenta ya no tiene acceso al panel.",
  cliente: "Tu sesión terminó o tu acceso cambió. Vuelve a entrar con tu usuario y contraseña.",
  oficial: "Tu sesión terminó o tu acceso cambió. Vuelve a entrar con tu usuario y contraseña.",
};

declare global {
  interface Window {
    google?: { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void; disableAutoSelect: () => void } } };
  }
}

function Logo({ className, draw }: { className?: string; draw?: boolean }) {
  return (
    <svg className={className} viewBox="260 430 750 490" aria-hidden="true">
      <path className="logo-path" d={LOGO_D} pathLength={draw ? 1 : undefined} />
    </svg>
  );
}

/** /login: "Soy cliente" (usuario y contraseña que da el estudio) y
    "Administrador" con Google. El backend verifica y da la sesión; esta página
    no decide nada. */
export default function LoginView({ googleClientId, conSesion, conCliente, conOficial = false, error }: { googleClientId: string | null; conSesion: boolean; conCliente: boolean; conOficial?: boolean; error: string | null }) {
  const [modo, setModo] = useState<Modo>("cliente");
  const [idx, setIdx] = useState(0);
  const [go, setGo] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [gsiListo, setGsiListo] = useState(false);
  const [msg, setMsg] = useState<string | null>(error && error !== "cliente" && error !== "oficial" ? ERRORES[error] ?? null : null);
  const [enviando, setEnviando] = useState(false);
  const [cMsg, setCMsg] = useState<string | null>(error === "cliente" ? ERRORES.cliente : null);
  const [cEnviando, setCEnviando] = useState(false);
  const [oMsg, setOMsg] = useState<string | null>(error === "oficial" ? ERRORES.oficial : null);
  const [oEnviando, setOEnviando] = useState(false);
  const [verPass, setVerPass] = useState(false);
  const btn = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.hash === "#oficial" || error === "oficial") setModo("oficial");
    else if (location.hash === "#admin" || (error && error !== "cliente")) setModo("admin");
  }, [error]);
  useEffect(() => {
    setIdx(0);
    const t = setInterval(() => setIdx((i) => (i + 1) % SL[modo].length), 5200);
    return () => clearInterval(t);
  }, [modo]);

  const entrar = useCallback(async (resp: { credential?: string }) => {
    if (!resp.credential) return;
    setEnviando(true);
    setMsg(null);
    try {
      const res = await fetch("/api/auth/google", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ credential: resp.credential }) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) throw new Error(body.message || "No se pudo iniciar sesión.");
      setGo("Cargando panel…");
      // Carga completa: el panel tiene su propia hoja de estilos.
      setTimeout(() => { location.href = "/admin"; }, 1400);
    } catch (e) {
      setMsg((e as Error).message);
      setEnviando(false);
    }
  }, []);

  // Pinta el botón de Google cuando la librería cargó y la pestaña está visible.
  useEffect(() => {
    if (!gsiListo || modo !== "admin" || !googleClientId || !btn.current || !window.google) return;
    window.google.accounts.id.initialize({ client_id: googleClientId, callback: entrar, ux_mode: "popup", auto_select: false, cancel_on_tap_outside: true });
    btn.current.innerHTML = "";
    window.google.accounts.id.renderButton(btn.current, { theme: "filled_black", size: "large", shape: "pill", text: "signin_with", logo_alignment: "left", width: Math.min(380, btn.current.offsetWidth || 340), locale: "es-419" });
  }, [gsiListo, modo, googleClientId, entrar]);

  // Cliente y oficial entran igual (usuario y contraseña que da el estudio);
  // cada uno a su ruta, que guarda la sesión en su propia cookie.
  const entrarConUsuario = (ruta: string, destino: string, aviso: string, setM: (m: string | null) => void, setE: (v: boolean) => void) =>
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const username = String(fd.get("username") ?? "").trim().toLowerCase();
      const password = String(fd.get("password") ?? "");
      if (!username || !password) { setM("Escribe tu usuario y tu contraseña."); return; }
      setE(true);
      setM(null);
      try {
        const res = await fetch(ruta, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username, password }) });
        const body = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
        if (!res.ok || !body.ok) throw new Error(body.message || "No se pudo iniciar sesión.");
        setGo(aviso);
        setTimeout(() => { location.href = destino; }, 1200);
      } catch (err) {
        setM((err as Error).message);
        setE(false);
      }
    };
  const entrarCliente = entrarConUsuario("/api/cliente/login", "/cliente", "Abriendo tu obra…", setCMsg, setCEnviando);
  const entrarOficial = entrarConUsuario("/api/oficial/login", "/oficial", "Abriendo tus obras…", setOMsg, setOEnviando);

  const t = TXT[modo];
  return (
    <>
      {googleClientId && <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setGsiListo(true)} />}
      <div className="split">
        <aside className="visual">
          <div id="slides">
            {SL[modo].map((s, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <div key={s.img} className={`sl${i === idx ? " on" : ""}`}><img src={s.img} alt="" /></div>
            ))}
          </div>
          <svg className="geo" viewBox="0 0 900 900" preserveAspectRatio="none" aria-hidden="true">
            {[[420, 40, 880, 20], [420, 40, 700, 360], [880, 20, 700, 360], [600, 0, 900, 300], [640, 520, 900, 480], [640, 520, 900, 760]].map(([a, b, c, d], k) => <line key={k} x1={a} y1={b} x2={c} y2={d} pathLength={1} />)}
          </svg>
          <div className="axes" aria-hidden="true"><span>A</span><span>B</span><span>C</span><span>D</span></div>
          <div className="v-top">
            <a href="/" className="brand" aria-label="Volver al inicio">
              <Logo /><span className="bar" /><span className="txt"><b>Soluciones</b>en arquitectura<span className="inm">e inmobiliaria</span></span>
            </a>
            <a href="/" className="back mono">← Sitio</a>
          </div>
          <div className="v-bot">
            <h1>{t.v[0]} <span className="serif">{t.v[1]}</span></h1>
            <div className="v-meta">
              <span className="mono">{SL[modo][idx]?.cap}</span>
              <div className="dots">{SL[modo].map((s, i) => <i key={s.img} className={i === idx ? "on" : ""} />)}</div>
            </div>
          </div>
        </aside>
        <main className="panel">
          <div className="box">
            <Logo className="mark" draw />
            <h2>{t.h[0]} <span className="serif">{t.h[1]}</span></h2>
            <p>{t.p}</p>
            <div className={`seg tres${modo === "admin" ? " admin" : modo === "oficial" ? " oficial" : ""}`} role="tablist">
              <span className="knob" />
              <button className={modo === "cliente" ? "on" : ""} role="tab" aria-selected={modo === "cliente"} onClick={() => setModo("cliente")}>
                <svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9H3z" /><path d="M9 20v-6h6v6" /></svg>Cliente
              </button>
              <button className={modo === "oficial" ? "on" : ""} role="tab" aria-selected={modo === "oficial"} onClick={() => setModo("oficial")}>
                <svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v12H4z" /><circle cx="12" cy="13.5" r="3.5" /></svg>Oficial
              </button>
              <button className={modo === "admin" ? "on" : ""} role="tab" aria-selected={modo === "admin"} onClick={() => setModo("admin")}>
                <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>Admin
              </button>
            </div>
            <div className="forms">
              <form className={modo === "cliente" ? "" : "off left"} onSubmit={entrarCliente} noValidate>
                {conCliente && <div className="g-wrap"><div className="g-ok"><span>Ya tienes una sesión abierta.</span><a href="/cliente">Ver mi obra →</a></div></div>}
                <div className="field"><label className="mono" htmlFor="c1">Usuario</label><input id="c1" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="El que te dio el estudio" /></div>
                <div className="field"><label className="mono" htmlFor="c2">Contraseña <button type="button" className="ver" onClick={() => setVerPass((v) => !v)}>{verPass ? "Ocultar" : "Mostrar"}</button></label><input id="c2" name="password" type={verPass ? "text" : "password"} autoComplete="current-password" /></div>
                {cMsg && <div className="g-wrap"><div className="g-err" role="alert">{cMsg}</div></div>}
                <div className="row">
                  <span className="check" style={{ opacity: 0.7 }}>Sesión de 30 días en este navegador</span>
                  <a href="#" className="forgot" onClick={(e) => { e.preventDefault(); setToast("Pídele al estudio una contraseña nueva por WhatsApp"); setTimeout(() => setToast(null), 2800); }}>¿Olvidaste tu contraseña?</a>
                </div>
                <button className="btn submit" type="submit" disabled={cEnviando}>{cEnviando ? "Verificando…" : "Entrar a mi obra"} <i>→</i></button>
              </form>
              <form className={modo === "oficial" ? "" : modo === "admin" ? "off left" : "off"} onSubmit={entrarOficial} noValidate>
                {conOficial && <div className="g-wrap"><div className="g-ok"><span>Ya tienes una sesión abierta.</span><a href="/oficial">Ver mis obras →</a></div></div>}
                <div className="field"><label className="mono" htmlFor="o1">Usuario</label><input id="o1" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="El que te dio el estudio" /></div>
                <div className="field"><label className="mono" htmlFor="o2">Contraseña <button type="button" className="ver" onClick={() => setVerPass((v) => !v)}>{verPass ? "Ocultar" : "Mostrar"}</button></label><input id="o2" name="password" type={verPass ? "text" : "password"} autoComplete="current-password" /></div>
                {oMsg && <div className="g-wrap"><div className="g-err" role="alert">{oMsg}</div></div>}
                <div className="row">
                  <span className="check" style={{ opacity: 0.7 }}>Sesión de 30 días en este celular</span>
                  <a href="#" className="forgot" onClick={(e) => { e.preventDefault(); setToast("Pídele al estudio una contraseña nueva"); setTimeout(() => setToast(null), 2800); }}>¿Olvidaste tu contraseña?</a>
                </div>
                <button className="btn submit" type="submit" disabled={oEnviando}>{oEnviando ? "Verificando…" : "Entrar a mis obras"} <i>→</i></button>
              </form>
              <form className={modo === "admin" ? "" : "off"} onSubmit={(e) => e.preventDefault()}>
                <div className="g-wrap">
                  {conSesion && <div className="g-ok"><span>Ya tienes una sesión abierta.</span><a href="/admin">Entrar al panel →</a></div>}
                  {googleClientId ? (
                    <>
                      <div className="g-btn" ref={btn} aria-busy={!gsiListo}>{!gsiListo && <span className="g-load">Cargando Google…</span>}</div>
                      {enviando && <span className="g-load">Verificando tu cuenta…</span>}
                    </>
                  ) : (
                    <div className="g-err">No se pudo conectar con el servidor para el acceso. Inténtalo en un momento.</div>
                  )}
                  {msg && <div className="g-err" role="alert">{msg}</div>}
                  <p className="g-note">Entra con la cuenta de Google que te dio de alta el estudio. El servidor revisa que tengas acceso; si es tu primera vez y no te han dado acceso, pídeselo a un administrador.</p>
                </div>
              </form>
            </div>
            <div className="hint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ flexShrink: 0, marginTop: 2 }}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.5" /></svg>
              {modo === "cliente"
                ? <span><b>Portal del cliente.</b> Tu usuario y contraseña te los da el estudio. ¿Solo quieres conocerlo? <a href="/cliente/demo" style={{ textDecoration: "underline" }}>Ve la demostración</a>.</span>
                : modo === "oficial"
                ? <span><b>Oficiales de obra.</b> Entra desde tu celular en la obra: elige la obra, toma las fotos y súbelas. Queda registrada la hora de cada foto.</span>
                : <span><b>Acceso real.</b> Solo administradores del estudio. La sesión dura 7 días en este navegador.</span>}
            </div>
          </div>
          <div className="foot mono"><span>© {new Date().getFullYear()} aP</span><span>Conexión segura</span></div>
        </main>
      </div>
      <div id="go" className={go ? "on" : ""}>
        <div className="in"><Logo draw /><p>{go}</p><div className="bar"><i /></div></div>
      </div>
      <div className={`toast${toast ? " on" : ""}`}>{toast}</div>
    </>
  );
}
