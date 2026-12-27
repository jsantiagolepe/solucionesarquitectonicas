import { describe, expect, it } from "vitest";
import { APP, TIENDAS } from "@/data/app";
import { asociacionAndroid, asociacionApple, responder } from "./app-enlaces";

const SHA = Array.from({ length: 32 }, () => "AB").join(":");
const app = { identificador: "com.x.app", appleTeamId: "ABCDE12345", androidSha256: [SHA] };

describe("enlaces que abren la app", () => {
  it("iPhone: solo las casas; el panel y el portal se quedan en la página", () => {
    const d = asociacionApple(app)!.applinks.details[0];
    expect(d.appIDs).toEqual(["ABCDE12345.com.x.app"]);
    expect(d.components.map((c) => c["/"])).toEqual(["/casas/*", "/casas"]);
  });
  it("Android: con la huella de la firma", () => {
    expect(asociacionAndroid(app)![0].target).toEqual({ namespace: "android_app", package_name: "com.x.app", sha256_cert_fingerprints: [SHA] });
  });
  it("sin datos o con datos mal copiados no se publica nada", async () => {
    expect(asociacionApple({ ...app, appleTeamId: "" })).toBeNull();
    expect(asociacionAndroid({ ...app, androidSha256: ["ab:cd"] })).toBeNull();
    expect(responder(null).status).toBe(404);
    const r = responder(asociacionApple(app));
    expect(r.headers.get("content-type")).toContain("application/json");
  });
  it("data/app.ts: vacío o bien escrito", () => {
    if (APP.appleTeamId) expect(asociacionApple(APP)).not.toBeNull();
    if (APP.androidSha256.length) expect(asociacionAndroid(APP)![0].target.sha256_cert_fingerprints).toEqual(APP.androidSha256);
  });

  it("las tiendas: la de Apple con su país, que sin él da 404", () => {
    expect(TIENDAS.map((t) => t.url)).toEqual([
      expect.stringMatching(/^https:\/\/apps\.apple\.com\/mx\/app\/[\w-]+\/id\d+$/),
      `https://play.google.com/store/apps/details?id=${APP.identificador}`,
    ]);
  });
});
