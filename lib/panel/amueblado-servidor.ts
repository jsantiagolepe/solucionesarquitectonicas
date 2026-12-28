import type { Espacio, Estilo } from "@/lib/amueblado";
import { isRedirect, panelJson } from "./session";

/** Qué puede hacer el backend con los muebles virtuales. */
export interface IaMuebles {
  amueblar: boolean;
  revisar: boolean;
  instrucciones: Record<Espacio, Record<Estilo, string>>;
}

/** null: el backend publicado todavía no tiene muebles virtuales (la sección no sale). */
export async function getIaMuebles(): Promise<IaMuebles | null> {
  try {
    return await panelJson<IaMuebles>("/amueblado");
  } catch (error) {
    if (isRedirect(error)) throw error;
    return null;
  }
}
