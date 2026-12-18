"use client";

import { useState } from "react";
import { money } from "@/lib/format";

const TASA = 0.105; // tasa anual de referencia

/** Simulador de crédito hipotecario (pago fijo mensual). */
export default function MortgageCalc({ price }: { price: number }) {
  const [eng, setEng] = useState(20);
  const [yrs, setYrs] = useState(20);
  const P = price * (1 - eng / 100);
  const r = TASA / 12, n = yrs * 12;
  const mensual = (P * r) / (1 - Math.pow(1 + r, -n));
  return (
    <div className="calc">
      <span className="mono" style={{ opacity: 0.55 }}>Simulador de crédito</span>
      <h4>¿Cuánto pagarías al mes?</h4>
      <label className="mono" htmlFor="cEng">Enganche <b>{eng}% · {money(Math.round(price * eng / 100))}</b></label>
      <input type="range" id="cEng" min={10} max={50} step={5} value={eng} onChange={(e) => setEng(+e.target.value)} />
      <span className="mono lbl">Plazo</span>
      <div className="seg" role="group" aria-label="Plazo del crédito">
        {[10, 15, 20].map((y) => (
          <button key={y} type="button" className={yrs === y ? "on" : ""} aria-pressed={yrs === y} onClick={() => setYrs(y)}>{y} años</button>
        ))}
      </div>
      <div className="out">
        <div><span className="mono" style={{ opacity: 0.55 }}>Mensualidad estimada</span><br /><b>{money(Math.round(mensual))}</b></div>
        <span className="mono" style={{ opacity: 0.55 }}>Crédito {money(Math.round(P))}</span>
      </div>
      <small className="note">Cálculo de referencia con tasa anual fija de 10.5%. No incluye seguros ni comisiones; tu banco o institución da la cifra final.</small>
    </div>
  );
}
