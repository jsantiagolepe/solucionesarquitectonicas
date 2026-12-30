/* En el navegador: la carpeta de Drive, su ficha y cada foto. Google entrega la
   foto ya reducida al tamaño de la página y en JPEG. */

import { drivePhotoUrl, type DriveFile, type DriveFolder, type DriveText } from "./carpeta-drive";
import type { Ficha } from "./ficha";
import { FOTO_WEB } from "./peso";

async function pedir<T>(ruta: string, cuerpo: unknown, falla: string): Promise<T> {
  const res = await fetch(ruta, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }).catch(() => null);
  const body = (await res?.json().catch(() => null)) as (T & { message?: string }) | null;
  if (!res?.ok || !body) throw new Error(body?.message || falla);
  return body;
}

export const abrirCarpeta = (enlace: string) => pedir<DriveFolder>("/api/panel/carpeta", { enlace }, "No se pudo leer la carpeta. Inténtalo de nuevo.");

export const pedirFicha = (textos: DriveText[]) =>
  pedir<Ficha>("/api/panel/ficha", { archivos: textos.map(({ id, kind }) => ({ id, kind })) }, "No se pudo leer la ficha. Llena los datos a mano.");

export async function bajarFoto({ id, name }: DriveFile): Promise<File> {
  // Google a veces frena cuando se piden muchas seguidas: se intenta tres veces.
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((r) => setTimeout(r, i * 1500));
    const res = await fetch(drivePhotoUrl(id, FOTO_WEB.lado), { credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => null);
    if (!res?.ok) continue;
    const blob = await res.blob();
    if (blob.type.startsWith("image/")) return new File([blob], `${name.replace(/\.[^./\\]+$/, "")}.jpg`, { type: blob.type });
  }
  throw new Error("no se pudo traer de Drive.");
}
