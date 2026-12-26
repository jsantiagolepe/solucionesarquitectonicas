"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Visor from "./Visor";

/** Galería de la ficha de una casa: foto grande, flechas, miniaturas, teclado y deslizar en celular.
    Al tocar la foto se abre a pantalla completa (Visor). */
export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  const [grande, setGrande] = useState(false);
  const n = images.length;
  const go = (k: number) => setI((k + n) % n);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((v) => (v + 1) % n);
      if (e.key === "ArrowLeft") setI((v) => (v - 1 + n) % n);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [n]);

  const tx = useRef(0);
  return (
    <div className="gal">
      <div
        className="f-main"
        onTouchStart={(e) => { tx.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - tx.current; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1)); }}
      >
        {images.map((src, k) => (
          <Image key={src} src={src} alt={`${title} · foto ${k + 1} de ${n}`} fill priority={k === 0}
            sizes="(max-width:900px) 92vw, 54vw" className={k === i ? "on" : ""} />
        ))}
        <button className="gal-ver" type="button" data-medir="foto_grande" aria-label="Ver la foto a pantalla completa" onClick={() => setGrande(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" /></svg>
        </button>
        {n > 1 && (
          <>
            <button className="nv p" type="button" aria-label="Foto anterior" onClick={() => go(i - 1)}>←</button>
            <button className="nv n" type="button" aria-label="Foto siguiente" onClick={() => go(i + 1)}>→</button>
            <span className="gal-count mono">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="f-th">
          {images.map((src, k) => (
            <button key={src} type="button" className={k === i ? "on" : ""} aria-label={`Ver foto ${k + 1}`} onClick={() => setI(k)}>
              <Image src={src} alt="" width={172} height={124} sizes="86px" />
            </button>
          ))}
        </div>
      )}
      {grande && <Visor images={images} title={title} i={i} go={go} onClose={() => setGrande(false)} />}
    </div>
  );
}
