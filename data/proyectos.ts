/* Proyectos del carrusel de la portada.
   Los datos reales vienen del backend (lib/api.ts → colección "proyectos"); esta
   lista y HERO son el RESPALDO si el backend no responde (los mismos del seed).
   Para agregar uno: hazlo desde el backend (POST /solucionesarquitectonicas/proyectos).
   cat: "render" | "obra" | "interior"  ·  tall: true para fotos verticales */
export type Proyecto = {
  slug: string;
  title: string;
  cat: "render" | "obra" | "interior";
  tag: string;
  tall?: boolean;
  images: string[];
};

export const PROYECTOS: Proyecto[] = [
  { slug: "casa-volado", title: "Casa Volado", cat: "render", tag: "Residencial · Dos niveles", images: ["/img/casa-cochera.webp", "/img/casa-jardin.webp", "/img/interior-cocina.webp"] },
  { slug: "residencia-blanca", title: "Residencia Blanca", cat: "obra", tag: "Obra construida · Dos niveles", images: ["/img/blanca-4.webp", "/img/blanca-1.webp", "/img/blanca-2.webp", "/img/blanca-3.webp"] },
  { slug: "casa-muro", title: "Casa Muro", cat: "render", tag: "Residencial · Concreto aparente", tall: true, images: ["/img/casa-muro.webp"] },
  { slug: "interior-piedra", title: "Interior Piedra", cat: "interior", tag: "Obra construida · Interiores", tall: true, images: ["/img/piedra-1.webp", "/img/piedra-2.webp", "/img/piedra-3.webp", "/img/piedra-4.webp", "/img/piedra-5.webp"] },
  { slug: "casa-esquina", title: "Casa Esquina", cat: "render", tag: "Residencial · Lote en esquina", images: ["/img/casa-esquina.webp"] },
  { slug: "casa-marco-verde", title: "Casa Marco Verde", cat: "obra", tag: "Obra construida · Un nivel", images: ["/img/verde-2.webp", "/img/verde-1.webp", "/img/verde-3.webp", "/img/verde-4.webp", "/img/verde-5.webp", "/img/verde-6.webp"] },
  { slug: "residencia-en-obra", title: "Residencia en obra", cat: "obra", tag: "Obra construida", images: ["/img/obra-1.webp", "/img/obra-2.webp", "/img/obra-3.webp"] },
  { slug: "casa-patio", title: "Casa Patio", cat: "render", tag: "Residencial · Un nivel", images: ["/img/casa-un-nivel.webp"] },
  { slug: "cocina-comedor", title: "Cocina · Comedor", cat: "interior", tag: "Interiorismo · Render", images: ["/img/interior-cocina.webp"] },
  { slug: "casa-celosia", title: "Casa Celosía", cat: "render", tag: "Residencial · Fachada", images: ["/img/casa-celosia.webp"] },
  { slug: "casa-jardin", title: "Casa Jardín", cat: "render", tag: "Fachada posterior", images: ["/img/casa-jardin.webp"] },
  { slug: "casa-terracota", title: "Casa Terracota", cat: "render", tag: "Residencial · Interés medio", images: ["/img/casa-terracota.webp", "/img/plano-planta-baja.webp"] },
];

export const HERO = [
  { img: "/img/casa-cochera.webp", name: "Casa Volado" },
  { img: "/img/casa-muro.webp", name: "Casa Muro" },
  { img: "/img/casa-esquina.webp", name: "Casa Esquina" },
  { img: "/img/casa-un-nivel.webp", name: "Casa Patio" },
  { img: "/img/casa-jardin.webp", name: "Casa Jardín" },
];
