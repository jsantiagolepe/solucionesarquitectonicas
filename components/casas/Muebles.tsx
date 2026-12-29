"use client";

import { useRef, useState } from "react";
import { cld } from "@/lib/cloudinary";
import "./muebles.css";

type Fase = "cargando" | "poniendo" | "listo" | "quitando";
interface Estado { src: string | null; fase: Fase; x: number; abajo: string | null }

/** Los muebles sobre la foto vacía: una línea cruza la foto y los va poniendo.
    Al terminar, la línea se arrastra para comparar. Va dentro de una caja con
    `position: relative` que mide lo mismo que la foto. `src` null los quita. */
export default function Muebles({ src, alt, sizes, onError }: { src: string | null; alt: string; sizes: string; onError?: () => void }) {
  const [s, setS] = useState<Estado>({ src: null, fase: "listo", x: 0, abajo: null });
  const caja = useRef<HTMLDivElement>(null);
  const arrastra = useRef(false);

  // Cambió el estilo elegido: el anterior se queda debajo mientras pasa la línea.
  if (src !== s.src && !(src === null && s.fase === "quitando")) {
    if (src) setS({ src, fase: "cargando", x: 0, abajo: s.fase === "listo" && s.x > 50 ? s.src : null });
    else setS(s.fase === "listo" && s.x > 0 ? { ...s, fase: "quitando", abajo: null } : { src: null, fase: "listo", x: 0, abajo: null });
  }
  if (!s.src) return null;

  const mover = (x: number) => setS((v) => ({ ...v, x: Math.min(100, Math.max(0, x)) }));
  const seguir = (e: React.PointerEvent) => {
    const r = caja.current!.getBoundingClientRect();
    mover(((e.clientX - r.left) / r.width) * 100);
  };
  const terminar = () => setS((v) => (v.fase === "quitando" ? { src: null, fase: "listo", x: 0, abajo: null } : { ...v, fase: "listo", x: 100, abajo: null }));
  const foto = (u: string) => ({ src: cld(u, 1600), srcSet: `${cld(u, 800)} 800w, ${cld(u, 1600)} 1600w, ${cld(u, 2560)} 2560w`, sizes });
  const parar = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div
      ref={caja}
      className="mb"
      data-fase={s.fase}
      data-orilla={s.x < 3 || s.x > 97 ? "" : undefined}
      style={{ "--mb-x": `${s.x}%` } as React.CSSProperties}
      onAnimationEnd={(e) => e.target === e.currentTarget && terminar()}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {s.abajo && <img {...foto(s.abajo)} alt="" draggable={false} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={s.src} {...foto(s.src)} alt={alt} draggable={false} className="mb-foto"
        onLoad={() => setS((v) => (v.fase === "cargando" ? { ...v, fase: "poniendo" } : v))}
        onError={() => { setS({ src: null, fase: "listo", x: 0, abajo: null }); onError?.(); }} />
      {s.fase === "cargando" && <span className="mb-espera" role="status">Acomodando muebles…</span>}
      <span className="mb-nota">Muebles virtuales · no incluidos</span>
      <div
        className="mb-linea"
        onMouseDown={(e) => e.preventDefault()} // si no, el navegador arrastra la imagen de abajo
        onTouchStart={parar}
        onTouchEnd={parar}
        onPointerDown={(e) => { parar(e); if (s.fase !== "listo") return; arrastra.current = true; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (!arrastra.current) return; parar(e); seguir(e); }}
        onPointerUp={(e) => { parar(e); arrastra.current = false; }}
        onPointerCancel={() => { arrastra.current = false; }}
      >
        <button
          type="button" role="slider" className="mb-mango" aria-label="Comparar la foto vacía con la amueblada" title="Arrastra para comparar"
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(s.x)} aria-valuetext={`${Math.round(s.x)} % con muebles`}
          onKeyDown={(e) => {
            const paso = { ArrowLeft: s.x - 5, ArrowRight: s.x + 5, Home: 0, End: 100 }[e.key];
            if (paso === undefined) return;
            e.preventDefault();
            parar(e); // las flechas también cambian de foto
            if (s.fase === "listo") mover(paso);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
