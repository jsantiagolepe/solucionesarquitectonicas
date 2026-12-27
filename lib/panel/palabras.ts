/* Palabras clave: lo que la gente escribe en Google y YouTube, para hacer posts y reels.
   La lista vive en la rama posts-facebook del repo (palabras/indice.json), donde también
   la leen y la amplían las sesiones de Claude que hacen los videos. */

import { ENTRADA } from "./multimedia";

export const PALABRAS_URL = `${ENTRADA}palabras/indice.json`;
export type Nivel = "alto" | "medio" | "bajo";
export interface Palabra { frase: string; youtube: boolean; usos: string[] }
export interface Tema { id: string; tema: string; nivel: Nivel; nota: string; hashtag: string; ideas: string[]; palabras: Palabra[] }
export interface DatosPalabras { revisado: string; temas: Tema[] }

export const NIVEL: Record<Nivel, { nombre: string; tono: "ok" | "ink" | "off" }> = {
  alto: { nombre: "Se busca mucho", tono: "ok" },
  medio: { nombre: "Se busca", tono: "ink" },
  bajo: { nombre: "Poco en Colima", tono: "off" },
};

const lista = (x: unknown) => (Array.isArray(x) ? x : []) as Record<string, unknown>[];
const txt = (x: unknown) => (typeof x === "string" ? x.trim() : "");
const plano = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** La lista con sus usos: en qué posts y reels ya salió cada frase. Un reel cuenta si sale de
    un post que la usa o si la anotó en "palabras". Lo que venga mal escrito se ignora. */
export function leerPalabras(indice: unknown, reels: unknown): DatosPalabras {
  const d = (indice ?? {}) as Record<string, unknown>;
  const videos = lista(reels).filter(Boolean).map((r) => ({
    n: Number(/^reel-(\d+)$/.exec(txt(r.clave))?.[1] ?? 0), post: Number(r.post) || 0, frases: (lista(r.palabras) as unknown[]).map((f) => plano(txt(f))),
  }));
  return {
    revisado: /^\d{4}-\d{2}-\d{2}$/.test(txt(d.revisado)) ? txt(d.revisado) : "",
    temas: lista(d.temas).filter((t) => t && txt(t.tema)).map((t) => ({
      id: txt(t.id) || txt(t.tema), tema: txt(t.tema), nota: txt(t.nota), hashtag: txt(t.hashtag),
      nivel: Object.hasOwn(NIVEL, txt(t.nivel)) ? (txt(t.nivel) as Nivel) : "bajo",
      ideas: (lista(t.ideas) as unknown[]).map(txt).filter(Boolean),
      palabras: lista(t.palabras).filter((p) => p && txt(p.frase)).map((p) => {
        const posts = (lista(p.posts) as unknown[]).map(Number).filter((n) => n > 0);
        const suyos = videos.filter((v) => posts.includes(v.post) || v.frases.includes(plano(txt(p.frase))));
        return {
          frase: txt(p.frase), youtube: (lista(p.en) as unknown[]).includes("YouTube"),
          usos: [posts.length > 0 && `Post ${posts.join(", ")}`, suyos.length > 0 && `Reel ${suyos.map((v) => v.n).filter(Boolean).join(", ")}`.trim()].filter(Boolean) as string[],
        };
      }),
    })),
  };
}

/** Busca sin importar acentos ni el orden, en la frase o en el nombre del tema. */
export function filtrarPalabras(temas: Tema[], busca: string, sinUsar: boolean): Tema[] {
  const partes = plano(busca).split(/\s+/).filter(Boolean);
  return temas
    .map((t) => ({ ...t, palabras: t.palabras.filter((p) => (!sinUsar || !p.usos.length) && partes.every((x) => plano(`${p.frase} ${t.tema}`).includes(x))) }))
    .filter((t) => t.palabras.length > 0);
}
export const cuantas = (temas: Tema[]) => temas.reduce((n, t) => n + t.palabras.length, 0);

/** Lo que se pega en el chat de Claude que hace los reels. Primero las frases sin usar. */
export function pedirReel(t: Tema, idea: string): string {
  const frases = [...t.palabras].sort((a, b) => Number(a.usos.length > 0) - Number(b.usos.length > 0)).slice(0, 8);
  return [
    "Hazme un reel nuevo para Soluciones en Arquitectura e Inmobiliaria, con la misma voz, estilo y duración de los que ya hicimos.",
    `Tema: ${t.tema}\nIdea: ${idea}`,
    `Esto es lo que busca la gente. Usa una o dos frases de forma natural en la voz y en el texto:\n${frases.map((p) => `- ${p.frase}`).join("\n")}`,
    `Hashtags: 4 en total, con #SolucionesEnArquitectura, #ArquitectosColima y ${t.hashtag || "uno del tema"}.`,
    "En el repositorio jsantiagolepe/solucionesarquitectonicas, rama posts-facebook, sigue reels/LEEME.md y palabras/LEEME.md. Deja ahí el video, anótalo en reels/indice.json y pon en “palabras” las frases que usaste, para que me salga en Multimedia.",
  ].join("\n\n");
}

/** Toda la lista como texto, para guardarla o pegarla en otro lado. */
export const listaComoTexto = (temas: Tema[]) =>
  temas.map((t) => [`${t.tema.toUpperCase()} (${NIVEL[t.nivel].nombre.toLowerCase()})`, ...t.palabras.map((p) => `- ${p.frase}${p.usos.length ? ` [${p.usos.join(" · ")}]` : ""}`)].join("\n")).join("\n\n");
