import { describe, expect, it } from "vitest";
import { plantillaEtapas, validarDocumentos, validarEtapas, validarPagos, validarPartidas } from "@/lib/panel/portal-forms";
import { validarCliente, clienteVacio } from "@/lib/panel/forms";
import { diasRestantes, etapasDe, fechaCorta, iniciales, mesAnio, partirTitulo, resumenPagos, semanas } from "./vista";

const obra = { title: "Casa", stage: "Obra gris", progress: 50, delivery: "", resident: "", location: "", photos: [], startDate: "", endDate: "", etapas: [], partidas: [], updatedAt: null, avances: [], oficiales: [] };

describe("portal del cliente", () => {
  it("fechas y textos", () => {
    expect(fechaCorta("2027-01-15")).toBe("15 ene 2027");
    expect(mesAnio("2027-04-15")).toBe("Abril 2027");
    expect(mesAnio("")).toBe("");
    expect(partirTitulo("Residencia Blanca")).toEqual(["Residencia", "Blanca."]);
    expect(partirTitulo("Casa")).toEqual(["", "Casa."]);
    expect(iniciales("Familia Ramírez")).toBe("FR");
    expect(iniciales("Julio Santiago")).toBe("JS");
  });

  it("semana de obra y días restantes", () => {
    const hoy = new Date(2026, 11, 19);
    expect(semanas("2026-05-04", "2027-04-15", hoy)).toEqual({ actual: 33, total: 50 });
    expect(semanas("2027-01-01", "", hoy)).toEqual({ actual: 0, total: null });
    expect(semanas("", "", hoy)).toBeNull();
    expect(semanas("2025-01-01", "2025-06-01", hoy)?.actual).toBe(22); // no pasa del total
    expect(diasRestantes("2027-04-15", hoy)).toBe(117);
    expect(diasRestantes("2026-01-01", hoy)).toBe(0);
  });

  it("sin etapas capturadas usa la plantilla según la etapa general, sin actividades", () => {
    const e = etapasDe(obra);
    expect(e.findIndex((x) => x.status === "now")).toBe(5);
    expect(e[5].name).toBe("Obra gris");
    expect(e.every((x) => x.tasks.length === 0)).toBe(true);
    expect(etapasDe({ ...obra, etapas: [{ name: "Única", dates: "", status: "now", description: "", photo: "", tasks: [] }] })).toHaveLength(1);
  });

  it("resumen de pagos", () => {
    const pagos = [
      { concept: "A", date: "", amount: 1000, status: "pagado" as const },
      { concept: "B", date: "2027-01-15", amount: 500, status: "proximo" as const },
      { concept: "C", date: "", amount: 500, status: "programado" as const },
    ];
    expect(resumenPagos(2000, 0, pagos)).toMatchObject({ pagado: 1000, enProximo: 500, porPagar: 500, pct: 50, total: 2000 });
    expect(resumenPagos(2000, 300, [])).toMatchObject({ pagado: 300, proximo: null, porPagar: 1700, pct: 15 });
    expect(resumenPagos(0, 0, [])).toMatchObject({ pct: 0, total: 0 });
  });
});

describe("formularios del portal", () => {
  it("plantilla de etapas marca las anteriores como terminadas", () => {
    const e = plantillaEtapas(6);
    expect(e.slice(0, 6).every((x) => x.status === "done" && x.tasks.every((t) => t.done))).toBe(true);
    expect(e[6]).toMatchObject({ name: "Acabados", status: "now" });
    expect(e[7].status).toBe("todo");
  });

  it("valida etapas, partidas, pagos y documentos", () => {
    const err: string[] = [];
    expect(validarEtapas([{ name: " A ", dates: "", status: "now", description: "", photo: "", tasks: [{ name: " ", done: true }, { name: "x", done: false }] }], err)).toEqual([{ name: "A", dates: "", status: "now", description: "", photo: "", tasks: [{ name: "x", done: false }] }]);
    expect(err).toEqual([]);
    validarEtapas([{ name: "A", dates: "", status: "now", description: "", photo: "", tasks: [] }, { name: "B", dates: "", status: "now", description: "", photo: "http://x", tasks: [] }], err);
    expect(err).toEqual(["La foto de una etapa debe ser un enlace https.", "Solo una etapa puede estar en curso."]);
    expect(validarPartidas([{ name: "Pintura", progress: "15" }, { name: "", progress: "0" }], [])).toEqual([{ name: "Pintura", progress: 15 }]);
    const e2: string[] = [];
    expect(validarPagos([{ concept: "Anticipo", date: "2026-02-05", amount: "1,245,000", status: "pagado" }], e2)).toEqual([{ concept: "Anticipo", date: "2026-02-05", amount: 1245000, status: "pagado" }]);
    validarDocumentos([{ name: "Contrato", detail: "", status: "", tone: "ok", url: "javascript:alert(1)" }], e2);
    expect(e2).toHaveLength(1);
  });

  it("con pagos, lo abonado del cliente sale de los pagados", () => {
    const v = validarCliente({ ...clienteVacio("AP-1"), name: "Ana", contractAmount: "2000", paid: "5", payments: [{ concept: "A", date: "", amount: "800", status: "pagado" }, { concept: "B", date: "", amount: "400", status: "proximo" }] });
    expect(v.datos).toMatchObject({ paid: 800, payments: [{ amount: 800 }, { amount: 400 }] });
  });
});
