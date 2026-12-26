"use server";

/* Acciones del panel. Solo REENVÍAN al backend con el token del panel: quien
   valida y decide si se puede es el backend (SolucionesAdminGuard + DTOs).
   Después de un cambio que se ve en la página pública (casas, proyectos) se
   invalida su caché para que aparezca de inmediato. */

import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAG } from "@/lib/api";
import {
  validarCasa, validarCliente, validarModelo, validarObra, validarOficial, validarProyecto, USUARIO_OK,
  type CasaForm, type ClienteForm, type ModeloForm, type ObraForm, type OficialForm, type ProyectoForm,
} from "@/lib/panel/forms";
import { altaDeCasa, identidadCasa } from "@/lib/panel/alta-casa";
import {
  cambiosObras, validarCompra, validarProveedor, validarTrabajador,
  type CompraForm, type ProveedorForm, type TrabajadorForm,
} from "@/lib/panel/operacion";
import { LOGO_SLOTS, MAX_NOMBRE_LOGO, type LogoSlot } from "@/lib/panel/logos";
import type { Red, TipoMultimedia } from "@/lib/panel/multimedia";
import { isRedirect, panelFetch, panelJson, requireAdmin } from "@/lib/panel/session";
import { PUESTOS, type DatosTablero, type Obra, type Oficial, type Puesto, type Resultado, type ResultadoTablero, type SaleStatus, type TareaEstado } from "@/lib/panel/tipos";
import { esLinkCorto, leerCoordenadas, validarUbicacion, type UbicacionForm } from "@/lib/panel/ubicacion";

const mensaje = (body: { message?: string | string[] }) => (Array.isArray(body.message) ? body.message.join(" ") : body.message);

