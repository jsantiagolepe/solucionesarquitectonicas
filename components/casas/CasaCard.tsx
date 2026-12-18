import Image from "next/image";
import Link from "next/link";
import { ESTADO, casaLoc, type Casa } from "@/data/casas";
import { money } from "@/lib/format";

/** Tarjeta de una casa. Enlaza a su página propia /casas/[slug] (indexable por Google). */
export function CasaCard({ c, hidden = false, sizes }: { c: Casa; hidden?: boolean; sizes?: string }) {
  const e = ESTADO[c.st];
  return (
    <Link
      href={`/casas/${c.slug}`}
      className={`lst rv${c.feature ? " feature" : ""}${c.st === "sold" ? " sold" : ""}`}
      style={hidden ? { display: "none" } : undefined}
      data-st={c.st}
      aria-label={`${c.title}, ${e.label.toLowerCase()} en Colima`}
    >
      <div className="ph">
        <Image src={c.images[0]} alt={`${c.title}, casa en venta en Colima`} fill
          sizes={sizes ?? (c.feature ? "(max-width:700px) 100vw, 66vw" : "(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw")} />
        <span className={`badge-st ${e.cls}`}>{e.label}</span>
        {c.images.length > 1 && <span className="pics mono">{c.images.length} fotos</span>}
        {c.st === "sold" && <span className="sold-stamp"><span>Vendida</span></span>}
      </div>
      <div className="bd">
        <span className="mono loc">{casaLoc(c)}</span>
        <h3>{c.title}</h3>
        <div className="price">
          <b>{c.st === "sold" ? "—" : money(c.price)}</b>
          {c.old && <><s>{money(c.old)}</s><small>precio de preventa</small></>}
          {c.st === "disp" && <small>MXN</small>}
        </div>
        <div className="specs-row">
          <div><small>Const.</small>{c.m2} m²</div>
          <div><small>Terreno</small>{c.lote}</div>
          <div><small>Recámaras</small>{c.rec}</div>
          <div><small>Baños</small>{c.ban}</div>
        </div>
        <div className="more"><span className="mono">{c.st === "sold" ? "Ver historia" : "Ver ficha"}</span><i>→</i></div>
      </div>
    </Link>
  );
}
