import { LOGO_D } from "@/components/Logo";

/** Barra del portal de oficiales: marca, quién entró y salir. */
export default function OficialTop({ nombre }: { nombre: string }) {
  return (
    <header className="of-top">
      <a href="/oficial" className="brand" aria-label="Mis obras">
        <svg viewBox="260 430 750 490" aria-hidden="true"><path className="logo-path" d={LOGO_D} /></svg>
        <span className="bar" />
        <span className="txt"><b>Soluciones</b>en arquitectura<span className="inm">e inmobiliaria</span></span>
      </a>
      <div className="of-me">
        <span className="of-who">{nombre}<small>Residente de obra</small></span>
        <form action="/api/oficial/logout" method="post"><button type="submit" className="of-salir">Salir</button></form>
      </div>
    </header>
  );
}
