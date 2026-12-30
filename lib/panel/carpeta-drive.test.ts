import { describe, expect, it } from "vitest";
import { drivePhotoUrl, folderIdFrom, parseFolder } from "./carpeta-drive";

const ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz012345";

// Como la entrega embeddedfolderview (dic 2026).
const entry = (id: string, name: string, type: string, href = `https://drive.google.com/file/d/${id}/view?usp=drive_web`) =>
  `<div class="flip-entry" id="entry-${id}" tabindex="0" role="link"><div class="flip-entry-info"><a href="${href}" target="_blank"><div class="flip-entry-list-icon"><img src="https://drive-thirdparty.googleusercontent.com/16/type/${type}" alt=""/></div><div class="flip-entry-title">${name}</div></a></div></div>`;
const page = (...entries: string[]) => `<html><head><title>Casa &amp; roof - $3,780,000</title></head><body><div class="flip-entries">${entries.join("")}</div></body></html>`;

describe("folderIdFrom", () => {
  it("saca el id de los enlaces de carpeta", () => {
    expect(folderIdFrom(`https://drive.google.com/drive/folders/${ID}?usp=drive_link`)).toBe(ID);
    expect(folderIdFrom(` https://drive.google.com/drive/u/0/folders/${ID} `)).toBe(ID);
    expect(folderIdFrom(`https://drive.google.com/open?id=${ID}`)).toBe(ID);
  });

  it("rechaza lo que no es una carpeta de Drive", () => {
    expect(folderIdFrom(`https://drive.google.com/file/d/${ID}/view`)).toBeNull();
    expect(folderIdFrom(`https://otro.com/drive/folders/${ID}`)).toBeNull();
    expect(folderIdFrom(`https://drive.google.com/drive/folders/a%2F..%2Fb`)).toBeNull();
    expect(folderIdFrom("hola")).toBeNull();
  });
});

describe("parseFolder", () => {
  it("separa fotos, ficha y carpetas, y ordena las fotos por número", () => {
    const folder = parseFolder(
      page(
        entry("txt00000001", "Ficha.txt", "text/plain"),
        entry("doc00000001", "Datos de la casa", "application/vnd.google-apps.document"),
        entry("word0000001", "Ficha.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
        entry("foto0000010", "NB_-10.png", "image/png"),
        entry("foto0000002", "NB_-2.png", "image/png"),
        entry("foto0000003", "IMG&#39;3.HEIC", "application/octet-stream"),
        entry("video000001", "recorrido.mp4", "video/mp4"),
        entry("carpeta0001", "Planos", "application/vnd.google-apps.folder", "https://drive.google.com/drive/folders/carpeta0001")
      )
    );
    expect(folder?.title).toBe("Casa & roof - $3,780,000");
    expect(folder?.photos.map((p) => p.name)).toEqual(["IMG'3.HEIC", "NB_-2.png", "NB_-10.png"]);
    expect(folder?.texts).toEqual([
      { id: "txt00000001", name: "Ficha.txt", kind: "text" },
      { id: "doc00000001", name: "Datos de la casa", kind: "gdoc" },
      { id: "word0000001", name: "Ficha.docx", kind: "docx" },
    ]);
    expect(folder?.folders).toBe(1);
  });

  it("una carpeta vacía no es lo mismo que una privada", () => {
    expect(parseFolder(page())?.photos).toEqual([]);
    expect(parseFolder("<html><title>Sign in</title></html>")).toBeNull();
  });
});

it("pide la foto ya reducida y en JPEG", () => {
  expect(drivePhotoUrl("abc", 2560)).toBe("https://lh3.googleusercontent.com/d/abc=s2560-rj");
});
