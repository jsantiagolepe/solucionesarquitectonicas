/* Menú del panel: primero lo del estudio (arquitectura y construcción), luego
   la venta de casas y al final la
   configuración. */

export type IconName =
  | "tablero" | "obras" | "modelos" | "clientes" | "cuadrillas" | "proveedores" | "materiales"
  | "oficiales" | "inventario" | "nueva" | "ajustes" | "colonias"
  | "web" | "usuarios" | "estadisticas" | "multimedia";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  count?: "obras" | "modelos" | "casas" | "clientes" | "oficiales";
  superadmin?: boolean; // solo lo ve el superadministrador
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
      { href: "/admin/obras", label: "Obras", icon: "obras", count: "obras" },
      { href: "/admin/modelos", label: "Modelos", icon: "modelos", count: "modelos" },
      { href: "/admin/clientes", label: "Clientes", icon: "clientes", count: "clientes" },
      { href: "/admin/estadisticas", label: "Estadísticas", icon: "estadisticas" },
      { href: "/admin/multimedia", label: "Multimedia", icon: "multimedia" },
    ],
  },
  {
    label: "Operación",
    items: [
      { href: "/admin/oficiales", label: "Residente de obra", icon: "oficiales", count: "oficiales" },
      { href: "/admin/personal", label: "Personal", icon: "cuadrillas" },
      { href: "/admin/proveedores", label: "Proveedores", icon: "proveedores" },
      { href: "/admin/materiales", label: "Materiales", icon: "materiales" },
    ],
  },
  {
    label: "Casas en venta",
    items: [
      { href: "/admin/casas", label: "Inventario", icon: "inventario", count: "casas" },
      { href: "/admin/casas/nueva", label: "Nueva casa", icon: "nueva" },
      { href: "/admin/fraccionamientos", label: "Fraccionamientos", icon: "colonias" },
      { href: "/admin/casas/configuracion", label: "Logos para fotos", icon: "ajustes" },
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
