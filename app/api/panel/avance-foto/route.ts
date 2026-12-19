import { reenviarFotoAvance } from "@/lib/obra/reenvio";
import { getPanelToken } from "@/lib/panel/session";

// Foto de avance subida por un admin desde el panel (por si el oficial no pudo).
export async function POST(request: Request) {
  return reenviarFotoAvance(request, await getPanelToken(), (id) => `/avances/${id}/fotos`);
}
