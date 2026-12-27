# Posts diarios de Facebook · Soluciones en arquitectura

Rama aparte: solo guarda las imágenes y los textos de los posts. No es parte de la página y Vercel no la publica.

- `posts/01.jpg` a `posts/30.jpg`: imágenes de 1080 x 1350.
- `posts/indice.json`: tema, palabra clave, texto, hashtags e imagen de cada post.
- `reels/`: videos para el panel, con su texto y su fecha en `reels/indice.json`. Cómo dejar uno: `reels/LEEME.md`.
- `palabras/`: lo que busca la gente en Google y YouTube, por tema, con ideas para reels. Cómo usarlo: `palabras/LEEME.md`.
- `plantilla/`: con qué se dibujan (`posts.py` tiene los textos, `hacer.py` dibuja, `bg/` son las fotos ya acomodadas).

El panel de la página (Multimedia) trae de aquí los posts y los reels, y los guarda en Google Drive. De ahí toma n8n el correo de cada día.
