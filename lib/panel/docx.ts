import { inflateRawSync } from "node:zlib";
import { decodificar } from "./carpeta-drive";

// El texto de un Word (.docx): es un zip con el escrito en word/document.xml.
// Solo servidor.

const MAX_XML = 8_000_000;

const documentXml = (zip: Buffer): string | null => {
  // El índice del zip está al final; ahí viene dónde empieza cada archivo.
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) return null;
  let at = zip.readUInt32LE(end + 16);
  for (let left = zip.readUInt16LE(end + 10); left > 0 && zip.readUInt32LE(at) === 0x02014b50; left--) {
    const method = zip.readUInt16LE(at + 10);
    const size = zip.readUInt32LE(at + 20);
    const nameLength = zip.readUInt16LE(at + 28);
    const start = zip.readUInt32LE(at + 42);
    if (zip.toString("utf8", at + 46, at + 46 + nameLength) === "word/document.xml") {
      const data = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28);
      const body = zip.subarray(data, data + size);
      return (method === 8 ? inflateRawSync(body, { maxOutputLength: MAX_XML }) : body).toString("utf8");
    }
    at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  return null;
};

/** Vacío si no es un .docx que se pueda leer. */
export const docxText = (bytes: Uint8Array): string => {
  try {
    const xml = documentXml(Buffer.from(bytes)) ?? "";
    return decodificar(xml.replace(/<\/w:p>|<w:br\/>/g, "\n").replace(/<w:tab\/>/g, " ").replace(/<[^>]+>/g, ""))
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  } catch {
    return "";
  }
};
