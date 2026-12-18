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

Cada `git push` a `main` publica automáticamente en Vercel.

## Dónde se edita cada cosa

| Qué | Archivo |
|---|---|
| WhatsApp, correo, Facebook, ubicación y horario | `data/site.ts` |
| Casas en venta (cada una genera su página `/casas/[slug]`) | `data/casas.ts` |
| Proyectos del carrusel y fotos del inicio | `data/proyectos.ts` |
| Fotos | `public/img/` |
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
lib/                  formato y datos estructurados (SEO)
```

La versión HTML anterior está guardada en la rama `sitio-estatico`.
