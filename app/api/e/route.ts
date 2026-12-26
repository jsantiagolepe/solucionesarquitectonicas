import { API_URL } from "@/lib/api";
import { esElSitio, redDe } from "@/lib/medir-servidor";

const MAX = 2048;
const listo = () => new Response(null, { status: 204 });

// POST de la estadística anónima (lib/medir.ts). Contesta igual aunque no se
// guarde: medir nunca debe estorbar. Qué se acepta lo decide el backend.
// MEDIR=1 (solo en local) cuenta también lo que no viene del sitio publicado.
export async function POST(request: Request) {
  if (process.env.MEDIR !== "1" && !esElSitio(request.headers.get("origin"))) return listo();
  const cuerpo = await request.text();
  if (cuerpo.length > MAX) return listo();
  try {
    const registro = JSON.parse(cuerpo);
    // `red` la pone este servidor, diga lo que diga el navegador.
    const res = await fetch(`${API_URL}/visitas`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ ...registro, red: redDe(request.headers) }),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Backend ${res.status}`);
  } catch (error) {
    console.warn(`[medir] no se guardó: ${(error as Error).message}`);
  }
  return listo();
}
