/* La app de iPhone y Android. Lo que falta por llenar se deja vacío: mientras
   esté así, esa parte simplemente no se publica. Nada de esto es secreto. */
export const APP = {
  identificador: "com.solucionesenarquitectura.app", // el mismo en las dos tiendas
  /** Apple Developer > Membership > Team ID (10 caracteres). */
  appleTeamId: "663DBHN49C",
  /** Play Console > Integridad de la app > Certificado de la clave de firma > SHA-256 ("AB:CD:…"). */
  androidSha256: [
    // La llave de Julio (scripts/huella-android.sh en la app): la que se instala desde la Mac.
    "8F:E5:64:45:B9:09:20:76:D6:A1:7F:63:15:C4:BE:4D:C5:CD:29:32:6A:74:9D:F1:DB:0A:3A:44:B7:C3:9C:C8",
    // Las tres con que firma Google Play la que se descarga de la tienda: una para Android 16
    // y anteriores, y dos para Android 17 en adelante.
    "70:BB:7E:A7:B8:AD:92:38:D0:59:26:0F:61:77:95:01:65:13:C8:CD:16:B0:A7:F6:CD:73:98:F5:50:37:4B:0F",
    "43:9F:1E:BE:E5:B7:D3:A9:71:FA:7A:13:69:52:F4:1D:FF:A3:5C:71:D4:EF:D8:41:5A:AB:A0:6E:EA:3F:72:9E",
    "BE:19:68:97:6F:C7:D7:A6:1F:65:57:00:D9:45:68:22:E2:AD:4D:54:81:09:F8:66:77:5B:4E:3D:79:BB:AD:E7",
  ] as string[],
};

/** Dónde se descarga. La de Apple lleva "/mx/" a propósito: la app solo está en la
    tienda de México y sin el país el enlace da error 404. */
export const TIENDAS = [
  { equipo: "iPhone", tienda: "App Store", medir: "app_iphone", url: "https://apps.apple.com/mx/app/soluciones-en-arquitectura/id6851905716" },
  { equipo: "Android", tienda: "Google Play", medir: "app_android", url: `https://play.google.com/store/apps/details?id=${APP.identificador}` },
] as const;
