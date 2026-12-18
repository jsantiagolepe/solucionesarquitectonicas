import { Brand } from "@/components/Logo";

/** Menú principal. En la portada los enlaces bajan a cada sección; en las demás páginas regresan a la portada. */
export function Header({ home = false }: { home?: boolean }) {
  const items = [
    { href: home ? "#proyectos" : "/#proyectos", label: "Proyectos" },
    { href: home ? "#venta" : "/casas", label: "En venta" },
    { href: home ? "#estudio" : "/#estudio", label: "Estudio" },
    { href: home ? "#proceso" : "/#proceso", label: "Proceso" },
    { href: home ? "#portal" : "/#portal", label: "Portal" },
    { href: home ? "#servicios" : "/#servicios", label: "Servicios" },
    { href: home ? "#contacto" : "/#contacto", label: "Contacto" },
  ];
  return (
    <>
      <header id="top">
        <div className="wrap nav">
          <Brand href={home ? "#inicio" : "/"} />
          <nav aria-label="Principal">
            <ul className="mono">
              {items.map((i) => (
                <li key={i.label}>
                  <a href={i.href}>
                    <span>{i.label}</span>
                    <span aria-hidden="true">{i.label}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href="/login" className="acc">
                  <span>Acceso ↗</span>
                  <span aria-hidden="true">Acceso ↗</span>
                </a>
              </li>
            </ul>
          </nav>
          <button className="menu-btn" aria-label="Abrir menú" type="button">
            <i />
            <i />
          </button>
        </div>
      </header>
      <nav className="mobile-menu" aria-label="Menú móvil">
        {items.map((i, k) => (
          <a key={i.label} href={i.href}>
            {i.label} <small>{String(k + 1).padStart(2, "0")}</small>
          </a>
        ))}
        <a href="/login">
          Acceso <small>↗</small>
        </a>
      </nav>
    </>
  );
}
