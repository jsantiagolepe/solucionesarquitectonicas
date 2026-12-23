"use client";

import { useEffect, useRef, useState } from "react";

/** Botón "Compartir": abre la opción de Facebook o WhatsApp. */
export default function Compartir({ url, texto }: { url: string; texto: string }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setAbierto(false); caja.current?.querySelector("button")?.focus(); } };
    addEventListener("pointerdown", fuera);
    addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", fuera); removeEventListener("keydown", esc); };
  }, [abierto]);

  const opciones = [
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`],
    ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${texto}\n${url}`)}`],
  ];
  return (
    <div className="comp" ref={caja}>
      <button type="button" className="alt" aria-expanded={abierto} aria-controls="compartir-en" onClick={() => setAbierto((a) => !a)}>
        Compartir
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v8h14v-8" /></svg>
      </button>
      {abierto && (
        <div className="comp-m" id="compartir-en">
          <span className="mono">Compartir en</span>
          {opciones.map(([nombre, href]) => <a key={nombre} href={href} target="_blank" rel="noopener" onClick={() => setAbierto(false)}>{nombre} <i>↗</i></a>)}
        </div>
      )}
    </div>
  );
}
