/* La app de iPhone y Android. Lo que falta por llenar se deja vacío: mientras
   esté así, esa parte simplemente no se publica. Nada de esto es secreto. */
export const APP = {
  identificador: "com.solucionesenarquitectura.app", // el mismo en las dos tiendas
  /** Apple Developer > Membership > Team ID (10 caracteres). */
  appleTeamId: "663DBHN49C",
  /** Play Console > Integridad de la app > Certificado de la clave de firma > SHA-256 ("AB:CD:…"). */
  androidSha256: [
    // La llave de Julio (scripts/huella-android.sh en la app). Cuando la app esté en Google
    // Play hay que agregar la de Play, que es la que firma la que se descarga de la tienda.
    "8F:E5:64:45:B9:09:20:76:D6:A1:7F:63:15:C4:BE:4D:C5:CD:29:32:6A:74:9D:F1:DB:0A:3A:44:B7:C3:9C:C8",
  ] as string[],
};
