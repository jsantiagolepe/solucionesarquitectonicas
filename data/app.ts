/* La app de iPhone y Android. Lo que falta por llenar se deja vacío: mientras
   esté así, esa parte simplemente no se publica. Nada de esto es secreto. */
export const APP = {
  identificador: "com.solucionesenarquitectura.app", // el mismo en las dos tiendas
  /** Apple Developer > Membership > Team ID (10 caracteres). */
  appleTeamId: "",
  /** Play Console > Integridad de la app > Certificado de la clave de firma > SHA-256 ("AB:CD:…"). */
  androidSha256: [] as string[],
};
