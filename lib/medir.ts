/* Estadística anónima del sitio, del lado del navegador: qué página se abrió, qué
   se tocó, qué partes de la portada se vieron y cuánto tiempo. Nada identifica a
   nadie y no se usan cookies. Va a /api/e (este mismo sitio), que le agrega la
   ciudad aproximada y lo pasa al backend (POST /visitas). Se ve en Panel >
   Estadísticas. Si cambia lo que se mide, hay que actualizar /privacidad. */

export interface Llegada {
  referente?: string; // solo el dominio
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  gclid?: boolean; // venía de un anuncio (el identificador no se guarda)
  fbclid?: boolean;
}

/* ---------- Qué se tocó ---------- */

/** Nombre de lo que se tocó, o `null` si no interesa contarlo. */
export function accionDe({ medir, href, enMenu }: { medir?: string | null; href?: string | null; enMenu?: boolean }): string | null {
  if (medir) return medir;
  if (!href) return null;
  if (href.startsWith("tel:")) return "llamada";
  if (href.startsWith("mailto:")) return "correo";
  if (enMenu) {
    if (href === "/login") return "menu_acceso";
    if (href === "/casas") return "menu_venta";
    const seccion = /^\/?#([a-z]+)$/.exec(href)?.[1];
    return seccion ? `menu_${seccion}` : null;
  }
  if (href === "/login") return "acceso";
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null; // un enlace interno: lo cuenta la página que abre
  }
  const dominio = url.hostname.replace(/^www\./, "");
  // wa.me/?text= deja elegir a quién mandarlo; wa.me/<número> nos escribe a nosotros.
  if (dominio === "wa.me") return url.pathname === "/" ? "compartir_whatsapp" : "whatsapp";
  if (dominio === "facebook.com") return url.pathname.startsWith("/sharer") ? "compartir_facebook" : "facebook";
  if (dominio === "google.com" && url.pathname.startsWith("/maps")) return "como_llegar";
  return null;
}

/** En qué parte de la página. `seccion` es el id de la sección que lo contiene. */
export function lugarDe({ enPie, enMenu, seccion, ruta }: { enPie: boolean; enMenu: boolean; seccion?: string | null; ruta: string }) {
  if (enPie) return "pie";
  if (enMenu) return "menu";
  if (ruta === "/" && seccion) return seccion;
  return ruta.startsWith("/casas/") ? "ficha" : "pagina";
}

/* ---------- De dónde llegó ---------- */

const corto = (v: string | null) => v?.replace(/\s+/g, " ").trim().slice(0, 60) || undefined;

export function llegadaDe(busqueda: string, referente: string, propio: string): Llegada {
  const p = new URLSearchParams(busqueda);
  let dominio: string | undefined;
  try {
    const url = new URL(referente);
    if (/^https?:$/.test(url.protocol) && url.hostname !== propio) dominio = url.hostname.toLowerCase();
  } catch {
    /* sin referente */
  }
  const llegada: Llegada = {
    referente: dominio,
    utmSource: corto(p.get("utm_source")),
    utmMedium: corto(p.get("utm_medium")),
    utmCampaign: corto(p.get("utm_campaign")),
    gclid: p.has("gclid") || undefined,
    fbclid: p.has("fbclid") || undefined,
  };
  return Object.fromEntries(Object.entries(llegada).filter(([, v]) => v !== undefined));
}

export const VISITA_MS = 30 * 60 * 1000;
export type LlegadaGuardada = { en: number; llegada: Llegada };

/** Quien llega de fuera estrena origen. Quien sigue navegando conserva el suyo 30
    minutos: una casa abierta en otra pestaña sigue siendo de la misma visita. */
export function elegirLlegada(nueva: Llegada, guardada: LlegadaGuardada | null, ahora: number): LlegadaGuardada {
  if (Object.keys(nueva).length === 0 && guardada && ahora >= guardada.en && ahora - guardada.en < VISITA_MS) return guardada;
  return { en: ahora, llegada: nueva };
}

/* ---------- En el navegador ---------- */

const GUARDADA = "ap_llegada";
/** La pone el panel: los equipos del estudio no cuentan como visitas. */
const EQUIPO = "ap_equipo";

