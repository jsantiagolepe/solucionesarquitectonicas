/* Ida y vuelta a Google para conectar el calendario. La web solo lleva y trae:
   el permiso de Google lo pide, lo guarda (cifrado) y lo usa el backend. */

export const CAL_COOKIE = "ap_cal";
export const CAL_RUTA = "/api/panel/calendario";

/** La dirección a la que regresa Google; tiene que ser igual en la ida, en la vuelta y en Google Cloud. */
export const regresoUri = (request: Request) => `${new URL(request.url).origin}${CAL_RUTA}/regreso`;
