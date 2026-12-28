/* =========================================================
   CASAS EN VENTA — cada casa genera su propia página /casas/[slug]
   Los datos reales vienen del backend (lib/api.ts → colección "propiedades").
   Esta lista es el RESPALDO: se usa si el backend no responde o está vacío, y
   es la misma que cargó el seed (backColimaApp/scripts/solucionesarquitectonicas.data.json).
   st: "disp" (disponible) | "pre" (preventa) | "res" (apartada) | "sold" (vendida)
   ========================================================= */
import type { FotoAmueblada } from "@/lib/amueblado";

export type EstadoCasa = "disp" | "pre" | "res" | "sold";

export type Casa = {
  slug: string;
  code: string;
  title: string;
  st: EstadoCasa;
  zona: string;
  niveles: number;
  entrega?: string;
  price: number;
  old?: number;
  m2: number;
  lote: string;
  rec: number;
  ban: number;
  est: number;
  images: string[];
  desc: string;
  ams: string[];
  feature?: boolean;
  amueblado?: FotoAmueblada[]; // fotos que se pueden ver con muebles virtuales
};

export const CASAS: Casa[] = [
  {
    slug: "residencia-volados", code: "AP-V-01", title: "Residencia Volados", st: "disp", zona: "Fraccionamiento residencial", niveles: 2,
    price: 4850000, m2: 265, lote: "12 × 25", rec: 4, ban: 3.5, est: 2,
    images: ["/img/obra-2.webp", "/img/obra-1.webp", "/img/obra-3.webp", "/img/piedra-1.webp", "/img/piedra-3.webp", "/img/piedra-5.webp"],
    desc: "Casa de volúmenes blancos con volados profundos, muro de piedra y doble altura en la sala. Terminada y lista para escriturar.",
    ams: ["Doble altura", "Escalera flotada", "Muro de piedra", "Cuarto de servicio", "Jardín", "Cochera techada 2 autos"], feature: true,
  },
  {
    slug: "casa-marco-verde", code: "AP-V-02", title: "Casa Marco Verde", st: "disp", zona: "Zona norte", niveles: 1,
    price: 1980000, m2: 128, lote: "8 × 20", rec: 3, ban: 2, est: 2,
    images: ["/img/verde-2.webp", "/img/verde-1.webp", "/img/verde-3.webp", "/img/verde-4.webp", "/img/verde-5.webp", "/img/verde-6.webp"],
    desc: "Casa de un nivel con fachada en piedra y marco verde, cochera para dos autos y cocina con alacenas a techo. Acepta Infonavit.",
    ams: ["Un nivel", "Cocina integral", "Piso porcelánico", "Cochera 2 autos", "Acepta Infonavit"],
  },
  {
    slug: "casa-volado", code: "AP-V-03", title: "Casa Volado", st: "pre", zona: "Preventa", niveles: 2, entrega: "dic 2027",
    price: 3420000, old: 3600000, m2: 220, lote: "10 × 25", rec: 3, ban: 3.5, est: 2,
    images: ["/img/casa-cochera.webp", "/img/casa-jardin.webp", "/img/interior-cocina.webp", "/img/plano-planta-baja.webp"],
    desc: "Preventa con precio especial. Fachada de celosía de madera, balcón con barandal de vidrio y jardín posterior. Sigue el avance en el portal desde que la apartas.",
    ams: ["Preventa", "Terraza", "Balcón de vidrio", "Jardín posterior", "Iluminación de fachada"],
  },
  {
    slug: "casa-patio", code: "AP-V-04", title: "Casa Patio", st: "pre", zona: "Preventa", niveles: 1, entrega: "oct 2027",
    price: 2310000, old: 2450000, m2: 140, lote: "12 × 20", rec: 2, ban: 2, est: 2,
    images: ["/img/casa-un-nivel.webp"],
    desc: "Casa de un nivel con acceso en doble altura de madera y muro de piedra iluminado. Ideal para pareja o retiro.",
    ams: ["Preventa", "Un nivel", "Patio central", "Muro de piedra"],
  },
  {
    slug: "casa-esquina", code: "AP-V-05", title: "Casa Esquina", st: "res", zona: "Lote en esquina", niveles: 2,
    price: 5200000, m2: 280, lote: "15 × 25", rec: 4, ban: 4.5, est: 3,
    images: ["/img/casa-esquina.webp"],
    desc: "Apartada. Lote en esquina con fachada de lamas verticales y cochera para tres autos.",
    ams: ["Esquina", "Estudio", "Roof garden", "Cochera 3 autos"],
  },
  {
    slug: "residencia-blanca", code: "AP-V-06", title: "Residencia Blanca", st: "sold", zona: "Vendida en preventa · en obra", niveles: 2,
    price: 4150000, m2: 240, lote: "12 × 25", rec: 3, ban: 3.5, est: 2,
    images: ["/img/blanca-4.webp", "/img/blanca-1.webp", "/img/blanca-2.webp", "/img/blanca-3.webp"],
    desc: "Vendida en preventa. Sus dueños siguen la obra desde el portal del cliente.",
    ams: ["Vendida", "En obra"],
  },
];

export const ESTADO: Record<EstadoCasa, { label: string; cls: string }> = {
  disp: { label: "Disponible", cls: "" },
  pre: { label: "Preventa", cls: "pre" },
  res: { label: "Apartada", cls: "res" },
  sold: { label: "Vendida", cls: "sold" },
};

export const casaLoc = (c: Casa) =>
  `${c.entrega ? `Entrega estimada: ${c.entrega}` : c.zona} · ${c.niveles} ${c.niveles === 1 ? "nivel" : "niveles"}`;
