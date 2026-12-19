import { reenviarFotoAvance } from "@/lib/obra/reenvio";
import { getOficialToken } from "@/lib/oficial/session";

// Foto de avance tomada por el oficial en la obra. El backend revisa que el
// avance sea suyo y la obra esté asignada, y le pone la hora de subida.
export async function POST(request: Request) {
  return reenviarFotoAvance(request, await getOficialToken(), (id) => `/oficial/avances/${id}/fotos`);
}
