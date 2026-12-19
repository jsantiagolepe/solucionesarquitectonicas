/* Fotos de Cloudinary a la medida: inserta f_auto,q_auto,c_limit,w_<ancho>
   después de /image/upload/. Una foto local (/img/…) o de otro lado queda igual.
   (next/image ya optimiza solo; esto es para los <img> sueltos, como la galería.) */
const UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

export function cld(src: string, ancho: number): string {
  const m = UPLOAD.exec(src);
  if (!m) return src;
  // Si ya trae transformación (f_auto,…), no se agrega otra.
  if (/^[a-z]{1,3}_[^/]*\//.test(m[2])) return src;
  return `${m[1]}f_auto,q_auto,c_limit,w_${Math.round(ancho)}/${m[2]}`;
}
