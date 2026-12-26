# Posts diarios de Facebook · Soluciones en arquitectura

Rama aparte: solo guarda las imágenes y los textos de los posts. No es parte de la página y Vercel no la publica.

- `posts/01.jpg` a `posts/30.jpg`: imágenes de 1080 x 1350.
- `posts/indice.json`: tema, palabra clave, texto, hashtags e imagen de cada post.
- `plantilla/`: con qué se dibujan (`posts.py` tiene los textos, `hacer.py` dibuja, `bg/` son las fotos ya acomodadas).

El workflow de n8n "Soluciones en Arquitectura · Post diario (correo)" toma de aquí un post cada día a las 8:00.
