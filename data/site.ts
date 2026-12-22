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
  whatsapp: "523121388912", // 52 + 10 dígitos, sin + ni espacios
  facebook: "https://www.facebook.com/solucionesenarquitecturaeinmobiliaria",
  email: "info.solucionesenarquitectura@gmail.com",
  ciudad: "Colima, México",
  address: { street: "Calle La Cantera #305 L-3", colonia: "Col. La Cantera", cp: "28018", locality: "Colima", region: "Colima", country: "MX" },
  oficina: {
    lat: 19.264293063554632,
    lng: -103.70248826076146,
    // Sale en Contacto y en los datos para Google (lib/seo.ts)
    horario: [
      { dias: "Lun – Vie", abre: "09:00", cierra: "18:00", google: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] },
      { dias: "Sáb", abre: "09:00", cierra: "14:00", google: ["Saturday"] },
    ],
  },
} as const;

/** Quién responde por los datos personales. Sale en /privacidad y /terminos (lo pide la ley: nombre y domicilio reales). */
export const LEGAL = {
  responsable: "Julio Santiago", // persona o empresa
  domicilio: `${SITE.address.street}, ${SITE.address.colonia}, C.P. ${SITE.address.cp}, ${SITE.address.locality}, ${SITE.address.region}`,
  email: SITE.email, // hay que revisarlo: ahí llegan las solicitudes sobre datos
  actualizado: "22 de diciembre de 2026", // cambiarla cada vez que cambie el texto
} as const;

export const waLink = (text?: string) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** El WhatsApp como se lee: "312 138 8912". */
export const TELEFONO = SITE.whatsapp.replace(/^52(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");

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
