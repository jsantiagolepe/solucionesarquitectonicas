/* =========================================================
   CONFIGURACIÓN DEL SITIO — datos de contacto y SEO
   ========================================================= */
export const SITE = {
  name: "aP Soluciones en arquitectura e inmobiliaria",
  shortName: "aP Soluciones",
  // Dominio propio (Hostinger → Vercel). NEXT_PUBLIC_SITE_URL lo puede reemplazar
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.solucionesenarquitectura.com").replace(/\/$/, ""),
  description:
    "Arquitectos en Colima: diseñamos, construimos y vendemos casas contemporáneas. Proyecto ejecutivo, renders 3D, construcción por contrato y casas en venta y preventa con crédito Infonavit o bancario.",
  whatsapp: "520000000000", // ← número con lada país, sin + ni espacios (ej. 523121234567)
  facebook: "https://www.facebook.com/", // ← URL de la fanpage
  email: "contacto@ejemplo.com", // ← correo del arquitecto
  ciudad: "Colima, México",
  address: { locality: "Colima", region: "Colima", country: "MX" },
  oficina: {
    lat: 19.264293063554632,
    lng: -103.70248826076146,
    horario: "Lun – Vie · 9:00 a 18:00", // ← horario de atención (por confirmar)
  },
} as const;

/** Quién responde por los datos personales. Sale en /privacidad y /terminos (lo pide la ley: nombre y domicilio reales). */
export const LEGAL = {
  responsable: "PENDIENTE", // ← persona o empresa, con nombre completo
  domicilio: "PENDIENTE", // ← calle, número, colonia, C.P., ciudad y estado
  email: "PENDIENTE", // ← correo que sí se revisa: ahí llegan las solicitudes sobre datos
  actualizado: "22 de diciembre de 2026", // cambiarla cada vez que cambie el texto
} as const;

export const waLink = (text?: string) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const mapsLinks = () => {
  const ll = `${SITE.oficina.lat},${SITE.oficina.lng}`;
  return {
    embed: `https://www.google.com/maps?q=${ll}&z=16&hl=es&output=embed`,
    route: `https://www.google.com/maps/dir/?api=1&destination=${ll}`,
    search: `https://www.google.com/maps/search/?api=1&query=${ll}`,
  };
};

export const NAV = [
  { href: "/#proyectos", label: "Proyectos" },
  { href: "/casas", label: "En venta" },
  { href: "/#estudio", label: "Estudio" },
  { href: "/#proceso", label: "Proceso" },
  { href: "/#portal", label: "Portal" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#contacto", label: "Contacto" },
];
