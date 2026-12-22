"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { NAV, navActivo } from "@/lib/panel/nav";
import type { PanelUser } from "@/lib/panel/tipos";
import { iniciales } from "@/lib/panel/metricas";
import { Icon } from "./Icon";

type Conteos = Partial<Record<"obras" | "modelos" | "casas" | "clientes" | "oficiales", number>>;

/** Marco del panel: menú lateral (agrupado), barra superior y contenido. */
export default function PanelShell({ user, conteos, avisos, children }: { user: PanelUser; conteos: Conteos; avisos: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const activo = navActivo(pathname);
  const [abierto, setAbierto] = useState(false);
  const [quick, setQuick] = useState(false);
  const quickRef = useRef<HTMLDivElement>(null);

  useEffect(() => setAbierto(false), [pathname]);
  useEffect(() => {
    if (!quick) return;
    const cerrar = (e: MouseEvent) => { if (!quickRef.current?.contains(e.target as Node)) setQuick(false); };
    addEventListener("mousedown", cerrar);
    return () => removeEventListener("mousedown", cerrar);
  }, [quick]);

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
                <Link key={i.href} href={i.href} className={`${activo === i.href ? "on" : ""}${i.pronto ? " soon" : ""}`} aria-current={activo === i.href ? "page" : undefined}>
                  <Icon name={i.icon} />
                  {i.label}
                  {i.count && conteos[i.count] !== undefined ? <em>{conteos[i.count]}</em> : i.pronto ? <span className="tag">Pronto</span> : i.demo ? <span className="tag">Ejemplo</span> : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <a href="/" className="site" target="_blank" rel="noopener">Ver la página web <Icon name="sitio" className="ic-s" /></a>
        <div className="prof">
          <span className="av">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {user.img ? <img src={user.img} alt="" referrerPolicy="no-referrer" /> : iniciales(user.name) || "aP"}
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
          <span className="sp" />
          <div className="quick" ref={quickRef}>
            <button className="ib" onClick={() => setQuick((v) => !v)} aria-label="Agregar" aria-expanded={quick}><Icon name="mas" /></button>
            {quick && (
              <div className="menu-q" role="menu">
                <Link href="/admin?nueva=1" role="menuitem" onClick={() => setQuick(false)}><Icon name="tablero" />Nueva tarea</Link>
                <Link href="/admin/casas/nueva" role="menuitem" onClick={() => setQuick(false)}><Icon name="nueva" />Nueva casa en venta</Link>
                <Link href="/admin/obras?nueva=1" role="menuitem" onClick={() => setQuick(false)}><Icon name="obras" />Nueva obra</Link>
                <Link href="/admin/modelos?nuevo=1" role="menuitem" onClick={() => setQuick(false)}><Icon name="modelos" />Nuevo modelo</Link>
                <Link href="/admin/portafolio?nuevo=1" role="menuitem" onClick={() => setQuick(false)}><Icon name="web" />Nuevo proyecto en la página</Link>
              </div>
            )}
          </div>
          <Link className="ib" href="/admin/resumen#avisos" aria-label={`Avisos: ${avisos}`}>
            <Icon name="campana" />
            {avisos > 0 && <b>{avisos > 9 ? "9+" : avisos}</b>}
          </Link>
        </div>
        {children}
      </main>
    </div>
  );
}