async function mutar(path: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown): Promise<Resultado> {
  try {
    const res = await panelFetch(path, {
      method,
      headers: body !== undefined ? { "content-type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string | string[]; response?: boolean; id?: string };
    if (!res.ok) return { ok: false, message: mensaje(data) || `El servidor respondió ${res.status}.` };
    if (data.response === false) return { ok: false, message: mensaje(data) || "No se pudo guardar." };
    return { ok: true, message: mensaje(data) || "Listo.", id: data.id };
  } catch (error) {
    if (isRedirect(error)) throw error;
    return { ok: false, message: "No se pudo conectar con el servidor. Inténtalo de nuevo." };
  }
}

function refrescar(publico: boolean) {
  revalidatePath("/admin", "layout");
  if (publico) {
    // La página pública lee del backend con la etiqueta CACHE_TAG: se
    // regenera en la siguiente visita, sin esperar los 5 minutos.
    revalidateTag(CACHE_TAG, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/casas");
  }
}

async function con(publico: boolean, r: Promise<Resultado>) {
  const res = await r;
  if (res.ok) refrescar(publico);
  return res;
}

const idOk = (id: string) => /^[a-f0-9]{24}$/i.test(id);
const invalido: Resultado = { ok: false, message: "Registro no válido." };

/* ---------------- Casas en venta ---------------- */

export async function guardarCasa(id: string | null, form: CasaForm): Promise<Resultado> {
  if (id && !idOk(id)) return invalido;
  // Al dar de alta, nombre, código y dirección los pone el backend según el
  // fraccionamiento, con el número que siga EN ESE momento (igual que para la
  // app). Aquí solo se calculan para revisar el formulario.
  const auto = id ? null : identidadCasa(form.colony, []);
  if (!id && !auto) return { ok: false, message: "Elige el fraccionamiento." };
  const { datos, errores } = validarCasa({ ...form, ...auto });
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id) return con(true, mutar(`/${id}`, "PATCH", datos));
  return con(true, mutar("", "POST", altaDeCasa(datos)));
}

export async function cambiarEstadoCasa(id: string, saleStatus: SaleStatus): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(true, mutar("/updateSaleStatus", "PATCH", { id, saleStatus }));
}

export async function publicarCasa(id: string, status: boolean): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(true, mutar(`/${id}`, "PATCH", { status }));
}

export async function borrarCasa(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(true, mutar("", "DELETE", { id }));
}

/* ---------------- Estudio: obras y modelos ---------------- */

/** `residenteId`: a quién se eligió de la lista (null = nadie; undefined = no se tocó). */
export async function guardarObra(id: string | null, form: ObraForm, residenteId?: string | null): Promise<Resultado> {
  if (residenteId !== undefined) return conResidente(id, form, residenteId);
  const { datos, errores } = validarObra(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  return con(false, id ? mutar(`/obras/${id}`, "PATCH", datos) : mutar("/obras", "POST", datos));
}

// Quién lleva la obra lo cambia el backend en una sola operación (nombre en la
// obra + acceso del residente); la app usa la misma.
async function conResidente(id: string | null, form: ObraForm, residenteId: string | null): Promise<Resultado> {
  if ((id && !idOk(id)) || (residenteId && !idOk(residenteId))) return invalido;
  const { datos, errores } = validarObra(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  const { resident: _nombre, ...resto } = datos; // el nombre lo pone el backend
  const r = await (id ? mutar(`/obras/${id}`, "PATCH", resto) : mutar("/obras", "POST", resto));
  const obraId = id ?? r.id;
  if (r.ok && obraId && (id || residenteId)) {
    const paso = await mutar(`/obras/${obraId}/residente`, "PUT", { residenteId });
    refrescar(false);
    if (!paso.ok) return { ok: false, id: obraId, message: `La obra se guardó, pero no se pudo cambiar el residente: ${paso.message}` };
  } else if (r.ok) refrescar(false);
  return r;
}

export async function borrarObra(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/obras/${id}`, "DELETE"));
}

export async function guardarModelo(id: string | null, form: ModeloForm): Promise<Resultado> {
  const { datos, errores } = validarModelo(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  return con(false, id ? mutar(`/modelos/${id}`, "PATCH", datos) : mutar("/modelos", "POST", datos));
}

export async function borrarModelo(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/modelos/${id}`, "DELETE"));
}

/* ---------------- Página web: portafolio ---------------- */

export async function guardarProyecto(id: string | null, form: ProyectoForm): Promise<Resultado> {
  const { datos, errores } = validarProyecto(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  return con(true, id ? mutar(`/proyectos/${id}`, "PATCH", datos) : mutar("/proyectos", "POST", datos));
}

export async function cambiarProyecto(id: string, cambios: { hero?: boolean; status?: boolean }): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  const limpio: Record<string, boolean> = {};
  if (typeof cambios.hero === "boolean") limpio.hero = cambios.hero;
  if (typeof cambios.status === "boolean") limpio.status = cambios.status;
  return con(true, mutar(`/proyectos/${id}`, "PATCH", limpio));
}

export async function borrarProyecto(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(true, mutar(`/proyectos/${id}`, "DELETE"));
}

/* ---------------- Operación: personal, proveedores y compras de material ---------------- */

export async function guardarTrabajador(id: string | null, form: TrabajadorForm): Promise<Resultado> {
  const { datos, errores } = validarTrabajador(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  return con(false, id ? mutar(`/personal/${id}`, "PATCH", datos) : mutar("/personal", "POST", datos));
}

export async function borrarTrabajador(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/personal/${id}`, "DELETE"));
}

export async function guardarProveedor(id: string | null, form: ProveedorForm): Promise<Resultado> {
  const { datos, errores } = validarProveedor(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  return con(false, id ? mutar(`/proveedores/${id}`, "PATCH", datos) : mutar("/proveedores", "POST", datos));
}

export async function borrarProveedor(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/proveedores/${id}`, "DELETE"));
}

export async function guardarCompra(id: string | null, form: CompraForm): Promise<Resultado> {
  const { datos, errores } = validarCompra(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  return con(false, id ? mutar(`/compras/${id}`, "PATCH", datos) : mutar("/compras", "POST", datos));
}

export async function borrarCompra(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/compras/${id}`, "DELETE"));
}

/* ---------------- Logos para las fotos de casas ---------------- */

export async function guardarLogo(slot: LogoSlot, cambios: { label?: string; url?: string; porDefecto?: true }): Promise<Resultado> {
  if (!LOGO_SLOTS.includes(slot)) return invalido;
  const datos: Record<string, unknown> = {};
  if (typeof cambios.label === "string") datos.label = cambios.label.trim().slice(0, MAX_NOMBRE_LOGO);
  if (typeof cambios.url === "string") datos.url = cambios.url;
  if (cambios.porDefecto === true) datos.porDefecto = true;
  return con(false, mutar(`/logos/${slot}`, "PATCH", datos));
}

/* ---------------- Fraccionamientos y usuarios ---------------- */

export async function agregarColonia(city: string, colony: string): Promise<Resultado> {
  const c = city.trim(), n = colony.trim();
  if (!c || !n) return { ok: false, message: "Escribe la ciudad y el nombre." };
  return con(false, mutar("/colonias", "POST", { city: c, colony: n }));
}

export async function guardarUbicacion(city: string, colony: string, form: UbicacionForm): Promise<Resultado> {
  if (!city.trim() || !colony.trim()) return invalido;
  const { datos, errores } = validarUbicacion(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  return con(false, mutar("/colonias", "PATCH", { city, colony, ...datos }));
}

/** Sigue un link corto de Google Maps (un salto, solo a ese dominio) para leer sus coordenadas. */
export async function abrirLinkMaps(link: string): Promise<[string, string] | null> {
  await requireAdmin();
  if (typeof link !== "string" || !esLinkCorto(link)) return null;
  try {
    const res = await fetch(link.trim(), { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(8000) });
    return leerCoordenadas(res.headers.get("location") ?? "");
  } catch {
    return null;
  }
}

export async function actualizarUsuario(id: string, cambios: { role?: "admin" | "user"; status?: boolean }): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/auth/users/${id}`, "PATCH", cambios));
}

