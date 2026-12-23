"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { guardarLogo } from "@/app/(portal)/admin/actions";
import { cld } from "@/lib/cloudinary";
import { subirFoto } from "@/lib/panel/foto";
import { prepararLogo } from "@/lib/panel/logo-foto";
import { MAX_NOMBRE_LOGO, type Logo, type LogosConfig } from "@/lib/panel/logos";
import type { Resultado } from "@/lib/panel/tipos";
import { Campo } from "./campos";

/** Casas en venta → Logos para fotos: los dos logos y cuál va por defecto. */
export default function LogosManager({ config }: { config: LogosConfig }) {
  return (
    <>
      {!config.conectado && (
        <div className="demo-band">
          <span className="pill warn">Logos de fábrica</span>
          <span>Estos dos logos ya se ponen en las fotos. Para cambiarlos por otros hace falta publicar la versión nueva del backend.</span>
        </div>
      )}
      <div className="grid logos">
        {config.logos.map((l) => (
          <LogoCard key={`${l.slot}|${l.url}|${l.label}`} logo={l} porDefecto={config.porDefecto === l.slot} editable={config.conectado} />
        ))}
      </div>
      <p className="note" style={{ marginTop: "1rem" }}>Lo mejor es un SVG o un PNG grande (2000 px o más de ancho). Las fotos que ya están publicadas no cambian solas: en cada casa puedes ponerles el logo con un botón.</p>
    </>
  );
}

function LogoCard({ logo, porDefecto, editable }: { logo: Logo; porDefecto: boolean; editable: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [nombre, setNombre] = useState(logo.label);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, start] = useTransition();

  function correr(fn: () => Promise<Resultado>) {
    setError(null);
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) router.refresh();
        else setError(r.message);
      } catch (e) {
        setError((e as Error).message || "No se pudo guardar.");
      }
    });
  }

  return (
    <article className="card logo-c">
      <div className="logo-v">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cld(logo.url, 1000)} alt={logo.label} />
      </div>
      <Campo label={`Nombre del logo ${logo.slot}`}>
        <div className="chip-add">
          <input value={nombre} maxLength={MAX_NOMBRE_LOGO} disabled={!editable || pendiente} onChange={(e) => setNombre(e.target.value)} />
          {nombre.trim() !== logo.label && <button type="button" className="chip-btn" disabled={pendiente} onClick={() => correr(() => guardarLogo(logo.slot, { label: nombre }))}>Guardar</button>}
        </div>
      </Campo>
      <div className="logo-a">
        {porDefecto
          ? <span className="pill ok">Por defecto en fotos nuevas</span>
          : <button type="button" className="chip-btn" disabled={!editable || pendiente} onClick={() => correr(() => guardarLogo(logo.slot, { porDefecto: true }))}>Usar por defecto</button>}
        <button type="button" className="chip-btn" disabled={!editable || pendiente} onClick={() => input.current?.click()}>{pendiente ? "Un momento…" : "Cambiar imagen"}</button>
        {logo.propio && <button type="button" className="chip-btn" disabled={pendiente} onClick={() => correr(() => guardarLogo(logo.slot, { url: "" }))}>Volver al original</button>}
        <a className="chip-btn" href={logo.url} target="_blank" rel="noopener" download>Descargar</a>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/svg+xml,.svg,image/png,image/webp,image/jpeg"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) correr(async () => guardarLogo(logo.slot, { url: await subirFoto(await prepararLogo(file), "logos") }));
        }}
      />
      {error && <div className="errs" role="alert">{error}</div>}
    </article>
  );
}
