/** Trazo del monograma aP (vectorizado del logo original). */
export const LOGO_D =
  "M343 475H430C500 475 515 525 515 610V745C515 840 470 873 400 873C330 873 301 820 301 745C301 670 330 635 405 635H860C930 635 959 600 959 561C959 522 930 487 860 487H626V768";

type Props = { className?: string; draw?: boolean; strokeWidth?: number };

export function LogoMark({ className, draw, strokeWidth }: Props) {
  return (
    <svg className={className} viewBox="260 430 750 490" aria-hidden="true" focusable="false">
      <path
        className="logo-path"
        d={LOGO_D}
        pathLength={draw ? 1 : undefined}
        style={strokeWidth ? { strokeWidth } : undefined}
      />
    </svg>
  );
}

/** Logo completo: monograma + "Soluciones / en arquitectura / e inmobiliaria". */
export function Brand({ href = "/" }: { href?: string }) {
  return (
    <a href={href} className="brand" aria-label="aP Soluciones en arquitectura e inmobiliaria · inicio">
      <LogoMark />
      <span className="bar" />
      <span className="txt">
        <b>Soluciones</b>en arquitectura<span className="inm">e inmobiliaria</span>
      </span>
    </a>
  );
}