/* ---------------- Clientes de obra y su acceso al portal ---------------- */

export async function guardarCliente(id: string | null, form: ClienteForm): Promise<Resultado> {
  const { datos, errores } = validarCliente(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  return con(false, id ? mutar(`/clientes/${id}`, "PATCH", datos) : mutar("/clientes", "POST", datos));
}

export async function borrarCliente(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/clientes/${id}`, "DELETE"));
}

export async function darAccesoCliente(id: string, username: string, password: string): Promise<Resultado> {
  const u = username.trim().toLowerCase();
  if (!idOk(id)) return invalido;
  if (!USUARIO_OK.test(u)) return { ok: false, message: "Usuario: de 4 a 40 caracteres, minúsculas, números, punto o guion." };
  if (password.length < 8 || password.length > 72) return { ok: false, message: "La contraseña debe tener de 8 a 72 caracteres." };
  return con(false, mutar(`/clientes/${id}/acceso`, "PUT", { username: u, password }));
}

export async function cambiarAccesoCliente(id: string, enabled: boolean): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/clientes/${id}/acceso`, "PATCH", { enabled }));
}

export async function quitarAccesoCliente(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/clientes/${id}/acceso`, "DELETE"));
}

/* ---------------- Oficiales de obra ---------------- */

async function leerOficial(id: string): Promise<Oficial | null> {
  try {
    return await panelJson<Oficial>(`/oficiales/${id}`);
  } catch (error) {
    if (isRedirect(error)) throw error;
    return null;
  }
}

// El nombre del residente también va en la obra (es el que ve el cliente). Si
// esto falla no se deshace lo demás: la obra solo se queda con el nombre anterior.
async function nombrarEnObras(antes: Oficial | null, despues: { name: string; obraIds: string[] } | null) {
  try {
    const obras = await panelJson<Obra[]>("/obras");
    await Promise.all(cambiosObras(antes, despues, obras).map((c) => mutar(`/obras/${c.id}`, "PATCH", { resident: c.resident })));
  } catch (error) {
    if (isRedirect(error)) throw error;
  }
}

export async function guardarOficial(id: string | null, form: OficialForm): Promise<Resultado> {
  const { datos, errores } = validarOficial(form);
  if (!datos) return { ok: false, message: errores.join(" ") };
  if (id && !idOk(id)) return invalido;
  const antes = id ? await leerOficial(id) : null;
  const r = await (id ? mutar(`/oficiales/${id}`, "PATCH", datos) : mutar("/oficiales", "POST", datos));
  if (r.ok) await nombrarEnObras(antes, datos as { name: string; obraIds: string[] });
  if (r.ok) refrescar(false);
  return r;
}

export async function borrarOficial(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  const antes = await leerOficial(id);
  const r = await mutar(`/oficiales/${id}`, "DELETE");
  if (r.ok) await nombrarEnObras(antes, null);
  if (r.ok) refrescar(false);
  return r;
}

export async function darAccesoOficial(id: string, username: string, password: string): Promise<Resultado> {
  const u = username.trim().toLowerCase();
  if (!idOk(id)) return invalido;
  if (!USUARIO_OK.test(u)) return { ok: false, message: "Usuario: de 4 a 40 caracteres, minúsculas, números, punto o guion." };
  if (password.length < 8 || password.length > 72) return { ok: false, message: "La contraseña debe tener de 8 a 72 caracteres." };
  return con(false, mutar(`/oficiales/${id}/acceso`, "PUT", { username: u, password }));
}

export async function cambiarAccesoOficial(id: string, enabled: boolean): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/oficiales/${id}/acceso`, "PATCH", { enabled }));
}

