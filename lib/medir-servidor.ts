/* Lo que el servidor sabe de una visita y el navegador no. El backend lo usa para
   calcular el equipo, la ciudad y el conteo del día; la IP no se guarda. */

import { SITE } from "@/data/site";

const sinWww = (host: string) => host.replace(/^www\./, "");

/** Solo se cuenta el sitio publicado: ni pruebas en local ni versiones previas de Vercel. */
export function esElSitio(origen: string | null) {
  try {
    return sinWww(new URL(origen ?? "").host) === sinWww(new URL(SITE.url).host);
  } catch {
    return false;
  }
}

export function redDe(h: Headers) {
  const pais = h.get("x-vercel-ip-country") ?? "";
  const estado = h.get("x-vercel-ip-country-region");
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim();
  let ciudad = "";
  try {
    ciudad = decodeURIComponent(h.get("x-vercel-ip-city") ?? ""); // llega como "Villa%20de%20%C3%81lvarez"
  } catch {
    /* mal escrita: sin ciudad */
  }
  return {
    ua: h.get("user-agent") ?? "",
    ...(ip ? { ip } : {}),
    ...(/^[A-Z]{2}$/.test(pais) ? { pais } : {}),
    ...(estado ? { estado } : {}),
    ...(ciudad ? { ciudad } : {}),
  };
}
