"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { NAV, navActivo } from "@/lib/panel/nav";
import type { PanelUser } from "@/lib/panel/tipos";
import { marcarEquipo } from "@/lib/medir";
import { iniciales } from "@/lib/panel/metricas";
import { Icon } from "./Icon";

type Conteos = Partial<Record<"obras" | "modelos" | "casas" | "clientes" | "oficiales", number>>;

/** Marco del panel: menú lateral (agrupado), barra superior y contenido. */
export default function PanelShell({ user, conteos, children }: { user: PanelUser; conteos: Conteos; children: React.ReactNode }) {
  const pathname = usePathname();
  const activo = navActivo(pathname);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => setAbierto(false), [pathname]);
  useEffect(marcarEquipo, []); // las visitas del estudio no cuentan en Estadísticas

  return (
    <div className={`panel${abierto ? " nav-open" : ""}`}>
      <aside className="side" aria-label="Menú del panel">
        <Link href="/admin" className="brand" aria-label="Tablero">
          <LogoMark />
          <span className="bar" />
          <span className="txt"><b>Soluciones</b>en arquitectura<span className="inm">e inmobiliaria</span></span>
        </Link>
        <nav>
          {NAV.map((g) => (
            <div key={g.label} style={{ display: "contents" }}>
              <small className="mono">{g.label}</small>
              {g.items.filter((i) => !i.superadmin || user.superadmin).map((i) => (
                <Link key={i.href} href={i.href} className={activo === i.href ? "on" : ""} aria-current={activo === i.href ? "page" : undefined}>
                  <Icon name={i.icon} />
                  {i.label}
                  {i.count && conteos[i.count] !== undefined ? <em>{conteos[i.count]}</em> : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <a href="/" className="site" target="_blank" rel="noopener">Ver la página web <Icon name="sitio" className="ic-s" /></a>
        <div className="prof">
          <span className="av">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {user.img ? <img src={user.img} alt="" referrerPolicy="no-referrer" /> : iniciales(user.name) || "SA"}
          </span>
          <div>
            <b title={user.name}>{user.name}</b>
            <small title={user.email}>{user.email}</small>
          </div>
          <form action="/api/auth/logout" method="post">
            <button type="submit" title="Cerrar sesión" aria-label="Cerrar sesión"><Icon name="salir" /></button>
          </form>
        </div>
      </aside>
      <div className="scrim" onClick={() => setAbierto(false)} />
      <main>
        <div className="bar-top">
          <button className="ib menu" onClick={() => setAbierto(true)} aria-label="Abrir menú"><Icon name="menu" /></button>
          <form className="search" action="/admin/buscar" role="search">
            <Icon name="buscar" />
            <input name="q" placeholder="Buscar casa, obra, modelo, cliente…" aria-label="Buscar en el panel" />
          </form>
        </div>
        {children}
      </main>
    </div>
  );
}
