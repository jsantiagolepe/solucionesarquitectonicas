import Link from "next/link";
import { cld } from "@/lib/cloudinary";
import { Icon, type IconKey } from "./Icon";

/** Encabezado de cada pantalla (título con la cursiva de la marca). */
export function PageHead({ kicker, title, serif, sub, children }: { kicker?: string; title: string; serif?: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="vh">
      <div>
        {kicker && <span className="mono" style={{ color: "var(--mute)" }}>{kicker}</span>}
        <h1>
          {title} {serif && <span className="serif">{serif}</span>}
        </h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="acts">{children}</div>}
    </div>
  );
}

export function BtnLink({ href, children, variant = "", icon = "→" }: { href: string; children: React.ReactNode; variant?: string; icon?: string }) {
  return (
    <Link href={href} className={`btn sm ${variant}`}>
      {children} <i>{icon}</i>
    </Link>
  );
}

/** Sparkline de la demo (solo decorativa en los KPI). */
export function Spark({ pts, color }: { pts: number[]; color: string }) {
  const mx = Math.max(...pts), mn = Math.min(...pts);
  const points = pts.map((p, i) => `${(i * 80) / (pts.length - 1)},${28 - ((p - mn) / (mx - mn || 1)) * 26}`).join(" ");
  return (
    <svg className="sp" viewBox="0 0 80 30" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={points} />
    </svg>
  );
}

export function Kpi({ label, value, sub, dark, spark, href }: { label: string; value: React.ReactNode; sub?: React.ReactNode; dark?: boolean; spark?: number[]; href?: string }) {
  return (
    <div className={`card kpi${dark ? " dk" : ""}`}>
      <span className="mono" style={{ opacity: 0.6 }}>{label}</span>
      {spark && <Spark pts={spark} color={dark ? "#F4F4F4" : "#131313"} />}
      <b>{value}</b>
      {sub && <small>{sub}</small>}
      {href && <Link href={href} className="more" aria-label={`Ver ${label}`} />}
    </div>
  );
}

export function DemoBand({ children }: { children?: React.ReactNode }) {
  return (
    <div className="demo-band">
      <span className="pill warn">Datos de ejemplo</span>
      <span>{children ?? <>Esta sección todavía no está conectada al backend: sirve para mostrar cómo funcionará. Ver <b>PENDIENTES.md</b>.</>}</span>
    </div>
  );
}

export function ErrorBand({ error }: { error: string | null }) {
  if (!error) return null;
  return <div className="err-band">No se pudieron leer los datos del servidor ({error}). Recarga la página en un momento.</div>;
}

export function Vacio({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </div>
  );
}

/** Miniatura de Cloudinary a la medida (o la foto local tal cual). */
export function Foto({ src, w = 640, alt = "", className }: { src?: string; w?: number; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={cld(src, w)} alt={alt} loading="lazy" className={className} /> : <div className={className} style={{ background: "var(--bone)", width: "100%", height: "100%" }} />;
}

export function SoonCard({ icon, title, serif, text, items }: { icon: IconKey; title: string; serif: string; text: string; items: string[] }) {
  return (
    <div className="card soon-card">
      <div className="tx">
        <span className="pill warn">Próximamente</span>
        <h2 style={{ marginTop: "1rem" }}>
          {title} <span className="serif">{serif}</span>
        </h2>
        <p>{text}</p>
        <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>
      <div className="ph"><Icon name={icon} /></div>
    </div>
  );
}
