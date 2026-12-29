# Pendientes · Soluciones en arquitectura e inmobiliaria

Lista de trabajo para hacer **la mejor página de arquitectura e inmobiliaria de Colima** y que Google la encuentre rápido.
Se van tachando uno por uno (`[x]`). Orden sugerido: de arriba hacia abajo.

> Sitio actual: https://www.solucionesenarquitectura.com (dominio propio desde el 22 dic 2026).

---

## ✅ Fase 0 · Migración a Next.js (hecho)

- [x] Sitio migrado de HTML estático a **Next.js 16** con el mismo diseño
- [x] Una **página propia por casa** en `/casas/[slug]` (antes todas vivían en el JavaScript de la portada)
- [x] Página **/casas** “Casas en venta en Colima” con filtros
- [x] HTML generado en el servidor (Google lee todo el contenido sin ejecutar JavaScript)
- [x] Títulos, descripciones y URL canónica por página
- [x] `sitemap.xml` (incluye las fotos de cada casa) y `robots.txt`
- [x] Datos estructurados (schema.org): negocio local, ficha de cada casa con precio, migas de pan
- [x] Imagen para compartir en WhatsApp/Facebook (`/og.jpg`) y la primera foto en cada casa
- [x] Fuentes servidas desde el propio sitio e imágenes optimizadas automáticamente (AVIF/WebP)
- [x] `/login`, `/cliente` y `/admin` marcadas como **no indexables**
- [x] Redirecciones de las direcciones viejas (`/login/index.html` → `/login`, etc.)
- [x] Rama `sitio-estatico` en git con la versión HTML anterior, por si se necesita
- [x] Lighthouse inicial (local): **SEO 100**, accesibilidad 95, buenas prácticas 96–100, velocidad 89 (portada) / 95 (ficha)

---

## Fase 1 · Datos reales (antes de mostrarla como terminada)

Todo se edita en `data/site.ts`, `data/casas.ts` y `data/proyectos.ts`.

- [x] Número de **WhatsApp** real: 312 138 8912 (22 dic 2026)
- [x] **Correo** real: info.solucionesenarquitectura@gmail.com (22 dic 2026)
- [x] **Facebook** real: facebook.com/solucionesenarquitecturaeinmobiliaria (22 dic 2026)
- [x] **Horario** real: lunes a viernes de 9 a 18 h y sábados de 9 a 14 h (22 dic 2026)
- [ ] **Precios, medidas y zonas reales** de cada casa en venta (hoy son de ejemplo)
- [ ] **Nombre real del fraccionamiento o colonia** de cada casa (clave para búsquedas locales)
- [ ] Nombres reales de los proyectos del carrusel
- [ ] Fotos de Residencia Blanca **sin adornos navideños**
- [ ] Renders y fotos **originales en alta resolución** (los actuales miden 960 px)
- [ ] Quitar las leyendas “datos de ejemplo” cuando todo sea real

---

## Fase 2 · Backend con NestJS

Objetivo: subir casas y fotos desde un panel (incluso desde el celular) y que la página se actualice sola.

Se hace dentro de **backColimaApp** (como Inmo Js y Magenta), módulo `src/solucionesarquitectonicas`, base de Mongo `solucionesarquitectonicas`.

**Parte 1 (hecho, 19 dic 2026)**
- [x] Conexión a la base `solucionesarquitectonicas` (mismo clúster que Magenta)
- [x] Colecciones como Magenta: `propiedades` (casas en venta), `colonias` y `proyectos` (portafolio)
- [x] API pública: `GET /solucionesarquitectonicas`, `GET /solucionesarquitectonicas/:slug`, `GET /solucionesarquitectonicas/proyectos`
- [x] Rutas de admin (alta, edición, baja, estado disponible / preventa / apartada / vendida, fotos) protegidas con `@RequireAdmin()`
- [x] Subida de fotos a **Cloudinary** con la misma cuenta que Inmo Js (`POST /solucionesarquitectonicas/images`, carpeta `solucionesarquitectonicas/`)
- [x] Script `npm run soluciones:seed` que sube las 27 fotos actuales a Cloudinary y carga las 6 casas y 12 proyectos
- [x] Next.js lee casas, proyectos y slider del backend (ISR cada 5 min) con respaldo local si el backend falla
- [x] Pruebas: backend (jest, 9 archivos + e2e) y frontend (vitest, 6 archivos)
- [ ] **Publicar** el backend en Heroku y correr el seed desde la Mac (ver README del backend)
- [ ] Cuando el CRM sea la fuente real: `SOLUCIONES_FALLBACK=off` en Vercel

