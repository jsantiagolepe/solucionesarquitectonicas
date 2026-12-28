# Soluciones en arquitectura e inmobiliaria

Sitio web, casas en venta, portal del cliente y CRM. Hecho con **Next.js 16** (App Router + TypeScript) y publicado en Vercel.

En línea: https://www.solucionesenarquitectura.com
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

- `GET https://api.solucionesenarquitectura.com/api/solucionesarquitectonicas` → casas en venta
- `GET …/solucionesarquitectonicas/proyectos` → carrusel y slider de la portada (los marcados `hero`)
- Las fotos están en Cloudinary (carpeta `solucionesarquitectonicas/`).
- Las páginas se regeneran solas cada 5 minutos (ISR): un cambio en el backend aparece sin volver a publicar.
- Si el backend no responde o está vacío, se usan `data/casas.ts` y `data/proyectos.ts` (respaldo).

Variables opcionales en Vercel: `SOLUCIONES_API_URL` (otra URL del backend) y `SOLUCIONES_FALLBACK=off` (no usar el respaldo local).

## Panel del estudio (`/admin`)

- Se entra en **/login → Administrador** con Google. El backend verifica la cuenta y da la sesión (7 días); la web solo guarda el token en una cookie httpOnly (`ap_panel`) y lo reenvía. **Vercel no tiene secretos ni decide permisos.**
- El ID de cliente de Google lo da el backend (`GET /auth/config`).
- Secciones: **Estudio** (tablero de tareas, obras, modelos, clientes, estadísticas, multimedia) · **Operación** (residente de obra, personal, proveedores, materiales) · **Casas en venta** (inventario, nueva casa, fraccionamientos con su ubicación en el mapa, logos para fotos) · **Configuración** (página web, usuarios).
- Las fotos se aligeran en el navegador (2560 px, JPEG 85, máximo 1.5 MB; `lib/panel/peso.ts`), así que se pueden elegir los originales de 10 a 20 MB del fotógrafo, y suben a Cloudinary por el backend (`/api/panel/foto`).
- **Operación** (`lib/panel/operacion.ts`): Personal (una persona puede estar en varias obras), Proveedores y Materiales (cada compra es de una obra). El residente se elige en la obra y se le asigna para subir fotos.
- **Nueva casa**: el fraccionamiento se elige de la lista y de ahí salen solos el nombre, el código y la dirección (Punto Rioja → `PURI01`, `/casas/puntorioja01`; `lib/panel/alta-casa.ts`). Una casa ya publicada conserva su código y su dirección.
- **Logos para fotos** (`/admin/casas/configuracion`): dos logos, el normal y el de fondo transparente. El de por defecto se pone solo en las fotos nuevas de las casas; antes de subir se ve dónde queda y se puede mover, cambiar o quitar foto por foto. Los de fábrica están en `public/brand/`; si se cambian, el nuevo se guarda por el backend (`/logos`).
- **Estadísticas** (`/admin/estadisticas`): personas, páginas, casas más vistas, equipos, origen, menú, botones y ciudades. `lib/medir.ts` (navegador) → `/api/e` (agrega ciudad y equipo, `lib/medir-servidor.ts`) → backend `POST /visitas`. Sin cookies, sin Google Analytics y sin variables nuevas.
- **Multimedia** (`/admin/multimedia`): reels e imágenes para redes, con su texto, su estado y dónde se publicaron. El archivo va del navegador directo al Google Drive del negocio (`lib/panel/subir-multimedia.ts`); para verlo pasa por `/api/panel/multimedia/[id]/mini|archivo`. Google Drive se conecta en la misma pantalla y regresa por `/api/panel/calendario/regreso` (se distingue por el `state`).
  - Un botón nuevo se cuenta con `data-medir="nombre_corto"`; su nombre en español va en `NOMBRES` (`lib/panel/estadisticas.ts`). WhatsApp, Facebook, correo, mapa y menú se cuentan solos.
  - No cuentan: robots, "No rastrear", los equipos donde se ha abierto el panel, ni lo que no sea el sitio publicado (en local: `MEDIR=1`).
  - **Publicaciones**: el enlace marcado se arma en la misma pantalla ("Crear enlace para una publicación"): `?utm_source=facebook&utm_campaign=punto-rioja`. Para un anuncio pagado, agregar `&utm_medium=cpc`. Sin marcar se sabe la red, pero no la publicación.
  - Si cambia lo que se mide, hay que actualizar `/privacidad`.
- **Muebles virtuales** (al final de cada casa): se dice qué espacio es cada foto (o "Buscar qué fotos sirven"), la IA de Google pone los muebles en dos estilos, se revisan ahí mismo y se publican al guardar. Sin `GEMINI_API_KEY` en el backend se pueden subir a mano, con la instrucción lista para copiar en la app de Gemini. En la ficha salen los botones Vacía · Minimalista · Contemporáneo y la línea para comparar (`components/casas/Muebles.tsx`, `lib/amueblado.ts`). Si el backend publicado aún no lo tiene, la sección no aparece. Siempre llevan el letrero "Muebles virtuales · no incluidos".
- Código: `app/(portal)/admin/*` (páginas y acciones), `components/panel/*`, `lib/panel/*`.
- Dar acceso: la persona entra una vez con Google y un admin le cambia el rol en **Usuarios**. El primer admin: `npm run soluciones:admin -- correo@gmail.com` en backColimaApp.

## Dónde se edita cada cosa

| Qué | Archivo |
|---|---|
| WhatsApp, correo, Facebook, ubicación y horario | `data/site.ts` |
| Casas en venta (cada una genera su página `/casas/[slug]`) | backend (`/solucionesarquitectonicas`); respaldo en `data/casas.ts` |
| Proyectos del carrusel y slider del inicio | backend (`/solucionesarquitectonicas/proyectos`); respaldo en `data/proyectos.ts` |
| Fotos de casas y proyectos | Cloudinary (las de `public/img/` son el respaldo y las de diseño) |
| Casas, obras, modelos, portafolio, usuarios | Panel `/admin` (todo se guarda en el backend) |
| Estilos del sitio | `app/(sitio)/sitio.css` |
| Textos de cada sección de la portada | `components/home/*.tsx` |

## Estructura

```
app/
  (sitio)/            sitio público (se indexa en Google)
    page.tsx          portada
    casas/            /casas y /casas/[slug]
  (portal)/           área privada (no se indexa)
    login/            acceso (cliente: demo · administrador: Google real)
    cliente/          portal del cliente (demo)
    admin/            panel del estudio (real, contra el backend)
  sitemap.ts robots.ts icon.svg
components/
  site/               menú, pie de página y efectos comunes
  home/               secciones de la portada
  casas/              tarjeta, listado, galería con zoom a pantalla completa y compartir
  portal/             demos de login, portal y CRM
data/                 contenido editable
lib/                  api (backend), formato, crédito, filtros y SEO (+ sus *.test.ts)
```

La versión HTML anterior está guardada en la rama `sitio-estatico`.
