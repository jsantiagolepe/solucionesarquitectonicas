import { describe, expect, it } from "vitest";
import { SITE, mapsLinks, waLink } from "@/data/site";
import { VISITA_MS, accionDe, elegirLlegada, llegadaDe, lugarDe } from "./medir";
import { esElSitio, redDe } from "./medir-servidor";

describe("qué se tocó", () => {
  it.each([
    [waLink("Hola"), "whatsapp"],
    ["https://wa.me/?text=Mira%20esta%20casa", "compartir_whatsapp"],
    ["https://www.facebook.com/sharer/sharer.php?u=x", "compartir_facebook"],
    [SITE.facebook, "facebook"],
    [`mailto:${SITE.email}`, "correo"],
    [mapsLinks().route, "como_llegar"],
    ["/login", "acceso"],
    ["/casas/puntorioja01", null], // la cuenta la página que abre
    ["#venta", null],
    ["https://policies.google.com/", null],
    [null, null],
  ])("%s → %s", (href, accion) => expect(accionDe({ href })).toBe(accion));

  it("las opciones del menú, igual en la portada que en las demás páginas", () => {
    for (const href of ["#proyectos", "/#proyectos"]) expect(accionDe({ href, enMenu: true })).toBe("menu_proyectos");
    for (const href of ["#venta", "/casas"]) expect(accionDe({ href, enMenu: true })).toBe("menu_venta");
    expect(accionDe({ href: "/login", enMenu: true })).toBe("menu_acceso");
  });

  it("data-medir manda sobre el enlace", () => expect(accionDe({ medir: "comprar_casa", href: "/casas" })).toBe("comprar_casa"));

  it("en qué parte de la página", () => {
    const en = (cambio: object) => lugarDe({ enPie: false, enMenu: false, ruta: "/", ...cambio });
    expect(en({ enPie: true })).toBe("pie");
    expect(en({ enMenu: true })).toBe("menu");
    expect(en({ seccion: "contacto" })).toBe("contacto");
    expect(en({ ruta: "/casas/puntorioja01" })).toBe("ficha");
    expect(en({ ruta: "/privacidad", seccion: "derechos" })).toBe("pagina");
  });
});

describe("de dónde llegó", () => {
  const propio = "www.solucionesenarquitectura.com";

  it("solo el dominio de la otra página, y los UTM del enlace", () => {
    expect(llegadaDe("", "https://l.facebook.com/l.php?u=secreto", propio)).toEqual({ referente: "l.facebook.com" });
    expect(llegadaDe("?utm_source=facebook&utm_campaign=Punto%20%20Rioja&fbclid=abc123", "", propio)).toEqual({ utmSource: "facebook", utmCampaign: "Punto Rioja", fbclid: true });
    expect(llegadaDe("?q=1", `https://${propio}/casas`, propio)).toEqual({});
    expect(llegadaDe("", "android-app://com.google.android.gm/", propio)).toEqual({});
  });

  it("el origen dura 30 minutos, salvo que llegue por otro lado", () => {
    const facebook = { en: 1000, llegada: { referente: "l.facebook.com" } };
    expect(elegirLlegada({}, facebook, 1000 + VISITA_MS - 1)).toBe(facebook);
    expect(elegirLlegada({}, facebook, 1000 + VISITA_MS).llegada).toEqual({});
    expect(elegirLlegada({ referente: "www.google.com" }, facebook, 2000).llegada).toEqual({ referente: "www.google.com" });
  });
});

describe("lo que agrega el servidor", () => {
  it("solo cuenta el sitio publicado", () => {
    expect(esElSitio(SITE.url)).toBe(true);
    expect(esElSitio(SITE.url.replace("www.", ""))).toBe(true);
    for (const otro of [null, "null", "http://localhost:3000", "https://solucionesarquitectonicas-git-x.vercel.app", "https://otra.com"]) expect(esElSitio(otro)).toBe(false);
  });

  it("ciudad con acentos y la IP real; sin cabeceras, solo el navegador", () => {
    const h = new Headers({ "user-agent": "Safari", "x-real-ip": "189.1.2.3", "x-vercel-ip-country": "MX", "x-vercel-ip-country-region": "COL", "x-vercel-ip-city": "Villa%20de%20%C3%81lvarez" });
    expect(redDe(h)).toEqual({ ua: "Safari", ip: "189.1.2.3", pais: "MX", estado: "COL", ciudad: "Villa de Álvarez" });
    expect(redDe(new Headers({ "x-vercel-ip-city": "%E0%A4%A" }))).toEqual({ ua: "" });
  });
});