export async function quitarAccesoOficial(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/oficiales/${id}/acceso`, "DELETE"));
}

/* ---------------- Bitácora de fotos (admin) ---------------- */

/** Abre un avance a nombre del admin; las fotos se suben después por /api/panel/avance-foto. */
export async function crearAvanceAdmin(obraId: string, comentario: string, partida = "General"): Promise<Resultado> {
  if (!idOk(obraId)) return { ok: false, message: "Elige la obra." };
  return mutar("/avances", "POST", { obraId, comentario: comentario.slice(0, 1000), partida: partida.slice(0, 80) });
}

export async function actualizarAvance(id: string, cambios: { comentario?: string; visible?: boolean; partida?: string }): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  const datos: Record<string, unknown> = {};
  if (typeof cambios.comentario === "string") datos.comentario = cambios.comentario.slice(0, 1000);
  if (typeof cambios.visible === "boolean") datos.visible = cambios.visible;
  if (typeof cambios.partida === "string") datos.partida = cambios.partida.slice(0, 80);
  return con(false, mutar(`/avances/${id}`, "PATCH", datos));
}

export async function borrarAvance(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/avances/${id}`, "DELETE"));
}

export async function quitarFotoAvance(id: string, indice: number): Promise<Resultado> {
  if (!idOk(id) || !Number.isInteger(indice) || indice < 0) return invalido;
  return con(false, mutar(`/avances/${id}/fotos/${indice}`, "DELETE"));
}

/* ---------------- Cuentas de Google (solo superadmin; el backend lo revisa) ---------------- */

export async function ligarGoogle(tipo: "cliente" | "oficial", id: string, userId: string): Promise<Resultado> {
  if (!idOk(id) || !idOk(userId)) return invalido;
  return con(false, mutar(`/${tipo === "cliente" ? "clientes" : "oficiales"}/${id}/google`, "PUT", { userId }));
}

export async function desligarGoogle(tipo: "cliente" | "oficial", id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/${tipo === "cliente" ? "clientes" : "oficiales"}/${id}/google`, "DELETE"));
}

/** Da de alta la ficha (oficial o cliente) a partir de la cuenta y la liga. */
export async function crearOficialConCuenta(userId: string, form: OficialForm): Promise<Resultado> {
  if (!idOk(userId)) return invalido;
  const r = await guardarOficial(null, form);
  if (!r.ok || !r.id) return r;
  return ligarGoogle("oficial", r.id, userId);
}

export async function crearClienteConCuenta(userId: string, form: ClienteForm): Promise<Resultado> {
  if (!idOk(userId)) return invalido;
  const r = await guardarCliente(null, form);
  if (!r.ok || !r.id) return r;
  return ligarGoogle("cliente", r.id, userId);
}

export async function darAccesoUsuario(id: string, username: string, password: string): Promise<Resultado> {
  const u = username.trim().toLowerCase();
  if (!idOk(id)) return invalido;
  if (!USUARIO_OK.test(u)) return { ok: false, message: "Usuario: de 4 a 40 caracteres, minúsculas, números, punto o guion." };
  if (password.length < 8 || password.length > 72) return { ok: false, message: "La contraseña debe tener de 8 a 72 caracteres." };
  return con(false, mutar(`/auth/users/${id}/acceso`, "PUT", { username: u, password }));
}

export async function cambiarAccesoUsuario(id: string, enabled: boolean): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/auth/users/${id}/acceso`, "PATCH", { enabled }));
}

export async function quitarAccesoUsuario(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return con(false, mutar(`/auth/users/${id}/acceso`, "DELETE"));
}

/* ---------------- Tablero del equipo ---------------- */

// Cada acción regresa el tablero ya actualizado: la pantalla se pinta con eso y
// no hay que volver a pedir todo el panel. También si falló (así se deshace lo
// que se había movido en pantalla).
async function conTablero(r?: Promise<Resultado>): Promise<ResultadoTablero> {
  const res: Resultado = r ? await r : { ok: true, message: "" };
  try {
    return { ...res, tablero: await panelJson<DatosTablero>("/tablero") };
  } catch (error) {
    if (isRedirect(error)) throw error;
    return r ? res : { ok: false, message: "No se pudo leer el tablero." };
  }
}

