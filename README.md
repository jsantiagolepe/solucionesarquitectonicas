# aP · Soluciones en arquitectura e inmobiliaria

Página web del arquitecto (un solo `index.html` + fotos en `/img`).

## Editar datos
Al inicio del `<script>` en `index.html`:
- `CONFIG` → WhatsApp, Facebook, correo y ciudad.
- `PROJECTS` → proyectos del carrusel. Para agregar uno: sube las fotos a `/img` y copia un bloque.
  `cat`: "render" | "obra" | "interior"  ·  `tall:true` para fotos verticales.
- `HERO` → fotos del slider principal.
- `VENTA` → casas en venta (estado: disp, pre, res, sold), con su ficha, fotos y simulador de crédito.

## Publicar
Sube el repo a GitHub y conéctalo a Vercel (sin build, sitio estático).

## Páginas de presentación (sin validación real)
- `/login` → acceso con pestañas **Soy cliente** / **Administrador** (datos ya llenos).
- `/cliente` → portal del cliente: avance, línea de tiempo, planos, pagos, acabados, notaría y bitácora.
- `/admin` → CRM del estudio: tablero, obras, modelos, clientes, embudo, cuadrillas, proveedores, materiales y comisiones.
Todos los datos son de ejemplo y se editan en los arreglos al inicio del `<script>` de cada página.
`vercel.json` activa URLs limpias (/login en vez de /login/index.html).
