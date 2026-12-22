/* Menú del panel: primero lo del estudio (arquitectura y construcción), luego
   la venta de casas (lo que viene del panel de Inmo Js) y al final la
   configuración. `demo` = todavía con datos de ejemplo; `pronto` = pendiente. */

export type IconName =
  | "tablero" | "resumen" | "obras" | "modelos" | "clientes" | "cuadrillas" | "proveedores" | "materiales"
  | "oficiales" | "inventario" | "nueva" | "pipeline" | "comisiones" | "colonias" | "documentos" | "stats"
  | "web" | "usuarios";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  count?: "obras" | "modelos" | "casas" | "clientes" | "oficiales";
  demo?: boolean;
  superadmin?: boolean; // solo lo ve el superadministrador
  pronto?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: "Estudio",
    items: [
      { href: "/admin", label: "Tablero", icon: "tablero" },
      { href: "/admin/resumen", label: "Resumen", icon: "resumen" },
      { href: "/admin/obras", label: "Obras", icon: "obras", count: "obras" },
      { href: "/admin/modelos", label: "Modelos", icon: "modelos", count: "modelos" },
      { href: "/admin/clientes", label: "Clientes", icon: "clientes", count: "clientes" },
    ],
  },
  {
    label: "Operación",
    items: [
      { href: "/admin/oficiales", label: "Oficiales", icon: "oficiales", count: "oficiales" },
      { href: "/admin/cuadrillas", label: "Cuadrillas", icon: "cuadrillas", demo: true },
      { href: "/admin/proveedores", label: "Proveedores", icon: "proveedores", demo: true },
      { href: "/admin/materiales", label: "Materiales", icon: "materiales", demo: true },
    ],
  },
  {
    label: "Casas en venta",
    items: [
      { href: "/admin/casas", label: "Inventario", icon: "inventario", count: "casas" },
      { href: "/admin/casas/nueva", label: "Nueva casa", icon: "nueva" },
      { href: "/admin/embudo", label: "Embudo", icon: "pipeline", demo: true },
      { href: "/admin/comisiones", label: "Comisiones", icon: "comisiones", demo: true },
      { href: "/admin/fraccionamientos", label: "Fraccionamientos", icon: "colonias" },
      { href: "/admin/documentacion", label: "Documentación", icon: "documentos", pronto: true },
      { href: "/admin/estadisticas", label: "Estadísticas", icon: "stats", pronto: true },
    ],
  },
  {
    label: "Configuración",
    items: [
      { href: "/admin/portafolio", label: "Página web", icon: "web" },
      { href: "/admin/usuarios", label: "Usuarios", icon: "usuarios", superadmin: true },
    ],
  },
];

/** El elemento del menú que corresponde a una ruta (el más específico). */
export function navActivo(pathname: string): string | null {
  const todos = NAV.flatMap((g) => g.items.map((i) => i.href));
  const candidatos = todos.filter((href) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`)));
  return candidatos.sort((a, b) => b.length - a.length)[0] ?? null;
}
