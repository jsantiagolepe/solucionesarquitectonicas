import type { Casa } from "@/data/casas";
import CasasGrid from "@/components/casas/CasasGrid";
import { SaleStrip } from "@/components/casas/SaleStrip";

export function Venta({ casas }: { casas: Casa[] }) {
  return (
    <section id="venta">
      <div className="wrap">
        <div className="sec-label"><span className="mono">Casas en venta en Colima</span><span className="mono">( 03 )</span></div>
        <div className="sale-head">
          <h2 className="rv">Listas para <span className="serif">habitar.</span></h2>
          <p className="rv d1">
            También construimos casas propias y las vendemos. Las diseñamos con el mismo cuidado que una obra por
            contrato, y puedes seguir su avance en el portal desde que la apartas.
          </p>
        </div>
        <CasasGrid casas={casas} />
        <div className="sale-more">
          <p className="mono" style={{ color: "var(--mute)", fontSize: ".62rem" }}>Precios y datos de ejemplo para presentación</p>
          <a href="/casas" className="ghost-link">Ver todas las casas en venta <span>→</span></a>
        </div>
        <SaleStrip />
      </div>
    </section>
  );
}
