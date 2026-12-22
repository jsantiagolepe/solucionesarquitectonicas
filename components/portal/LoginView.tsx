"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { LOGO_D } from "@/components/Logo";
import { waLink } from "@/data/site";

const SL = [
  { img: "/img/casa-cochera.webp", cap: "Portal de clientes" },
  { img: "/img/avance-escalera.webp", cap: "Fotos de avance en obra" },
  { img: "/img/plano-planta-baja.webp", cap: "Panel del estudio" },
  { img: "/img/verde-2.webp", cap: "Obra terminada" },
];
const ERRORES: Record<string, string> = {
  sesion: "Tu sesión terminó. Vuelve a entrar.",
  acceso: "Tu cuenta ya no tiene acceso al panel.",
  cliente: "Tu sesión terminó o tu acceso cambió. Vuelve a entrar.",
  oficial: "Tu sesión terminó o tu acceso cambió. Vuelve a entrar.",
};
const AVISO: Record<string, string> = { admin: "Cargando el panel…", oficial: "Abriendo tus obras…", cliente: "Abriendo tu obra…" };

declare global {
  interface Window {
    AppleID?: { auth: { init: (o: object) => void } };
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

type Respuesta = { ok?: boolean; destino?: string; tipo?: string; message?: string; pendiente?: boolean; email?: string | null };

// Botón oficial de Apple (lo pinta su propia librería en #appleid-signin).
const APPLE_JS = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/es_MX/appleid.auth.js";
type AppleOk = { authorization?: { id_token?: string; state?: string }; user?: { name?: { firstName?: string; lastName?: string } } };

/** /login: una sola entrada para todos. Con Google o con Apple; el backend
    reconoce la cuenta y la manda al panel, al portal de oficiales o al del
    cliente. Si aún no tiene acceso, queda registrada y se le pide que lo
    solicite. Respaldo: usuario y contraseña que da el estudio. */
export default function LoginView({ googleClientId, appleClientId, sesiones, error }: { googleClientId: string | null; appleClientId: string | null; sesiones: { admin: boolean; oficial: boolean; cliente: boolean }; error: string | null }) {
  const [idx, setIdx] = useState(0);
  const [go, setGo] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [gsiListo, setGsiListo] = useState(false);
  const [appleListo, setAppleListo] = useState(false);
  const [msg, setMsg] = useState<string | null>(error ? ERRORES[error] ?? null : null);
  const [pendiente, setPendiente] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [conPassword, setConPassword] = useState(false);
  const [pMsg, setPMsg] = useState<string | null>(null);
  const [pEnviando, setPEnviando] = useState(false);
  const [verPass, setVerPass] = useState(false);
  const btn = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % SL.length), 5200);
    return () => clearInterval(t);
  }, []);

  const resultado = useCallback((body: Respuesta, ok: boolean, setM: (m: string | null) => void) => {
    if (ok && body.ok && body.destino) {
      setGo(AVISO[body.tipo ?? ""] ?? "Entrando…");
      // Carga completa: cada portal tiene su propia hoja de estilos.
      setTimeout(() => { location.href = body.destino!; }, 1200);
      return true;
    }
    if (body.pendiente) {
      setPendiente(body.email ?? "tu cuenta");
      setM(null);
      return false;
    }
    setM(body.message || "No se pudo iniciar sesión.");
    return false;
  }, []);

  const entrarCon = useCallback(async (via: "google" | "apple", cuerpo: Record<string, string>) => {
    setEnviando(true);
    setMsg(null);
    setPendiente(null);
    try {
      const res = await fetch(`/api/auth/${via}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
      const body = (await res.json().catch(() => ({}))) as Respuesta;
      if (!resultado(body, res.ok, setMsg)) setEnviando(false);
    } catch {
      setMsg("No se pudo conectar. Revisa tu internet e inténtalo de nuevo.");
      setEnviando(false);
    }
  }, [resultado]);
  const entrarGoogle = useCallback((resp: { credential?: string }) => {
    if (resp.credential) entrarCon("google", { credential: resp.credential });
  }, [entrarCon]);

  // Apple: su librería pinta el botón y avisa con eventos. `state` confirma que
  // la respuesta es de esta misma página.
  useEffect(() => {
    if (!appleListo || !appleClientId || !window.AppleID) return;
    const state = crypto.randomUUID();
    window.AppleID.auth.init({ clientId: appleClientId, scope: "name email", redirectURI: `${location.origin}/login`, state, usePopup: true });
    const bien = (e: Event) => {
      const d = (e as CustomEvent<AppleOk>).detail;
      if (!d?.authorization?.id_token || d.authorization.state !== state) return setMsg("Apple no completó el inicio de sesión. Inténtalo de nuevo.");
      const nombre = [d.user?.name?.firstName, d.user?.name?.lastName].filter(Boolean).join(" ");
      entrarCon("apple", { identityToken: d.authorization.id_token, ...(nombre ? { nombre } : {}) });
    };
    const mal = (e: Event) => {
      const error = (e as CustomEvent<{ error?: string }>).detail?.error;
      if (error !== "popup_closed_by_user" && error !== "user_cancelled_authorize") setMsg("No se pudo abrir Apple. Inténtalo de nuevo o entra de otra forma.");
    };
    document.addEventListener("AppleIDSignInOnSuccess", bien);
    document.addEventListener("AppleIDSignInOnFailure", mal);
    return () => { document.removeEventListener("AppleIDSignInOnSuccess", bien); document.removeEventListener("AppleIDSignInOnFailure", mal); };
  }, [appleListo, appleClientId, entrarCon]);

  // Pinta el botón de Google cuando la librería cargó.
  useEffect(() => {
    if (!gsiListo || !googleClientId || !btn.current || !window.google) return;
    window.google.accounts.id.initialize({ client_id: googleClientId, callback: entrarGoogle, ux_mode: "popup", auto_select: false, cancel_on_tap_outside: true });
    btn.current.innerHTML = "";
    window.google.accounts.id.renderButton(btn.current, { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", logo_alignment: "left", width: Math.min(375, btn.current.offsetWidth || 340), locale: "es-419" });
  }, [gsiListo, googleClientId, entrarGoogle]);

  async function entrarPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const username = String(fd.get("username") ?? "").trim().toLowerCase();
    const password = String(fd.get("password") ?? "");
    if (!username || !password) { setPMsg("Escribe tu usuario y tu contraseña."); return; }
    setPEnviando(true);
    setPMsg(null);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username, password }) });
      const body = (await res.json().catch(() => ({}))) as Respuesta;
      if (!resultado(body, res.ok, setPMsg)) setPEnviando(false);
    } catch {
      setPMsg("No se pudo conectar. Revisa tu internet e inténtalo de nuevo.");
      setPEnviando(false);
    }
  }

  const abiertas = ([["admin", "/admin", "Panel del estudio"], ["oficial", "/oficial", "Mis obras (oficial)"], ["cliente", "/cliente", "Mi obra"]] as const).filter(([k]) => sesiones[k]);

  return (
    <>
      {googleClientId && <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setGsiListo(true)} />}
      {appleClientId && <Script src={APPLE_JS} strategy="afterInteractive" onReady={() => setAppleListo(true)} />}
      <div className="split">
        <aside className="visual">
          <div id="slides">
            {SL.map((s, i) => (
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
            <h1>Tu obra, <span className="serif">en tiempo real.</span></h1>
            <div className="v-meta">
              <span className="mono">{SL[idx]?.cap}</span>
              <div className="dots">{SL.map((s, i) => <i key={s.img} className={i === idx ? "on" : ""} />)}</div>
            </div>
          </div>
        </aside>
        <main className="panel">
          <div className="box">
            <Logo className="mark" draw />
            <h2>Bienve<span className="serif">nido.</span></h2>
            <p>Entra con tu cuenta de Google{appleClientId ? " o de Apple" : ""}. Según el acceso que te dio el estudio, entrarás a tu obra, a tus obras como oficial o al panel.</p>

            <div className="g-wrap">
              {abiertas.map(([k, href, label]) => <div key={k} className="g-ok"><span>Ya tienes una sesión abierta.</span><a href={href}>{label} →</a></div>)}
              {googleClientId ? (
                <>
                  <div className="g-btn" ref={btn} aria-busy={!gsiListo}>{!gsiListo && <span className="g-load">Cargando Google…</span>}</div>
                  {enviando && <span className="g-load">Verificando tu cuenta…</span>}
                </>
              ) : !appleClientId && (
                <div className="g-err">No se pudo conectar con el servidor para el acceso con Google. Inténtalo en un momento o entra con tu usuario.</div>
              )}
              {appleClientId && <div className="a-btn" id="appleid-signin" data-mode="center-align" data-type="continue" data-color="black" data-border="false" data-border-radius="50" data-width="100%" data-height="44" />}
              {!googleClientId && enviando && <span className="g-load">Verificando tu cuenta…</span>}
              {pendiente && (
                <div className="g-pend" role="status">
                  <b>Tu cuenta quedó registrada.</b>
                  <span>{pendiente} todavía no tiene acceso. Pide al estudio que te lo dé (como cliente, oficial o administrador); en cuanto lo haga, vuelve aquí y entra igual que hoy.</span>
                  <a className="btn ghost sm" href={waLink(`Hola, ya me registré en el portal de aP Soluciones con ${pendiente}. ¿Me das acceso?`)} target="_blank" rel="noopener">Pedir acceso por WhatsApp <i>↗</i></a>
                </div>
              )}
              {msg && <div className="g-err" role="alert">{msg}</div>}
            </div>

            <div className="alt">
              <span>o</span>
            </div>
            {!conPassword ? (
              <button type="button" className="alt-btn" onClick={() => setConPassword(true)}>Entrar con usuario y contraseña</button>
            ) : (
              <form className="pw" onSubmit={entrarPassword} noValidate>
                <div className="field"><label className="mono" htmlFor="u1">Usuario</label><input id="u1" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="El que te dio el estudio" autoFocus /></div>
                <div className="field"><label className="mono" htmlFor="u2">Contraseña <button type="button" className="ver" onClick={() => setVerPass((v) => !v)}>{verPass ? "Ocultar" : "Mostrar"}</button></label><input id="u2" name="password" type={verPass ? "text" : "password"} autoComplete="current-password" /></div>
                {pMsg && <div className="g-wrap"><div className="g-err" role="alert">{pMsg}</div></div>}
                <div className="row">
                  <span className="check" style={{ opacity: 0.7 }}>Para cuando no puedes usar lo de arriba</span>
                  <a href="#" className="forgot" onClick={(e) => { e.preventDefault(); setToast("Pídele al estudio una contraseña nueva"); setTimeout(() => setToast(null), 2800); }}>¿La olvidaste?</a>
                </div>
                <button className="btn submit" type="submit" disabled={pEnviando}>{pEnviando ? "Verificando…" : "Entrar"} <i>→</i></button>
              </form>
            )}

            <div className="hint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ flexShrink: 0, marginTop: 2 }}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.5" /></svg>
              <span><b>¿Primera vez?</b> Entra con Google{appleClientId ? " o Apple" : ""}: tu cuenta queda registrada y el estudio te da acceso. ¿Solo quieres conocer el portal? <a href="/cliente/demo" style={{ textDecoration: "underline" }}>Ve la demostración</a>.</span>
            </div>
          </div>
          <div className="foot mono"><span>© {new Date().getFullYear()} aP</span><span><a href="/privacidad">Privacidad</a> · <a href="/terminos">Términos</a></span></div>
        </main>
      </div>
      <div id="go" className={go ? "on" : ""}>
        <div className="in"><Logo draw /><p>{go}</p><div className="bar"><i /></div></div>
      </div>
      <div className={`toast${toast ? " on" : ""}`}>{toast}</div>
    </>
  );
}
