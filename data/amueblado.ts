/* Fotos amuebladas por Claude (ver muebles/LEEME.md): la foto tal como está en la
   casa y sus dos versiones, guardadas en public/img. Se suman a las que se suban
   desde el panel; si una foto está en los dos lados, gana la del panel. */
import type { FotoAmueblada } from "@/lib/amueblado";

export const AMUEBLADO: FotoAmueblada[] = [
  {
    photo: "https://res.cloudinary.com/ubnt3unc/image/upload/v1798055545/solucionesarquitectonicas/casas/rmkbdf86y1jlpjsdkuvj.jpg",
    espacio: "recamara-principal",
    minimalista: "/img/muebles-puntorioja01-5-minimalista.webp",
    contemporaneo: "/img/muebles-puntorioja01-5-contemporaneo.webp",
  },
  {
    photo: "https://res.cloudinary.com/ubnt3unc/image/upload/v1798057580/solucionesarquitectonicas/casas/gdsrg9etj5zfoijmydrq.jpg",
    espacio: "sala-comedor",
    minimalista: "/img/muebles-puntorioja02-8-minimalista.webp",
    contemporaneo: "/img/muebles-puntorioja02-8-contemporaneo.webp",
  },
];
