"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cld } from "@/lib/cloudinary";
import { acercar, acotar, INICIO, ZOOM_CLIC, ZOOM_MAX, type Medidas, type Vista } from "@/lib/zoom";

/** Foto a pantalla completa: zoom con rueda, clic, doble toque, pellizco o botones;
    se arrastra al acercar, se desliza para cambiar y se cierra con × o Esc.
    Las flechas del teclado y los muebles virtuales los maneja la galería. */
export default function Visor({ images, title, i, go, onClose, muebles, estilos }: { images: string[]; title: string; i: number; go: (k: number) => void; onClose: () => void; muebles?: React.ReactNode; estilos?: React.ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const foto = useRef<HTMLImageElement>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<Vista>(INICIO);
  const [moviendo, setMoviendo] = useState(false);
  const vista = useRef(v);
  vista.current = v;
  const cerrar = useRef(onClose);
  cerrar.current = onClose;
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef({ x: 0, y: 0, movio: false, pellizco: false, enFoto: false });
  const toque = useRef({ t: 0, x: 0, y: 0 });
  const n = images.length;

  const poner = (nueva: Vista) => { vista.current = nueva; setV(nueva); };
  const medidas = (): Medidas => ({
    foto: { w: foto.current?.offsetWidth ?? 0, h: foto.current?.offsetHeight ?? 0 },
    caja: { w: caja.current?.clientWidth ?? 0, h: caja.current?.clientHeight ?? 0 },
  });
  const desdeCentro = (x: number, y: number) => {
    const r = caja.current!.getBoundingClientRect();
    return { x: x - r.left - r.width / 2, y: y - r.top - r.height / 2 };
  };
  const zoom = (k: number, p = { x: 0, y: 0 }) => poner(acercar(vista.current, k, p, medidas()));
  const alternar = (x: number, y: number) => zoom(vista.current.k > 1 ? 1 : ZOOM_CLIC, desdeCentro(x, y));

  useEffect(() => poner(INICIO), [i]);

  // Las fotos de al lado se van bajando para que cambien sin espera.
  useEffect(() => {
    if (n > 1) for (const k of [(i + 1) % n, (i - 1 + n) % n]) new Image().src = cld(images[k], 2560);
  }, [i, n, images]);

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const previo = html.style.overflow;
    html.style.overflow = "hidden";
    raiz.current?.querySelector<HTMLElement>(".vz-x")?.focus();

    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar.current();
      else if (e.key === "+" || e.key === "=") zoom(vista.current.k * 1.5);
      else if (e.key === "-") zoom(vista.current.k / 1.5);
      else if (e.key === "Tab") {
        const b = [...(raiz.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
        const pos = b.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey ? pos <= 0 : pos === b.length - 1) { e.preventDefault(); b[e.shiftKey ? b.length - 1 : 0]?.focus(); }
      }
    };
    const girar = () => poner(acotar(vista.current, medidas()));
    const rueda = (e: WheelEvent) => {
      e.preventDefault();
      const paso = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoom(vista.current.k * Math.exp(-paso * (e.ctrlKey ? 0.01 : 0.002)), desdeCentro(e.clientX, e.clientY));
    };
    // Pellizco en el trackpad con Safari
    let k0 = 1;
    const gInicio = (e: Event) => { e.preventDefault(); k0 = vista.current.k; };
    const gCambio = (e: Event) => {
      e.preventDefault();
      if (dedos.current.size) return; // en el iPhone ya lo atienden los punteros
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      zoom(k0 * g.scale, desdeCentro(g.clientX, g.clientY));
    };
    const el = caja.current!;
    addEventListener("keydown", tecla);
    addEventListener("resize", girar);
    // React registra la rueda como pasiva: así sí se puede evitar que baje la página.
    el.addEventListener("wheel", rueda, { passive: false });
    el.addEventListener("gesturestart", gInicio);
    el.addEventListener("gesturechange", gCambio);
    return () => {
      removeEventListener("keydown", tecla);
      removeEventListener("resize", girar);
      el.removeEventListener("wheel", rueda);
      el.removeEventListener("gesturestart", gInicio);
      el.removeEventListener("gesturechange", gCambio);
      html.style.overflow = previo;
      antes?.focus?.({ preventScroll: true });
    };
  }, []);

  function baja(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const d = dedos.current;
    if (d.size === 0) gesto.current = { x: e.clientX, y: e.clientY, movio: false, pellizco: false, enFoto: e.target === foto.current };
    d.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (d.size > 1) gesto.current.pellizco = true;
    caja.current!.setPointerCapture(e.pointerId);
    setMoviendo(true);
  }

  function mueve(e: React.PointerEvent) {
    const d = dedos.current, a = d.get(e.pointerId);
    if (!a) return;
    const b = { x: e.clientX, y: e.clientY };
    const g = gesto.current;
    if (Math.hypot(b.x - g.x, b.y - g.y) > 6) g.movio = true;
    if (d.size === 2) {
      const otro = [...d].find(([id]) => id !== e.pointerId)![1];
      const antes = Math.hypot(a.x - otro.x, a.y - otro.y), ahora = Math.hypot(b.x - otro.x, b.y - otro.y);
      const c0 = desdeCentro((a.x + otro.x) / 2, (a.y + otro.y) / 2), c1 = desdeCentro((b.x + otro.x) / 2, (b.y + otro.y) / 2);
      const w = vista.current;
      if (antes > 0) poner(acercar({ ...w, x: w.x + c1.x - c0.x, y: w.y + c1.y - c0.y }, (w.k * ahora) / antes, c1, medidas()));
    } else if (d.size === 1 && vista.current.k > 1 && g.movio) {
      const w = vista.current;
      poner(acotar({ ...w, x: w.x + b.x - a.x, y: w.y + b.y - a.y }, medidas()));
    }
    d.set(e.pointerId, b);
  }

  function sube(e: React.PointerEvent) {
    const d = dedos.current;
    if (!d.delete(e.pointerId) || d.size > 0) return;
    setMoviendo(false);
    const g = gesto.current;
    if (e.type === "pointercancel" || g.pellizco) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (g.movio) {
      if (vista.current.k === 1 && n > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
      return;
    }
    if (!g.enFoto) return onClose(); // clic en el fondo
    if (e.pointerType === "mouse") return alternar(e.clientX, e.clientY);
    const t = toque.current, ahora = Date.now();
    if (ahora - t.t < 320 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 40) { toque.current.t = 0; alternar(e.clientX, e.clientY); }
    else toque.current = { t: ahora, x: e.clientX, y: e.clientY };
  }

  return createPortal(
    <div className="vz" role="dialog" aria-modal="true" aria-label={`Fotos de ${title}`} ref={raiz}>
      <div className="vz-caja" ref={caja} onPointerDown={baja} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={sube}>
        <div
          className="vz-foto"
          style={{ transform: `translate(${v.x}px,${v.y}px) scale(${v.k})`, transition: moviendo ? "none" : undefined, cursor: v.k > 1 ? (moviendo ? "grabbing" : "grab") : "zoom-in" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={images[i]} ref={foto} src={cld(images[i], 2560)} alt={`${title} · foto ${i + 1} de ${n}`} draggable={false} />
          {muebles}
        </div>
      </div>
      {estilos}
      <span className="vz-n mono" aria-live="polite">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
      <div className="vz-b">
        <button type="button" aria-label="Alejar" disabled={v.k <= 1} onClick={() => zoom(v.k / 1.5)}>−</button>
        <button type="button" aria-label="Acercar" disabled={v.k >= ZOOM_MAX} onClick={() => zoom(v.k * 1.5)}>+</button>
        <button type="button" className="vz-x" aria-label="Cerrar" title="Cerrar (Esc)" onClick={onClose}>×</button>
      </div>
      {n > 1 && (
        <>
          <button type="button" className="vz-f p" aria-label="Foto anterior" onClick={() => go(i - 1)}>←</button>
          <button type="button" className="vz-f n" aria-label="Foto siguiente" onClick={() => go(i + 1)}>→</button>
        </>
      )}
    </div>,
    document.body,
  );
}
