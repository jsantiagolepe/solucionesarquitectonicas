import { describe, expect, it } from "vitest";
import { columna, enlaceCalendario, hoyColima, vence } from "./tablero";
import type { TareaTablero } from "./tipos";

const t = (x: Partial<TareaTablero>): TareaTablero => ({ _id: "1", titulo: "Subir modelo", nota: "", puesto: "arquitectura", estado: "pendiente", fecha: "", hora: "", creadaPor: { id: "", nombre: "" }, hechaEn: null, createdAt: null, enCalendario: false, ...x });
const HOY = "2026-12-22";

describe("tablero de tareas", () => {
  it("hoy es el de Colima, no el del servidor", () => {
    expect(hoyColima(new Date("2026-12-23T03:00:00Z"))).toBe("2026-12-22"); // 9 p.m. del 22 en Colima
    expect(hoyColima(new Date("2026-12-23T07:00:00Z"))).toBe("2026-12-23");
  });

  it("vence: hoy, mañana, vencida, otro año y ya hecha", () => {
    expect(vence(t({}), HOY)).toBeNull();
    expect(vence(t({ fecha: HOY, hora: "10:30" }), HOY)).toEqual({ texto: "Hoy, 10:30", tono: "warn" });
    expect(vence(t({ fecha: "2026-12-23" }), HOY)?.texto).toBe("Mañana");
    expect(vence(t({ fecha: "2026-12-21" }), HOY)).toEqual({ texto: "Venció ayer", tono: "bad" });
    expect(vence(t({ fecha: "2026-12-28" }), HOY)?.texto).toBe("lun 28 dic");
    expect(vence(t({ fecha: "2027-01-04" }), HOY)?.texto).toBe("lun 4 ene 2027");
    expect(vence(t({ fecha: "2026-12-01", estado: "hecha" }), HOY)?.tono).toBe("off");
  });

  it("columna: lo que urge primero, sin fecha al final; hechas de la más reciente a la más vieja", () => {
    const lista = [t({ _id: "sin" }), t({ _id: "28", fecha: "2026-12-28" }), t({ _id: "24-10", fecha: "2026-12-24", hora: "10:00" }), t({ _id: "24-08", fecha: "2026-12-24", hora: "08:00" }), t({ _id: "h1", estado: "hecha", hechaEn: "2026-12-20" }), t({ _id: "h2", estado: "hecha", hechaEn: "2026-12-21" })];
    expect(columna(lista, "pendiente").map((x) => x._id)).toEqual(["24-08", "24-10", "28", "sin"]);
    expect(columna(lista, "hecha").map((x) => x._id)).toEqual(["h2", "h1"]);
  });

  it("enlace a Google Calendar: todo el día, con hora y cerca de medianoche", () => {
    const fechas = (x: Partial<TareaTablero>) => new URL(enlaceCalendario(t(x))!).searchParams.get("dates");
    expect(enlaceCalendario(t({}))).toBeNull();
    expect(fechas({ fecha: "2026-12-31" })).toBe("20261231/20270101");
    expect(fechas({ fecha: "2026-12-28", hora: "10:30" })).toBe("20261228T103000/20261228T113000");
    expect(fechas({ fecha: "2026-12-31", hora: "23:15" })).toBe("20261231T231500/20270101T001500");
    expect(new URL(enlaceCalendario(t({ fecha: HOY, titulo: "Fotos & planos" }))!).searchParams.get("text")).toBe("Fotos & planos");
  });
});
