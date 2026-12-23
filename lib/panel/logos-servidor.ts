import { isRedirect, panelJson } from "./session";
import { leerLogos, type LogosConfig } from "./logos";

/** Los logos guardados; si el backend no responde (o aún no tiene la ruta), los de fábrica. */
export async function getLogos(): Promise<LogosConfig> {
  try {
    return leerLogos(await panelJson<unknown>("/logos"));
  } catch (error) {
    if (isRedirect(error)) throw error;
    return leerLogos(null);
  }
}