**Parte 2 · Login de administrador y panel (hecho, 18 dic 2026)**
- [x] Login con Google para administradores: el backend verifica la cuenta, revisa el rol en `solucionesarquitectonicas.users` y da su propio token (7 días). La web solo guarda ese token en una cookie httpOnly; no tiene secretos ni decide permisos
- [x] Proyecto `solucionesarquitectonicas` en Google Cloud con su ID de cliente web (orígenes: vercel.app, localhost) — en modo prueba
- [x] Rutas de admin del backend con su propio guard (ya no usan los admins de Colima Go)
- [x] Panel `/admin` con el estilo de aP mezclado con el de Inmo Js: **Estudio** (tablero, obras, modelos, clientes) · **Operación** (cuadrillas, proveedores, materiales) · **Casas en venta** (inventario, nueva casa, embudo, comisiones, fraccionamientos) · **Configuración** (página web, usuarios)
- [x] Reales (backend): tablero, obras, modelos, inventario, alta y edición de casas con fotos a Cloudinary, portafolio de la página, fraccionamientos, usuarios y búsqueda
- [x] Colecciones nuevas `obras` y `modelos` con las 7 obras y 6 modelos de la demo (en el seed)
- [x] Al guardar una casa o un proyecto, la página pública se actualiza al momento (revalidación por etiqueta)
- [ ] **Dar el primer acceso**: `npm run soluciones:admin -- julioalberto.santiago@gmail.com` en backColimaApp (una vez)
- [ ] Para que el arquitecto entre: que entre a /login con Google y darle acceso en Panel → Usuarios
- [x] Dominio .com agregado como origen autorizado del cliente web en Google Cloud (22 dic 2026)

**Parte 3 · Clientes de obra y portal del cliente (hecho, 19 dic 2026)**
- [x] Colección `clientes` (contrato único, datos, obra ligada, monto, abonado, vendedor, estado, notas internas) con los 7 clientes de la demo en el seed
- [x] Panel → Clientes: crear, editar, borrar, buscar y filtrar; KPIs (activos, por cobrar, con acceso, atrasados)
- [x] Acceso al portal: usuario y contraseña (bcrypt en el backend; la contraseña solo se ve al crearla), mensaje listo para copiar o mandar por WhatsApp, activar/desactivar, cambiar contraseña y quitar acceso. Al desactivar o cambiar, las sesiones abiertas del cliente se cierran
- [x] `/login` → "Soy cliente" real (30 días de sesión, cookie httpOnly) y `/cliente` con SU obra: etapa, avance, entrega, residente, fotos y estado de cuenta. El backend solo le devuelve su contrato (sin presupuesto, gasto ni notas internas)
- [x] La demo completa del portal quedó en `/cliente/demo`
- [x] `/cliente` con el diseño de la propuesta (19 dic 2026): anillo de avance, etapa actual, semana de obra, entrega y días restantes, pagado; línea de tiempo de etapas con actividades; "Así va tu casa" por partida con fotos; pagos uno por uno con próximo pago; documentos con enlace
- [x] Panel: en cada obra, fechas de inicio y entrega, etapas (con plantilla) y avance por partida; en cada cliente, pagos (lo abonado se calcula solo) y documentos
- [ ] Portal, siguiente paso: planos con zoom, aprobación de acabados por el cliente, bitácora/mensajes, avisos (campana) y recibos de pago
- [ ] Subir PDFs directo desde el panel (hoy los documentos llevan enlace de Drive/Dropbox)
- [ ] Recuperar contraseña sin el estudio (hoy se la cambia el admin y se la manda por WhatsApp)

