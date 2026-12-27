# Palabras clave: lo que busca la gente

Frases que la gente escribe en Google y YouTube sobre casas, terrenos, arquitectos y remodelación. Con ellas se escriben los posts y los reels. El panel de la página las muestra en Estudio → Multimedia → "Palabras clave".

## De dónde salen
- **Frases**: sugerencias de búsqueda de Google y de YouTube, consultadas desde Colima el 27 de diciembre de 2026 y comprobadas una por una. Dicen *qué* escribe la gente, no cuántas veces.
- **Qué tanto se busca**: Google Trends, estado de Colima, últimos 5 años. `comparado` usa "casas en venta" = 100 (terrenos 31 quiere decir que se busca como la tercera parte). En Colima los números son chicos: sirven para comparar, no para contar. Sin `comparado` = Google no tiene datos suficientes de Colima.

## Qué trae `indice.json`
- `temas[]`: `id`, `tema`, `nivel` (alto, medio, bajo), `comparado`, `nota`, `hashtag`, `ideas` (para reels nuevos) y `palabras`.
- `palabras[]`: `frase`, `en` (Google, YouTube) y `posts` (números de los posts que ya la usan, de `posts/indice.json`).

## Para hacer un reel con esto (sesiones de Claude)
1. Elegir una idea y una o dos frases, de preferencia sin usar.
2. Meterlas de forma natural en la voz y en el texto, con acentos y bien escritas (la gente las busca sin acentos; ustedes no las escriben así).
3. Seguir `reels/LEEME.md`. En el reel, dentro de `reels/indice.json`, agregar `"palabras": ["la frase", "otra frase"]` tal como están aquí: así el panel las marca como usadas. Si el reel sale de un post, basta con `post`.

No prometer precios, fechas ni montos de crédito. No decir que se rentan casas: no rentan.

Para actualizar la lista: agregar o quitar frases, cambiar `revisado`, y commit y push a `posts-facebook`. El repositorio es público.
