import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AMUEBLADO } from "@/data/amueblado";
import { HERO, PROYECTOS } from "@/data/proyectos";
import { API_URL, CACHE_TAG, REVALIDATE, aCasa, aHero, aProyecto, getCasa, getCasas, getHero, getProyectos, type ApiPropiedad, type ApiProyecto } from "./api";

const CLD = "https://res.cloudinary.com/demo/image/upload/v1/solucionesarquitectonicas/fotos";

const apiCasa = (cambios: Partial<ApiPropiedad> = {}): ApiPropiedad => ({
  _id: "6ad03583e0b2b55e60e8184d",
  code: "AP-V-01",
  slug: "residencia-volados",
  title: "Residencia Volados",
  saleStatus: "disponible",
  zone: "Fraccionamiento residencial",
  levels: 2,
  price: 4850000,
  oldPrice: 0,
  m2build: 265,
  lotSize: "12 × 25",
  rooms: 4,
  toilets: 3.5,
  parking: 2,
  top: true,
  resume: "Casa terminada.",
  details: ["Doble altura", "  "],
  photos: [`${CLD}/obra-2.webp`, `${CLD}/obra-1.webp`],
  ...cambios,
});

const apiProyecto = (cambios: Partial<ApiProyecto> = {}): ApiProyecto => ({
  slug: "casa-volado",
  title: "Casa Volado",
  category: "render",
  tag: "Residencial · Dos niveles",
  hero: true,
  photos: [`${CLD}/casa-cochera.webp`],
  ...cambios,
});

describe("aCasa (backend → web)", () => {
  it("muebles virtuales: junta los del panel con los hechos por Claude, y gana el panel", () => {
    const [una, otra] = AMUEBLADO;
    const muebles = (cambios: Partial<ApiPropiedad>) => aCasa(apiCasa({ photos: [una.photo, otra.photo], ...cambios }))?.amueblado;
    expect(muebles({})).toEqual([una, otra]);
    const delPanel = { photo: una.photo, espacio: "recamara" as const, minimalista: `${CLD}/panel.webp` };
    expect(muebles({ amueblado: [delPanel] })).toEqual([delPanel, otra]);
    expect(aCasa(apiCasa())).not.toHaveProperty("amueblado");
  });

  it("convierte todos los campos", () => {
    expect(aCasa(apiCasa())).toEqual({
      slug: "residencia-volados",
      code: "AP-V-01",
      title: "Residencia Volados",
      st: "disp",
      zona: "Fraccionamiento residencial",
      niveles: 2,
      price: 4850000,
      m2: 265,
      lote: "12 × 25",
      rec: 4,
      ban: 3.5,
      est: 2,
      images: [`${CLD}/obra-2.webp`, `${CLD}/obra-1.webp`],
      desc: "Casa terminada.",
      ams: ["Doble altura"],
      feature: true,
    });
  });

  it.each([
    ["disponible", "disp"],
    ["preventa", "pre"],
    ["apartada", "res"],
    ["vendida", "sold"],
    [undefined, "disp"],
  ] as const)("estado %s → %s", (saleStatus, st) => {
    expect(aCasa(apiCasa({ saleStatus }))?.st).toBe(st);
  });

  it("preventa con precio anterior y entrega", () => {
    const c = aCasa(apiCasa({ saleStatus: "preventa", oldPrice: 3600000, delivery: "dic 2027", top: false }));
    expect(c).toMatchObject({ st: "pre", old: 3600000, entrega: "dic 2027" });
    expect(c).not.toHaveProperty("feature");
  });

  it("solo deja fotos de Cloudinary (https) o locales", () => {
    const c = aCasa(apiCasa({ photos: ["http://res.cloudinary.com/demo/image/upload/a.jpg", "javascript:alert(1)", "/img/../x", "/img/obra-1.webp", `${CLD}/a.webp`] }));
    expect(c?.images).toEqual(["/img/obra-1.webp", `${CLD}/a.webp`]);
  });

  it("descarta la casa si le falta slug, título o fotos", () => {
    expect(aCasa(apiCasa({ slug: "" }))).toBeNull();
    expect(aCasa(apiCasa({ title: "  " }))).toBeNull();
    expect(aCasa(apiCasa({ photos: [] }))).toBeNull();
    expect(aCasa(apiCasa({ photos: undefined }))).toBeNull();
  });

  it("valores faltantes no rompen la tarjeta", () => {
    const c = aCasa({ code: "X", slug: "x", title: "X", price: 1, photos: [`${CLD}/x.webp`] });
    expect(c).toMatchObject({ zona: "Colima", niveles: 1, m2: 0, lote: "", ams: [], desc: "" });
  });
});