**Parte 4 · Oficiales de obra y bitácora de fotos (hecho, 19 dic 2026)**
- [x] (Desde el 23 dic 2026 en pantalla se llama **Residente de obra**; en el código, las rutas y el backend sigue siendo "oficial")
- [x] Panel → Operación → **Oficiales** (arriba de Cuadrillas): alta, edición, baja, obras asignadas, acceso al portal (usuario y contraseña) y su actividad
- [x] **Bitácora de fotos** en el mismo apartado: cada subida con la hora en que se tomó (EXIF de la foto o la fecha del archivo) y la hora en que se subió (la pone el servidor); avisa si una foto se subió días después o sin fecha; ocultar al cliente, quitar fotos, eliminar
- [x] El **admin también puede subir fotos** (a nombre del estudio) cuando el oficial no pudo
- [x] Portal de oficiales `/oficial` (pestaña "Oficial" en `/login`): sus obras, tomar foto con la cámara o elegir de la galería, comentario opcional; puede corregir su comentario el mismo día y borrar lo que subió por error en las 2 horas siguientes
- [x] El cliente ve las fotos en "Así va tu casa" y en "Lo que pasó en tu obra" con semana de obra y hora; la página se actualiza sola cada 30 s y avisa cuando hay fotos nuevas
- [x] Bitácora de ejemplo de Residencia Blanca (semanas 28 a 33) con fotos de detalle sacadas de las fotos reales de la obra
- [ ] **App móvil de oficiales con GPS**: guardar dónde se tomó cada foto y mostrarla en un mapa (hoy las fotos se suben sin ubicación: el navegador la quita)
- [ ] Recordatorio automático (WhatsApp/n8n) al oficial que no ha subido fotos en la semana
- [ ] Al eliminar una obra, decidir qué pasa con su bitácora (hoy se conserva)

**Parte 5 · Entrada única con Google (hecho, 19 dic 2026)**
- [x] `/login` único: "Continuar con Google" para todos; el backend decide si entra al panel, a /oficial o a /cliente
- [x] Quien entra con Google sin acceso queda registrado como **pendiente** y se le pide que solicite acceso
- [x] **Superadministrador único** (julioalberto.santiago@gmail.com): solo él ve Configuración → Usuarios y decide qué es cada cuenta (admin, oficial nuevo o existente, cliente nuevo o existente, sin acceso)
- [x] En las fichas de cliente y oficial: "Cuenta de Google" para ligar o desligar
- [x] Respaldo: usuario y contraseña para admins, oficiales y clientes (no se repite entre ellos); "Entrar con usuario y contraseña" en /login
- [x] **App de Google publicada** (en producción desde el 22 dic 2026): entra cualquier cuenta de Google, sin darla de alta antes; sin acceso queda como pendiente. Google no pide verificación porque los permisos no son sensibles. `/privacidad` y `/terminos` ya están (responsable, domicilio y correo en `LEGAL`, `data/site.ts`). Si cambia qué datos se guardan (por ejemplo GPS), hay que actualizar el texto
- [x] Google muestra "Soluciones en arquitectura e inmobiliaria" al pedir permiso (marca verificada y publicada el 23 dic 2026). Si se cambia el nombre o se sube logotipo, hay que verificar otra vez
- [ ] **Perfil de Empresa en Google**: creado el 22 dic 2026 como "Soluciones en Arquitectura" (igual al letrero). Falta subir logo y fotos, y verificarlo con un video grabado en la oficina; hasta entonces no se ve. Si el letrero cambia a "e Inmobiliaria", cambiar el nombre ahí
- [ ] Que un abogado revise el aviso de privacidad y los términos

**Tablero del equipo (22 dic 2026)**
- [x] `/admin` es un tablero de tareas en 3 columnas (Por hacer, En proceso, Hecho) para 3 puestos: Desarrollo, Arquitectura y Ventas (Residente de obra está oculto por ahora; se vuelve a mostrar agregándolo en `PUESTOS`, `lib/panel/tipos.ts`). Alta rápida, arrastrar o usar el botón (celular), fecha y hora, nota, filtro por persona. Los números de antes están en `/admin/resumen` (ya no sale en el menú; se quitó el 23 dic 2026 junto con el botón + y la campana)
- [x] En pantalla se lee el nombre de cada quien (Julio Santiago, Arturo Palacios, Saul Navarro) y su puesto en chico; los nombres están en `PUESTOS`, `lib/panel/tipos.ts`
- [x] Las tareas se dejan al **puesto**: se le puede apuntar algo a Ventas aunque esa persona todavía no entre. El superadministrador elige quién ocupa cada puesto en el botón **Equipo**
- [x] Google Calendar: cada quien conecta el suyo una vez y sus tareas con fecha se ponen, se mueven y se quitan solas, en un calendario aparte ("Tareas · Soluciones en arquitectura"). La app no puede ver sus otros calendarios. Mientras no esté configurado, cada tarea con fecha trae el botón "Agregar a mi Google Calendar"
- [x] Google Cloud listo (22 dic 2026): Google Calendar API encendida, permiso `calendar.app.created` agregado (Google lo clasifica como **no sensible**), direcciones de regreso en el cliente web y el arquitecto como usuario de prueba
- [x] Clave secreta de Google puesta en el VPS (22 dic 2026)
- [x] **Calendario del iPhone**: en el Tablero → "Conectar mi calendario", cada quien puede activar un enlace privado y suscribirse desde su iPhone, iPad o Mac (no necesita cuenta de Google). El iPhone lo actualiza por su cuenta (una hora o más). "Apagar enlace" lo invalida; también deja de servir si la cuenta pierde el acceso
- [x] **Entrar con Apple** en /login (publicado el 22 dic 2026; Julio ya entró con su Apple). En Apple Developer: app `com.solucionesenarquitectura.app` (servirá para la app móvil) y página `com.solucionesenarquitectura.web`, con dominio `www.solucionesenarquitectura.com` y regreso `https://www.solucionesenarquitectura.com/login`
- [ ] Conectar cada quien su calendario en el Tablero y probar con una tarea con fecha
- [x] El permiso del calendario ya no vence a los 7 días (app publicada). Quien lo conectó antes del 22 dic 2026 en la noche tiene que conectarlo una vez más
- [ ] Ventas (usa iPhone y no tiene Gmail): entra a /login con Apple, o con una cuenta de Google creada con su correo; luego hacerla administradora en Usuarios (decidido: puede ver todo el panel) y ponerla en Equipo → Ventas

