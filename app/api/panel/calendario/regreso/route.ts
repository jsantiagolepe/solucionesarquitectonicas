import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CAL_COOKIE, CAL_RUTA, esDeDrive, regresoUri } from "@/lib/panel/calendario";
import { AVISO_DRIVE } from "@/lib/panel/multimedia";
import { panelFetch } from "@/lib/panel/session";
import { AVISO_CALENDARIO } from "@/lib/panel/tablero";

// GET ?code&state: aquí regresa Google, tanto del calendario como de Google Drive.
// Se comprueba el `state` y el código se pasa al backend, que es quien obtiene y
// guarda el permiso.
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const esperado = (await cookies()).get(CAL_COOKIE)?.value;
  const drive = esDeDrive(esperado);
  const avisos = drive ? AVISO_DRIVE : AVISO_CALENDARIO;
  const volver = (que: string) => {
    const res = NextResponse.redirect(new URL(drive ? `/admin/multimedia?drive=${que}` : `/admin?cal=${que}`, request.url), 303);
    res.cookies.set(CAL_COOKIE, "", { path: CAL_RUTA, maxAge: 0 });
    return res;
  };
  if (!esperado || q.get("state") !== esperado) return volver("error");
  if (q.get("error")) return volver("cancelado");
  const code = q.get("code");
  if (!code) return volver("error");

  const res = await panelFetch(drive ? "/multimedia/drive" : "/tablero/calendario", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, redirectUri: regresoUri(request) }),
  });
  if (res.ok) return volver("ok");
  const { codigo } = (await res.json().catch(() => ({}))) as { codigo?: string };
  return volver(codigo && codigo !== "ok" && Object.hasOwn(avisos, codigo) ? codigo : "error");
}