/** El navegador puede tener bloqueado el almacenamiento: entonces se sigue sin él. */
const guardado = {
  leer: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  poner: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* bloqueado */ } },
};

export const marcarEquipo = () => guardado.poner(EQUIPO, "1");

/** No se mide a quien lo pide en su navegador ni al propio estudio. */
const seMide = () => {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack !== "1" && !n.globalPrivacyControl && guardado.leer(EQUIPO) !== "1";
};

// Se decide una vez por carga: al cambiar de página sin recargar la dirección pierde los UTM.
let llegada: Llegada | undefined;
function miLlegada(): Llegada {
  if (llegada) return llegada;
  let previa: LlegadaGuardada | null = null;
  try {
    const v = JSON.parse(guardado.leer(GUARDADA) ?? "null");
    if (typeof v?.en === "number" && v.llegada && typeof v.llegada === "object") previa = v;
  } catch {
    /* dato viejo o dañado */
  }
  const elegida = elegirLlegada(llegadaDe(location.search, document.referrer, location.hostname), previa, Date.now());
  guardado.poner(GUARDADA, JSON.stringify(elegida));
  return (llegada = elegida.llegada);
}

function enviar(registro: object) {
  const cuerpo = JSON.stringify(registro);
  // sendBeacon sale aunque la página se esté cerrando (al tocar WhatsApp, por ejemplo).
  if (navigator.sendBeacon?.("/api/e", new Blob([cuerpo], { type: "application/json" }))) return;
  void fetch("/api/e", { method: "POST", headers: { "content-type": "application/json" }, body: cuerpo, keepalive: true }).catch(() => {});
}

const tactil = () => navigator.maxTouchPoints > 1;

export function medirAccion(accion: string, lugar: string) {
  if (seMide()) enviar({ tipo: "clic", ruta: location.pathname, accion, lugar, tactil: tactil(), ...miLlegada() });
}

/** Un solo oído para todos los clics del sitio. */
export function medirClic(objetivo: Element) {
  const el = objetivo.closest("[data-medir],a[href]");
  if (!el) return;
  const enMenu = !!el.closest("header nav,.mobile-menu");
  const accion = accionDe({ medir: el.getAttribute("data-medir"), href: el.getAttribute("href"), enMenu });
  if (accion) medirAccion(accion, lugarDe({ enPie: !!el.closest("footer"), enMenu, seccion: el.closest("main section[id]")?.id, ruta: location.pathname }));
}

/** Cuenta la página y, al salir, cuánto tiempo estuvo a la vista y qué partes de
    la portada se vieron. Regresa la función que la cierra. */
export function medirPagina(ruta: string): () => void {
  if (!seMide() || !globalThis.crypto?.randomUUID) return () => {};
  const clave = crypto.randomUUID();
  enviar({ tipo: "vista", clave, ruta, tactil: tactil(), ...miLlegada() });

  let segundos = 0;
  let desde = document.hidden ? 0 : performance.now();
  const pausar = () => {
    if (desde) segundos += (performance.now() - desde) / 1000;
    desde = 0;
  };

  // Vista = quedó al centro de la pantalla más de un segundo (pasar de largo no cuenta).
  const secciones = new Set<string>();
  const esperas = new Map<string, number>();
  const io = new IntersectionObserver(
    (entradas) => entradas.forEach(({ target: { id }, isIntersecting }) => {
      clearTimeout(esperas.get(id));
      if (isIntersecting) esperas.set(id, window.setTimeout(() => secciones.add(id), 1000));
    }),
    { rootMargin: "-45% 0px -45% 0px" },
  );
  if (ruta === "/") document.querySelectorAll("main section[id]:not(#inicio)").forEach((s) => io.observe(s));

  const cerrar = () => {
    pausar();
    const s = Math.min(3600, Math.round(segundos));
    if (s > 0) enviar({ tipo: "lectura", clave, segundos: s, secciones: [...secciones] });
  };
  // En el celular casi nunca se "cierra" una página: se esconde. Si regresa, sigue contando.
  const cambia = () => { if (document.hidden) cerrar(); else desde = performance.now(); };
  document.addEventListener("visibilitychange", cambia);

  return () => {
    document.removeEventListener("visibilitychange", cambia);
    io.disconnect();
    esperas.forEach((t) => clearTimeout(t));
    if (desde) cerrar();
  };
}
