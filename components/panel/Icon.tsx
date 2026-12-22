import type { IconName } from "@/lib/panel/nav";

// Trazos de línea (mismo estilo de la demo del CRM).
const ICONS: Record<IconName | "mas" | "campana" | "buscar" | "salir" | "menu" | "sitio" | "subir" | "editar" | "ojo" | "calendario", string> = {
  tablero: '<path d="m4 6.5 1.8 1.8L9 5M4 14.5l1.8 1.8L9 13M13 7h7M13 15h7"/>',
  resumen: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  obras: '<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/>',
  modelos: '<path d="M3 10 12 3l9 7"/><path d="M5 9v12h14V9"/><rect x="9" y="13" width="6" height="8"/>',
  inventario: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M8 14h3v3H8zM14 14h2"/><path d="M15 2h5v5"/>',
  nueva: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M12 11v6M9 14h6"/>',
  clientes: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-6"/>',
  pipeline: '<rect x="3" y="4" width="5" height="16"/><rect x="10" y="4" width="5" height="11"/><rect x="17" y="4" width="4" height="7"/>',
  oficiales: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  cuadrillas: '<path d="M4 15a8 8 0 0 1 16 0"/><path d="M2 15h20v3H2zM12 7V4"/>',
  proveedores: '<path d="M2 7h13v10H2zM15 10h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  materiales: '<rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/><rect x="8" y="4" width="8" height="8"/>',
  comisiones: '<circle cx="12" cy="12" r="9"/><path d="M15 9c0-1-1.3-2-3-2s-3 .9-3 2 1.2 1.8 3 2.2 3 1.1 3 2.3-1.3 2-3 2-3-1-3-2M12 5.5v13"/>',
  colonias: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  documentos: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  web: '<rect x="3" y="4" width="18" height="16"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  usuarios: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  salir: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sitio: '<path d="M7 17 17 7M9 7h8v8"/>',
  subir: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  calendario: '<rect x="4" y="5" width="16" height="15"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};

export type IconKey = keyof typeof ICONS;

export function Icon({ name, className }: { name: IconKey; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;
}
