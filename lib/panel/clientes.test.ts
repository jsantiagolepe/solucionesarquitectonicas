import { describe, expect, it } from "vitest";
import { clienteAForm, clienteVacio, generarPassword, mensajeAcceso, sugerirUsuario, USUARIO_OK, validarCliente } from "./forms";
import type { Cliente } from "./tipos";

const base = { ...clienteVacio("AP-2027-001"), name: "Familia Ramírez", contractAmount: "2,400,000", paid: "900000" };

describe("clientes de obra", () => {
  it("valida y normaliza el formulario", () => {
    const v = validarCliente({ ...base, contract: "ap-2027-001", email: "Ana@Correo.MX", rfc: "rara800101abc" });
    expect(v.errores).toEqual([]);
    expect(v.datos).toMatchObject({ contract: "AP-2027-001", email: "ana@correo.mx", rfc: "RARA800101ABC", contractAmount: 2400000, paid: 900000, obraId: null });
  });

  it("rechaza datos malos", () => {
    expect(validarCliente({ ...base, name: "" }).errores).toContain("Escribe el nombre del cliente.");
    expect(validarCliente({ ...base, contract: "AP 01" }).errores.length).toBe(1);
    expect(validarCliente({ ...base, email: "no-es-correo" }).errores).toContain("El correo no es válido.");
    expect(validarCliente({ ...base, paid: "3000000" }).errores).toContain("Lo abonado no puede ser mayor que el contrato.");
  });

  it("pasa la obra elegida", () => {
    expect(validarCliente({ ...base, obraId: "abc123" }).datos?.obraId).toBe("abc123");
  });

  it("clienteAForm convierte lo del backend", () => {
    const c = { _id: "1", name: "Ana", contract: "AP-1", email: "", phone: "312", address: "", rfc: "", obraId: null, modelo: "Patio", contractAmount: 100, paid: 0, balance: 100, seller: "", status: "Entregado", notes: "", username: null, accessEnabled: false, lastLoginAt: null } as unknown as Cliente;
    const f = clienteAForm(c);
    expect(f).toMatchObject({ obraId: "", contractAmount: "100", paid: "", status: "Entregado", modelo: "Patio" });
  });

  it("sugiere un usuario válido para el portal", () => {
    expect(sugerirUsuario("Familia Ramírez")).toBe("familia.ramirez");
    expect(sugerirUsuario("Ana")).toBe("ana.obra");
    expect(sugerirUsuario("")).toBe("cliente.obra");
    for (const n of ["Familia Ramírez", "Ana", "", "José Ñúñez de la Torre y Hernández Villaseñor"]) expect(USUARIO_OK.test(sugerirUsuario(n))).toBe(true);
  });

  it("genera contraseñas de 14 caracteres sin letras confusas", () => {
    let i = 0;
    expect(generarPassword(() => i++ % 3)).toBe("abca-bcab-cabc");
    for (let k = 0; k < 50; k++) {
      const p = generarPassword();
      expect(p).toMatch(/^[a-zA-Z2-9]{4}-[a-zA-Z2-9]{4}-[a-zA-Z2-9]{4}$/);
      expect(p).not.toMatch(/[0O1lI]/);
    }
  });

  it("arma el mensaje para el cliente", () => {
    const m = mensajeAcceso("Ana", "ana.obra", "abcd-efgh-jkmn", "https://x.mx/login");
    expect(m).toContain("https://x.mx/login");
    expect(m).toContain("Usuario: ana.obra");
    expect(m).toContain("Contraseña: abcd-efgh-jkmn");
  });
});