**Multimedia para redes (26 dic 2026)**
- [x] Panel → Estudio → **Multimedia**: reels e imágenes con su texto, estado (borrador, listo, enviado, publicado) e historial. Los archivos se guardan en el Google Drive del negocio, no en Cloudinary
- [x] Google Drive API encendida, backend publicado y cuenta info.solucionesenarquitectura@gmail.com conectada (26 dic 2026)
- [x] Traer los 30 posts y los reels que deja Claude en la rama `posts-facebook`
- [x] n8n: el correo diario de las 8:00 toma de aquí el que sigue y lo anota como enviado
- [x] Botón **Palabras clave**: lo que busca la gente en Google y YouTube, por tema, con lo que ya se usó e ideas para reels. La lista está en `palabras/` de la rama `posts-facebook`
- [ ] Conectar Facebook e Instagram, probar con una publicación aprobada y activar la publicación automática

**Parte 6 · Lo que sigue en el panel (hoy con datos de ejemplo)**
- [x] Embudo y Comisiones quitados del panel (23 dic 2026): eran de ejemplo y no se van a usar
- [x] Personal (antes Cuadrillas), proveedores y materiales comprados por obra (23 dic 2026)
- [x] El residente se elige de la lista en cada obra (23 dic 2026)
- [ ] Agenda de hoy (citas, visitas) → Google Calendar

**De Inmo Js que falta traer**
- [x] Logo sobre las fotos al subirlas (23 dic 2026): dos logos en Casas en venta → Logos para fotos; se acomoda antes de subir y también se puede poner a las ya subidas
- [ ] Descargar la ficha de la casa
- [ ] Constructora y apartado por casa; clientes compradores con INE
- [ ] Documentación: formato de apartado, devolución de anticipo, contratos (con folio)
- [x] Estadísticas de la página y de cada casa (26 dic 2026): Panel → Estudio → Estadísticas. Falta contar también lo que pasa en la app (el backend ya lo acepta)
- [x] Ubicación (latitud, longitud, radio) y contorno de cada fraccionamiento en el mapa (23 dic 2026)
- [ ] Videos (YouTube) y tarjetas digitales

**Otros**
- [ ] Página por proyecto `/proyectos/[slug]` (la API ya tiene `GET /solucionesarquitectonicas/proyectos/:slug`)
- [ ] Catálogo público de modelos (sin costos)
- [x] El formulario de contacto guarda el **prospecto** además de abrir WhatsApp (rama `feat/prospectos`; publicar **después** del backend con `POST /prospectos`)
- [ ] Hospedar la API en el **VPS de Hostinger** (Docker + HTTPS), con respaldo diario de la base de datos
- [ ] Avisos automáticos por WhatsApp con **n8n** (fotos nuevas, pagos, cambio de etapa)
- [x] App móvil en las dos tiendas (dic 2026), con sus enlaces en la portada y en el pie (`TIENDAS`, `data/app.ts`). La de Apple solo está en la tienda de **México**: el enlace debe llevar `/mx/`

---

## Fase 3 · SEO técnico y velocidad

