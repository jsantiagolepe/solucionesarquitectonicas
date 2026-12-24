/* Archivos que ligan el dominio con la app: con ellos, un enlace /casas/<slug>
   abre la ficha en la app si está instalada; si no, abre la página de siempre. */

export interface DatosApp { identificador: string; appleTeamId: string; androidSha256: string[] }

/** iPhone: /.well-known/apple-app-site-association. null = todavía sin equipo de Apple. */
export function asociacionApple(app: DatosApp) {
  if (!/^[A-Z0-9]{10}$/.test(app.appleTeamId)) return null;
  return {
    applinks: {
      details: [{ appIDs: [`${app.appleTeamId}.${app.identificador}`], components: [{ "/": "/casas/*", comment: "Ficha de una casa" }, { "/": "/casas" }] }],
    },
  };
}

/** Android: /.well-known/assetlinks.json. null = todavía sin huella de la firma. */
export function asociacionAndroid(app: DatosApp) {
  const huellas = app.androidSha256.filter((h) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(h));
  if (!huellas.length) return null;
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: app.identificador, sha256_cert_fingerprints: huellas },
    },
  ];
}

export const responder = (datos: object | null) =>
  datos ? Response.json(datos, { headers: { "cache-control": "public, max-age=3600" } }) : new Response(null, { status: 404 });
