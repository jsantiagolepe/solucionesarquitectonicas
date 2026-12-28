/* Muebles virtuales: fotos de una casa que también se pueden ver amuebladas, en
   dos estilos. Lo usan la ficha pública y el panel (se prueba en amueblado.test.ts). */

export type Estilo = "minimalista" | "contemporaneo";
export const ESTILOS: [Estilo, string][] = [["minimalista", "Minimalista"], ["contemporaneo", "Contemporáneo"]];

export type Espacio = "sala" | "comedor" | "sala-comedor" | "cocina" | "recamara-principal" | "recamara" | "terraza";
export const ESPACIOS: [Espacio, string][] = [
  ["sala", "Sala"], ["comedor", "Comedor"], ["sala-comedor", "Sala y comedor"], ["cocina", "Cocina"],
  ["recamara-principal", "Recámara principal"], ["recamara", "Recámara secundaria"], ["terraza", "Terraza"],
];

export interface FotoAmueblada {
  photo: string; // la foto original, tal como está en la casa
  espacio: Espacio;
  minimalista?: string;
  contemporaneo?: string;
}

export const estilosDe = (f?: FotoAmueblada) => ESTILOS.filter(([e]) => f?.[e]);

/** Solo lo que se puede enseñar: de una foto que la casa todavía tiene y con al menos un estilo. */
export function amuebladoListo(lista: Partial<FotoAmueblada>[] | undefined, fotos: string[], valida: (src: unknown) => boolean = Boolean): FotoAmueblada[] {
  return (lista ?? []).flatMap((f) => {
    if (!f.photo || !fotos.includes(f.photo) || !ESPACIOS.some(([e]) => e === f.espacio)) return [];
    const estilos = Object.fromEntries(ESTILOS.filter(([e]) => valida(f[e])).map(([e]) => [e, f[e]]));
    return Object.keys(estilos).length ? [{ photo: f.photo, espacio: f.espacio as Espacio, ...estilos }] : [];
  });
}

/** Al ponerle logo a una foto cambia su dirección: sus versiones con muebles se van con ella. */
export function seguirFotos(antes: string[], ahora: string[], lista: FotoAmueblada[]): FotoAmueblada[] {
  if (antes.length !== ahora.length) return lista;
  const i = antes.findIndex((src, k) => src !== ahora[k]);
  const cambioUna = i >= 0 && antes.every((src, k) => k === i || src === ahora[k]);
  return cambioUna ? lista.map((f) => (f.photo === antes[i] ? { ...f, photo: ahora[i] } : f)) : lista;
}

/** Cambia una foto de la lista (o la agrega). */
export const ponerEn = (lista: FotoAmueblada[], photo: string, cambio: Partial<FotoAmueblada>): FotoAmueblada[] =>
  lista.some((f) => f.photo === photo)
    ? lista.map((f) => (f.photo === photo ? { ...f, ...cambio } : f))
    : [...lista, { photo, espacio: "sala", ...cambio }];

/** Lo que falta por amueblar: foto por foto, los dos estilos. */
export const faltantes = (lista: FotoAmueblada[], fotos: string[]) =>
  lista.filter((f) => fotos.includes(f.photo)).flatMap((f) => ESTILOS.filter(([e]) => !f[e]).map(([estilo]) => ({ photo: f.photo, espacio: f.espacio, estilo })));
