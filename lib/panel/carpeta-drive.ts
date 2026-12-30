// Una carpeta compartida de Google Drive ("Cualquier persona con el enlace"):
// se lee su lista pública, sin llaves ni permisos. Lógica pura, sin red.

export interface DriveFile {
  id: string;
  name: string;
}

/** Cómo se lee la ficha: texto, documento de Google o Word. */
export type TextKind = "text" | "gdoc" | "docx";
export interface DriveText extends DriveFile {
  kind: TextKind;
}

export interface DriveFolder {
  title: string;
  /** En orden natural: foto-2 antes que foto-10. */
  photos: DriveFile[];
  texts: DriveText[];
  /** Cuántas carpetas trae adentro (no se abren). */
  folders: number;
}

const ID = /^[\w-]{10,100}$/;
export const isDriveId = (value: unknown): value is string => typeof value === "string" && ID.test(value);
const IMAGE_NAME = /\.(jpe?g|png|webp|heic|heif)$/i;

/** El id de la carpeta a partir del enlace que da Drive; null si no es de una carpeta. */
export const folderIdFrom = (link: string): string | null => {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "drive.google.com") return null;
  const id = /\/folders\/([^/]+)/.exec(url.pathname)?.[1] ?? (/^\/(open|embeddedfolderview)$/.test(url.pathname) ? url.searchParams.get("id") : null);
  return id && ID.test(id) ? id : null;
};

export const folderListUrl = (id: string) => `https://drive.google.com/embeddedfolderview?id=${id}`;
export const docTextUrl = (id: string) => `https://docs.google.com/document/d/${id}/export?format=txt`;
export const fileUrl = (id: string) => `https://drive.usercontent.google.com/download?id=${id}&export=download`;
/** La foto que Google entrega ya en JPEG y de hasta `side` px (nunca la agranda). */
export const drivePhotoUrl = (id: string, side: number) => `https://lh3.googleusercontent.com/d/${id}=s${side}-rj`;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decodificar = (html: string) =>
  html.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) =>
    dec || hex ? String.fromCodePoint(Math.min(parseInt(dec ?? hex, dec ? 10 : 16), 0x10ffff)) : (ENTITIES[name] ?? all)
  );

const textKind = (type: string, name: string): TextKind | null => {
  if (type === "application/vnd.google-apps.document") return "gdoc";
  if (/wordprocessingml/.test(type) || /\.docx$/i.test(name)) return "docx";
  return type === "text/plain" || type === "text/markdown" || /\.(txt|md)$/i.test(name) ? "text" : null;
};

/** Lee la lista de la carpeta; null si la página no es una lista de Drive (carpeta privada). */
export const parseFolder = (html: string): DriveFolder | null => {
  if (!html.includes("flip-entries")) return null;
  const folder: DriveFolder = { title: decodificar(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? ""), photos: [], texts: [], folders: 0 };
  for (const entry of html.split(/<div class="flip-entry"/).slice(1)) {
    const id = /id="entry-([\w-]+)"/.exec(entry)?.[1];
    const name = decodificar(/class="flip-entry-title">([^<]*)</.exec(entry)?.[1] ?? "").trim();
    const type = /\/type\/([\w.+-]+\/[\w.+-]+)/.exec(entry)?.[1] ?? "";
    if (!id || !ID.test(id)) continue;
    if (/href="[^"]*\/folders\//.test(entry)) folder.folders++;
    else if (type.startsWith("image/") || IMAGE_NAME.test(name)) folder.photos.push({ id, name: name || `${id}.jpg` });
    else {
      const kind = textKind(type, name);
      if (kind) folder.texts.push({ id, name, kind });
    }
  }
  folder.photos.sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }));
  return folder;
};
