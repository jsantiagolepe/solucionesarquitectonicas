# Muebles virtuales hechos por Claude

Pone muebles en 3D sobre las fotos reales de las casas en venta, en dos estilos
(minimalista y contemporáneo). Sin IA de imágenes ni costo por foto: los muebles
son modelos hechos en Blender, a la escala real del cuarto, y la foto no se toca.

**Para Julio:** en un chat nuevo basta con decir:

> Amuebla la casa puntorioja03 de Soluciones, siguiendo muebles/LEEME.md

## Pasos (para Claude)

1. **Fotos.** Sácalas de `https://www.solucionesenarquitectura.com/casas/<slug>`
   (las direcciones de Cloudinary están en `.f-main img`), en tamaño completo.
   - Si `curl` alcanza `res.cloudinary.com`, bájalas directo.
   - Si no, en el navegador integrado: ventana de 1200×1800, la foto a 2400×3600 y
     una captura por cuarto; se unen y se dejan en 1707×2560. Luego
     `python3 muebles/tono.py <nombre>`: las capturas salen un poco más oscuras que la
     foto de la página y esto les regresa su tono.
   - O las que Julio pase en el chat, siempre que sean las MISMAS de la página (con
     su logo): si no calzan exacto, la línea brinca.
   Van en `muebles/trabajo/<slug>-<número de foto>.png` (esa carpeta no se sube).
2. **Elegir.** Sala, comedor, cocina, recámaras y terraza donde se vea piso libre.
   Fachada, baños, pasillos y detalles no.
3. **Cámara.** `escenas/<nombre>.json` con líneas rectas por eje, y
   `python3 muebles/calibrar.py <nombre>`. Revisa `trabajo/<nombre>-malla.png`: la
   cuadrícula debe seguir al piso. Comprueba la escala con algo conocido: apagador a
   1.15–1.20 m, contacto a 0.40–0.50 m, pisos de 60×60 o 60×120.
4. **Acomodo.** `escenas/<nombre>.py`: muebles, muros (para sombras) y luces.
   `python3 muebles/estudio.py <nombre> minimalista` da una prueba en segundos.
   Que no tapen puertas ni pasos y que quepan de verdad. Si hace falta un mueble
   nuevo, se agrega a `estudio.py` para las siguientes casas.
   Si dos fotos son del mismo cuarto, usa el mismo acomodo (como puntorioja01-2 y -4).
5. **Buena.** `python3 muebles/estudio.py <nombre> los-dos 0.75 40` (unos 10 minutos
   por foto, los dos estilos) y **míralas** antes de seguir.
6. **Página.** `python3 muebles/a_la_pagina.py <nombre>` (busca la marca de agua en la
   foto y la vuelve a poner encima de los muebles, en el mismo lugar), agrega la foto en
   `data/amueblado.ts`, `npm test`, y a una rama: Julio las ve en la vista previa de
   Vercel y, cuando dé el visto bueno, a `main`.

Se instala con `pip install bpy opencv-python-headless scipy OpenEXR` (Python 3.13).

Si después se le pone otro logo a una foto ya amueblada, cambia su dirección y sus
muebles dejan de salir: hay que repetirla.
