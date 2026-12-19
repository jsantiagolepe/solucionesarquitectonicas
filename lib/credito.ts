/* Simulador de crédito hipotecario: pago fijo mensual (amortización francesa). */
export const TASA_ANUAL = 0.105; // tasa de referencia

export function mensualidad(precio: number, enganchePct: number, anios: number, tasaAnual = TASA_ANUAL) {
  const enganche = Math.round((precio * enganchePct) / 100);
  const credito = Math.max(0, precio - enganche);
  const n = Math.max(1, Math.round(anios * 12));
  const r = tasaAnual / 12;
  const mensual = r === 0 ? credito / n : (credito * r) / (1 - Math.pow(1 + r, -n));
  return { enganche, credito, mensual: Math.round(mensual) };
}
