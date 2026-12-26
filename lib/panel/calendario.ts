/* Ida y vuelta a Google para conectar el calendario de cada quien (Tablero) o el
   Google Drive del negocio (Multimedia). La web solo lleva y trae:
   el permiso de Google lo pide, lo guarda (cifrado) y lo usa el backend. */

export const CAL_COOKIE = "ap_cal";
export const CAL_RUTA = "/api/panel/calendario";

/** La dirección a la que regresa Google; tiene que ser igual en la ida, en la vuelta y en Google Cloud. */
export const regresoUri = (request: Request) => `${new URL(request.url).origin}${CAL_RUTA}/regreso`;

/** Google Drive regresa a la misma dirección que el calendario (la única dada de alta
    en Google Cloud); se distinguen por cómo empieza el `state`. */
export const ESTADO_DRIVE = "drive-";
export const esDeDrive = (state: string | undefined) => !!state?.startsWith(ESTADO_DRIVE);