- [x] Sitio dado de alta en **Google Search Console** (propiedad de dominio) y portada enviada a indexar (23 dic 2026). **No borrar** en Hostinger el TXT `google-site-verification`: con él Google sabe que el dominio es nuestro
- [ ] Enviar `sitemap.xml` en Search Console cuando las casas sean reales (trae las fichas de cada casa)
- [ ] Dar de alta en **Bing Webmaster Tools**
- [ ] Páginas propias por proyecto: `/proyectos/[slug]` con texto, fotos y datos
- [ ] Páginas por zona cuando haya varias casas: “Casas en venta en [fraccionamiento], Colima”
- [ ] Textos `alt` de fotos con datos reales (zona, tipo de foto)
- [ ] Corregir lo que marcó Lighthouse: contraste de textos grises, orden de encabezados (h1 → h2 → h3) y tamaño mínimo de letra en etiquetas pequeñas
- [ ] Medir el efecto de la pantalla de entrada (splash) en la velocidad; acortarla si hace falta
- [ ] Activar **Vercel Analytics** y **Speed Insights**
- [ ] Revisar la velocidad real en celular (PageSpeed Insights) cuando esté en línea

---

## Fase 4 · SEO local y contenido (lo que más posiciona en Colima)

- [ ] Crear y verificar el **Perfil de Empresa en Google** (Google Maps) con la ubicación de la oficina, horario, fotos y categorías “Arquitecto” e “Inmobiliaria”
- [ ] Pedir **reseñas en Google** a clientes reales
- [ ] Usar exactamente el mismo nombre, dirección y teléfono en la página, Google y Facebook
- [ ] **Blog** con búsquedas locales, por ejemplo:
  - [ ] “¿Cuánto cuesta construir una casa en Colima en 2027?”
  - [ ] “Casas en venta con crédito Infonavit en Colima”
  - [ ] “Qué es la preventa y por qué conviene”
  - [ ] “Permisos y licencia de construcción en Colima”
- [ ] **Testimonios reales** de clientes (nunca inventados)
- [ ] Publicar cada casa en Facebook/Instagram enlazando a su ficha `/casas/[slug]`
- [ ] Publicar en portales (Inmuebles24, Lamudi, Vivanuncios) enlazando a la página

---

## Fase 5 · Dominio propio (.com)

- [x] Comprar el dominio: solucionesenarquitectura.com (Hostinger)
- [x] Conectarlo en Vercel → Settings → Domains (principal: www.solucionesenarquitectura.com; sin www redirige)
- [x] Dirección del sitio cambiada al dominio nuevo en data/site.ts (sitemap, canonical y enlaces compartidos)
- [x] Search Console y Perfil de Empresa en Google con el dominio nuevo
- [ ] Correo profesional con el dominio (contacto@…)

---

## Cuentas y seguridad

- [ ] Activar la verificación en dos pasos (2FA) en **Vercel**
- [ ] Revisar quién tiene acceso al repositorio y a Vercel

## Fotos por partida (dic 2026)
- Cada subida de fotos lleva una partida (Albañilería, Carpintería…) o "General" si no se elige. El backend la valida contra las partidas de la obra; si no existe, queda en General.
- Obras nuevas nacen con 10 partidas por defecto; en el editor de la obra se agregan o quitan.
- Oficial y admin pueden corregir la partida de un registro. El cliente filtra la galería por partida y ve cuántas fotos tiene cada barra de "Así va tu casa".
- En la Mac, después del `git pull`: `npm run soluciones:seed` en backColimaApp asigna partida a los avances de ejemplo.

## Muebles virtuales (dic 2026)

- [x] Ficha: botones Vacía · Minimalista · Contemporáneo y la línea que pone los muebles (también a pantalla completa y en celular)
- [x] Panel → cada casa → Muebles virtuales: buscar qué fotos sirven, amueblar, revisar, repetir, quitar o subir a mano
- [x] Backend (`backColimaApp`, `src/solucionesarquitectonicas/amueblado`)
- [x] Los muebles los pone Claude en 3D, sin IA de Google ni costo por foto (`muebles/LEEME.md`); la parte de Google del backend queda apagada (sin llave no hace nada)
- [x] Punto Rioja 01: fotos 2, 4, 5, 6, 7, 8 y 9 (recámaras, sala-comedor y cocina)
- [x] Punto Rioja 02: fotos 2, 3, 5, 7, 8 y 9 (sala, cocina, recámaras y sala-comedor)
