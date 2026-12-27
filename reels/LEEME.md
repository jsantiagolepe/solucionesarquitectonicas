# Entrada de reels para Multimedia

De aquí toma los videos el panel de la página (Estudio → Multimedia → "Traer los reels"). Al traerlos, se guardan en el Google Drive del negocio con su texto y su fecha.

## Para dejar un reel (sesiones de Claude)
1. Trabajar **solo en la rama `posts-facebook`**. No tocar `main`: esa publica la página.
2. Copiar el video a `reels/` con el nombre exacto que dice `archivo` en `reels/indice.json`. Vertical 1080x1920, MP4 (H.264 + AAC), menos de 18 MB para que quepa en el correo diario.
3. Si el reel no está en `indice.json`, agregarlo:
   - `clave`: `reel-` y un número de dos cifras que no se repita.
   - `post`: número del post del que sale. Si es un reel nuevo, sin post, no se pone.
   - `palabras`: las frases de `palabras/indice.json` que usa el reel, escritas igual que ahí.
   - `titulo`, `texto`, `hashtags` y `fecha` ("AAAA-MM-DD", o vacío para que salga cuando le toque).
4. Subir (commit y push) a `posts-facebook`.

## Reglas del texto
- Si sale de un post: **muy parecido al del post, pero nunca idéntico.** Mismos datos y palabras clave; otra primera línea y otra redacción.
- Solo datos que ya están en los posts o en la página. No inventar precios ni metros.
- Poco texto, muy pocos emojis y 4 hashtags. **Sin correo electrónico.**
- No poner el WhatsApp ni la página: se agregan solos.
- Fecha: unos días después de la imagen del mismo tema.

El repositorio es público: no dejar aquí nada que no se vaya a publicar.
