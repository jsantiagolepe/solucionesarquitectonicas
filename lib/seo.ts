import { SITE } from "@/data/site";
import { ESTADO, type Casa } from "@/data/casas";

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE.url}${path}`);

/** Negocio local (Google: arquitectos / inmobiliaria en Colima). */
export function orgJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "GeneralContractor"],
    "@id": `${SITE.url}/#negocio`,
    name: SITE.name,
    alternateName: "Soluciones en arquitectura",
    url: SITE.url,
    logo: abs("/logo.png"),
    image: abs("/og.jpg"),
    description: SITE.description,
    telephone: `+${SITE.whatsapp}`,
    email: SITE.email,
    sameAs: [SITE.facebook],
    openingHoursSpecification: SITE.oficina.horario.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.google, opens: h.abre, closes: h.cierra })),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${SITE.address.street}, ${SITE.address.colonia}`,
      postalCode: SITE.address.cp,
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      addressCountry: SITE.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: SITE.oficina.lat, longitude: SITE.oficina.lng },
    areaServed: { "@type": "State", name: "Colima" },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${SITE.oficina.lat},${SITE.oficina.lng}`,
    knowsAbout: ["Diseño arquitectónico", "Construcción de casas", "Venta de casas", "Renders 3D", "Interiorismo"],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#sitio`,
    url: SITE.url,
    name: SITE.name,
    inLanguage: "es-MX",
    publisher: { "@id": `${SITE.url}/#negocio` },
  };
}

const DISPONIBILIDAD: Record<Casa["st"], string> = {
  disp: "https://schema.org/InStock",
  pre: "https://schema.org/PreOrder",
  res: "https://schema.org/LimitedAvailability",
  sold: "https://schema.org/SoldOut",
};

/** Ficha de una casa en venta. */
export function casaJsonLd(c: Casa) {
  const url = abs(`/casas/${c.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": `${url}#ficha`,
    url,
    name: `${c.title} · ${ESTADO[c.st].label} en Colima`,
    description: c.desc,
    image: c.images.map(abs),
    offers: {
      "@type": "Offer",
      price: c.price,
      priceCurrency: "MXN",
      availability: DISPONIBILIDAD[c.st],
      url,
      seller: { "@id": `${SITE.url}/#negocio` },
    },
    about: {
      "@type": "SingleFamilyResidence",
      name: c.title,
      numberOfRooms: c.rec,
      numberOfBedrooms: c.rec,
      numberOfBathroomsTotal: c.ban,
      floorSize: { "@type": "QuantitativeValue", value: c.m2, unitCode: "MTK" },
      amenityFeature: c.ams.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
      address: {
        "@type": "PostalAddress",
        addressLocality: SITE.address.locality,
        addressRegion: SITE.address.region,
        addressCountry: SITE.address.country,
      },
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function itemListJsonLd(casas: Casa[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Casas en venta en Colima",
    itemListElement: casas.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/casas/${c.slug}`), name: c.title })),
  };
}
