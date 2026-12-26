"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ESTADO, type Casa } from "@/data/casas";
import { money, pad } from "@/lib/format";

const CADA_MS = 6000;

/** Casas en venta en la primera pantalla: una a la vez, cambian solas y se
    detienen al pasar el mouse o al llegar con el teclado. */
export default function CasasPortada({ casas, total }: { casas: Casa[]; total: number }) {
  const [i, setI] = useState(0);
  const [quieta, setQuieta] = useState(false);
  const n = casas.length;

  useEffect(() => {
    if (n < 2 || quieta || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), CADA_MS);
    return () => clearInterval(t);
  }, [n, quieta, i]);

  if (n === 0) return null;
  return (
    <aside
      className="hv" aria-label="Casas en venta"
      onMouseEnter={() => setQuieta(true)} onMouseLeave={() => setQuieta(false)}
      onFocus={() => setQuieta(true)} onBlur={() => setQuieta(false)}
    >
      <div className="hv-top">
        <b>Casas en venta</b>
        {n > 1 && (
          <span className="hv-nav">
            <button type="button" aria-label="Casa anterior" onClick={() => setI((i - 1 + n) % n)}>←</button>
            <span className="mono" aria-hidden="true">{pad(i + 1)}/{pad(n)}</span>
            <button type="button" aria-label="Casa siguiente" onClick={() => setI((i + 1) % n)}>→</button>
          </span>
        )}
      </div>
      <div className="hv-pila">
        {casas.map((c, k) => (
          <Link key={c.slug} href={`/casas/${c.slug}`} className={`hv-casa${k === i ? " on" : ""}`} inert={k !== i}>
            <span className="hv-ph">
              <Image src={c.images[0]} alt={`${c.title}, casa en venta en Colima`} fill sizes="(max-width:900px) 34vw, 380px" />
              <span className={`badge-st ${ESTADO[c.st].cls}`}>{ESTADO[c.st].label}</span>
            </span>
            <span className="hv-tx">
              <span className="hv-n">{c.title}</span>
              <span className="hv-p">{money(c.price)} <small>MXN</small></span>
              <span className="hv-d">{c.rec} rec. · {c.ban} {c.ban === 1 ? "baño" : "baños"} · {c.m2} m²</span>
            </span>
          </Link>
        ))}
      </div>
      <a href="#venta" className="hv-todas" data-medir="ver_casas">{total === 1 ? "Ver la casa" : `Ver las ${total} casas`} <i>→</i></a>
    </aside>
  );
}
