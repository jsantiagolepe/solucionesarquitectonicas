"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { medirClic, medirPagina } from "@/lib/medir";

/** Estadística anónima del sitio público (lib/medir.ts): páginas y clics. */
export default function Medidor() {
  const ruta = usePathname();
  useEffect(() => medirPagina(ruta), [ruta]);
  useEffect(() => {
    // En captura: así cuenta aunque el botón detenga el clic.
    const clic = (e: MouseEvent) => { if (e.target instanceof Element) medirClic(e.target); };
    document.addEventListener("click", clic, true);
    return () => document.removeEventListener("click", clic, true);
  }, []);
  return null;
}
