"use client";

import { useState } from "react";
import type { Casa } from "@/data/casas";
import { CasaCard } from "./CasaCard";

const FILTROS = [
  ["all", "Todas"],
  ["disp", "Disponibles"],
  ["pre", "Preventa"],
  ["sold", "Vendidas"],
] as const;

type Filtro = (typeof FILTROS)[number][0];

/** Listado de casas con filtros. Todas las tarjetas vienen en el HTML; el filtro solo las oculta. */
export default function CasasGrid({ casas }: { casas: Casa[] }) {
  const [f, setF] = useState<Filtro>("all");
  const ok = (c: Casa) => f === "all" || c.st === f || (f === "sold" && c.st === "res");
  const visibles = casas.filter(ok).length;
  const aLaVenta = casas.filter((c) => c.st === "disp" || c.st === "pre").length;
  return (
    <>
      <div className="sale-bar">
        <div className="filters" role="group" aria-label="Filtrar casas">
          {FILTROS.map(([k, l]) => (
            <button key={k} type="button" className={`chip${f === k ? " on" : ""}`} aria-pressed={f === k} onClick={() => setF(k)}>
              {l}
            </button>
          ))}
        </div>
        <span className="mono sale-count">{visibles} casas · {aLaVenta} a la venta</span>
      </div>
      <div className="listings">
        {casas.map((c) => <CasaCard key={c.slug} c={c} hidden={!ok(c)} />)}
      </div>
    </>
  );
}