describe("aProyecto / aHero", () => {
  it("convierte un proyecto", () => {
    expect(aProyecto(apiProyecto({ tall: true }))).toEqual({
      slug: "casa-volado",
      title: "Casa Volado",
      cat: "render",
      tag: "Residencial · Dos niveles",
      tall: true,
      images: [`${CLD}/casa-cochera.webp`],
    });
    expect(aProyecto(apiProyecto({ category: "pintura" as never }))?.cat).toBe("render");
    expect(aProyecto(apiProyecto({ photos: [] }))).toBeNull();
  });

  it("el hero son los marcados, en orden, con su primera foto", () => {
    expect(
      aHero([
        apiProyecto({ slug: "a", title: "A", photos: [`${CLD}/a1.webp`, `${CLD}/a2.webp`] }),
        apiProyecto({ slug: "b", title: "B", hero: false }),
        apiProyecto({ slug: "c", title: "C", photos: [`${CLD}/c.webp`] }),
      ]),
    ).toEqual([
      { img: `${CLD}/a1.webp`, name: "A" },
      { img: `${CLD}/c.webp`, name: "C" },
    ]);
  });
});

describe("lectura con respaldo local", () => {
  const fetchMock = vi.fn();
  const responder = (body: unknown, status = 200) =>
    fetchMock.mockImplementation(async () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    fetchMock.mockReset();
  });

  it("usa lo del backend, con ISR de 5 min y la etiqueta de caché", async () => {
    responder([apiCasa(), apiCasa({ slug: "sin-fotos", photos: [] })]);
    const casas = await getCasas();
    expect(casas.map((c) => c.slug)).toEqual(["residencia-volados"]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(API_URL);
    expect(init.next).toEqual({ revalidate: REVALIDATE, tags: [CACHE_TAG] });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("proyectos y hero leen /proyectos", async () => {
    responder([apiProyecto(), apiProyecto({ slug: "b", title: "B", hero: false })]);
    expect((await getProyectos()).map((p) => p.slug)).toEqual(["casa-volado", "b"]);
    expect((await getHero()).map((h) => h.name)).toEqual(["Casa Volado"]);
    expect(fetchMock.mock.calls.every(([url]) => url === `${API_URL}/proyectos`)).toBe(true);
  });

  it("si el backend falla, usa los datos locales", async () => {
    fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));
    expect(await getProyectos()).toBe(PROYECTOS);
    expect(await getHero()).toBe(HERO);
  });

  it("si responde error HTTP o algo que no es lista, usa los locales", async () => {
    responder({ message: "boom" }, 500);
    expect(await getProyectos()).toBe(PROYECTOS);
    responder({ no: "es lista" });
    expect(await getProyectos()).toBe(PROYECTOS);
  });

  it("si todavía no hay datos (lista vacía), usa los locales", async () => {
    responder([]);
    expect(await getProyectos()).toBe(PROYECTOS);
  });

  it("las casas nunca salen de ejemplo: vacío es vacío y un error se propaga, salvo al compilar", async () => {
    responder([]);
    expect(await getCasas()).toEqual([]);
    fetchMock.mockRejectedValue(new Error("caído"));
    await expect(getCasas()).rejects.toThrow("caído");
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    expect(await getCasas()).toEqual([]);
  });

  it("con SOLUCIONES_FALLBACK=off: vacío es vacío y un error se propaga (ISR conserva la última buena)", async () => {
    vi.stubEnv("SOLUCIONES_FALLBACK", "off");
    responder([]);
    expect(await getCasas()).toEqual([]);
    fetchMock.mockRejectedValue(new Error("caído"));
    await expect(getCasas()).rejects.toThrow("caído");
  });

  it("getCasa busca por slug", async () => {
    responder([apiCasa()]);
    expect((await getCasa("residencia-volados"))?.code).toBe("AP-V-01");
    expect(await getCasa("no-existe")).toBeUndefined();
  });
});
