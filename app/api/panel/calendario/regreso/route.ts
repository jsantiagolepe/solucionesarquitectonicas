import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CAL_COOKIE, CAL_RUTA, regresoUri } from "@/lib/panel/calendario";
import { panelFetch } from "@/lib/panel/session";
import { AVISO_CALENDARIO } from "@/lib/panel/tablero";

// GET ?code&state: aquí regresa Google. Se comprueba el `state` y el código se
// pasa al backend, que es quien obtiene y guarda el permiso.
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const volver = (cal: string) => {
    const res = NextResponse.redirect(new URL(`/admin?cal=${cal}`, request.url), 303);
    res.cookies.set(CAL_COOKIE, "", { path: CAL_RUTA, maxAge: 0 });
    return res;
  };
  const esperado = (await cookies()).get(CAL_COOKIE)?.value;
  if (!esperado || q.get("state") !== esperado) return volver("error");
  if (q.get("error")) return volver("cancelado");
  const code = q.get("code");
  if (!code) return volver("error");

  const res = await panelFetch("/tablero/calendario", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, redirectUri: regresoUri(request) }),
  });
  if (res.ok) return volver("ok");
  const { codigo } = (await res.json().catch(() => ({}))) as { codigo?: string };
  return volver(codigo && codigo !== "ok" && Object.hasOwn(AVISO_CALENDARIO, codigo) ? codigo : "error");
}
