"use client";

import { useState } from "react";
import { money } from "@/lib/format";
import { mensualidad } from "@/lib/credito";

/** Simulador de crédito hipotecario (pago fijo mensual). */
export default function MortgageCalc({ price }: { price: number }) {
  const [eng, setEng] = useState(20);
  const [yrs, setYrs] = useState(20);
  const { enganche, credito, mensual } = mensualidad(price, eng, yrs);
  return (
    <div className="calc">
      <span className="mono" style={{ opacity: 0.55 }}>Simulador de crédito</span>
      <h4>¿Cuánto pagarías al mes?</h4>
      <label className="mono" htmlFor="cEng">Enganche <b>{eng}% · {money(enganche)}</b></label>
      <input type="range" id="cEng" min={10} max={50} step={5} value={eng} onChange={(e) => setEng(+e.target.value)} />
      <span className="mono lbl">Plazo</span>
      <div className="seg" role="group" aria-label="Plazo del crédito">
        {[10, 15, 20].map((y) => (
          <button key={y} type="button" className={yrs === y ? "on" : ""} aria-pressed={yrs === y} onClick={() => setYrs(y)}>{y} años</button>
        ))}
      </div>
      <div className="out">
        <div><span className="mono" style={{ opacity: 0.55 }}>Mensualidad estimada</span><br /><b>{money(mensual)}</b></div>
        <span className="mono" style={{ opacity: 0.55 }}>Crédito {money(credito)}</span>
      </div>
      <small className="note">Cálculo de referencia con tasa anual fija de 10.5%. No incluye seguros ni comisiones; tu banco o institución da la cifra final.</small>
    </div>
  );
}
