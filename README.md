# aP · Soluciones en arquitectura e inmobiliaria

Sitio web, casas en venta, portal del cliente y CRM. Hecho con **Next.js 16** (App Router + TypeScript) y publicado en Vercel.

En línea: https://solucionesarquitectonicas.vercel.app
Pendientes y siguientes pasos: [`PENDIENTES.md`](./PENDIENTES.md)

## Trabajar en local

```bash
npm install      # solo la primera vez
npm run dev      # http://localhost:3000
npm run build    # revisa que todo compile antes de subir
```

```bash
npm test         # pruebas (vitest)
```

Cada `git push` a `main` publica automáticamente en Vercel.

## Datos: backend + respaldo local

Casas, proyectos y fotos se leen del backend **backColimaApp** (`lib/api.ts`):

- `GET https://colimaapp.herokuapp.com/api/solucionesarquitectonicas` → casas en venta
- `GET …/solucionesarquitectonicas/proyectos` → carrusel y slider de la portada (los marcados `hero`)
- Las fotos están en Cloudinary (carpeta `solucionesarquitectonicas/`).
- Las páginas se regeneran solas cada 5 minutos (ISR): un cambio en el backend aparece sin volver a publicar.
- Si el backend no responde o está vacío, se usan `data/casas.ts` y `data/proyectos.ts` (respaldo).

Variables opcionales en Vercel: `SOLUCIONES_API_URL` (otra URL del backend) y `SOLUCIONES_FALLBACK=off` (no usar el respaldo local).

## Dónde se edita cada cosa

| Qué | Archivo |
|---|---|
| WhatsApp, correo, Facebook, ubicación y horario | `data/site.ts` |
| Casas en venta (cada una genera su página `/casas/[slug]`) | backend (`/solucionesarquitectonicas`); respaldo en `data/casas.ts` |
| Proyectos del carrusel y slider del inicio | backend (`/solucionesarquitectonicas/proyectos`); respaldo en `data/proyectos.ts` |
| Fotos de casas y proyectos | Cloudinary (las de `public/img/` son el respaldo y las de diseño) |
| Estilos del sitio | `app/(sitio)/sitio.css` |
| Textos de cada sección de la portada | `components/home/*.tsx` |

## Estructura

```
app/
  (sitio)/            sitio público (se indexa en Google)
    page.tsx          portada
    casas/            /casas y /casas/[slug]
  (portal)/           área privada (no se indexa)
    login/ cliente/ admin/   demos; se conectarán al backend NestJS
  sitemap.ts robots.ts icon.svg
components/
  site/               menú, pie de página y efectos comunes
  home/               secciones de la portada
  casas/              tarjeta, listado, galería y simulador de crédito
  portal/             demos de login, portal y CRM
data/                 contenido editable
lib/                  api (backend), formato, crédito, filtros y SEO (+ sus *.test.ts)
```

La versión HTML anterior está guardada en la rama `sitio-estatico`.