export interface TareaForm {
  titulo: string;
  puesto: Puesto;
  nota?: string;
  estado?: TareaEstado;
  fecha?: string;
  hora?: string;
}
// Solo los campos conocidos; que sean válidos lo revisa el backend.
const soloTarea = (f: Partial<TareaForm>) =>
  Object.fromEntries((["titulo", "puesto", "nota", "estado", "fecha", "hora"] as const).filter((k) => typeof f[k] === "string").map((k) => [k, f[k]]));

export async function leerTablero(): Promise<ResultadoTablero> {
  return conTablero();
}

export async function crearTarea(form: TareaForm): Promise<ResultadoTablero> {
  return conTablero(mutar("/tablero/tareas", "POST", soloTarea(form)));
}

export async function actualizarTarea(id: string, cambios: Partial<TareaForm>): Promise<ResultadoTablero> {
  if (!idOk(id)) return invalido;
  return conTablero(mutar(`/tablero/tareas/${id}`, "PATCH", soloTarea(cambios)));
}

export async function borrarTarea(id: string): Promise<ResultadoTablero> {
  if (!idOk(id)) return invalido;
  return conTablero(mutar(`/tablero/tareas/${id}`, "DELETE"));
}

export async function asignarPuesto(puesto: Puesto, userId: string | null): Promise<ResultadoTablero> {
  if (!PUESTOS.some(([p]) => p === puesto) || (userId !== null && !idOk(userId))) return invalido;
  return conTablero(mutar(`/tablero/equipo/${puesto}`, "PUT", { userId }));
}

export async function desconectarCalendario(): Promise<ResultadoTablero> {
  return conTablero(mutar("/tablero/calendario", "DELETE"));
}

/** Enlace privado para ver mis tareas en el calendario del iPhone. */
export async function activarIphone(): Promise<ResultadoTablero> {
  return conTablero(mutar("/tablero/iphone", "POST"));
}

export async function desactivarIphone(): Promise<ResultadoTablero> {
  return conTablero(mutar("/tablero/iphone", "DELETE"));
}

/* ---------------- Multimedia para redes ---------------- */

export interface MultimediaForm { titulo: string; texto: string; hashtags: string; fecha: string; estado?: "borrador" | "listo" }

// Solo prepara la subida; el archivo va del navegador directo a Google Drive. Aquí
// no se refresca la pantalla: se hace una vez, al terminar (ver MultimediaBoard).
export async function crearMultimedia(
  f: Omit<MultimediaForm, "estado"> & { tipo: TipoMultimedia; mime: string; bytes: number; origen: string; clave?: string },
): Promise<Resultado & { subida?: string }> {
  try {
    const res = await panelFetch("/multimedia", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    const data = (await res.json().catch(() => ({}))) as { message?: string | string[]; id?: string; subida?: string };
    if (!res.ok || !data.id || !data.subida) return { ok: false, message: mensaje(data) || `El servidor respondió ${res.status}.` };
    return { ok: true, message: "", id: data.id, subida: data.subida };
  } catch (error) {
    if (isRedirect(error)) throw error;
    return { ok: false, message: "No se pudo conectar con el servidor. Inténtalo de nuevo." };
  }
}

export async function confirmarMultimedia(id: string, f: { ancho: number; alto: number; segundos: number; mini?: string; listo: boolean }): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return mutar(`/multimedia/${id}/confirmar`, "POST", f);
}

export async function guardarMultimedia(id: string, f: MultimediaForm): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return mutar(`/multimedia/${id}`, "PATCH", f);
}

export async function anotarPublicado(id: string, f: { red: Red; fecha: string; enlace: string }): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return mutar(`/multimedia/${id}/publicado`, "POST", { ...f, enlace: f.enlace.trim() });
}

export async function quitarPublicacion(id: string, publicacionId: string): Promise<Resultado> {
  if (!idOk(id) || !idOk(publicacionId)) return invalido;
  return mutar(`/multimedia/${id}/publicado/${publicacionId}`, "DELETE");
}

export async function borrarMultimedia(id: string): Promise<Resultado> {
  if (!idOk(id)) return invalido;
  return mutar(`/multimedia/${id}`, "DELETE");
}

export async function desconectarDrive(): Promise<Resultado> {
  return mutar("/multimedia/drive", "DELETE");
}
