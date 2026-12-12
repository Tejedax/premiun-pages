# Premiun Pages | Alvin — Portafolio

Sitio estático de una sola página para vender servicios de creación de páginas web.
Sin frameworks ni dependencias en el navegador: solo HTML, CSS y JavaScript.

## Cómo ejecutarlo

El sitio se publica como archivos estáticos. Para verlo en local:

```bash
cd Portafolio
python -m http.server 8080
```

Luego abre <http://localhost:8080> en el navegador.

> Con "Live Server" de VS Code también funciona: clic derecho sobre
> `index.html` → *Open with Live Server*.

## Estructura

```
Portafolio/
├── index.html                # Página única con todas las secciones
├── aviso-de-privacidad.html  # Página legal
├── gracias.html              # Confirmación tras enviar el formulario
├── 404.html                  # Página no encontrada (GitHub Pages la usa sola)
├── css/                      # Fuentes editables + estilos.min.css (generado)
├── js/                       # Módulos editables + app.min.js (generado)
├── assets/img/               # Logo, favicon e imágenes de proyectos
├── assets/fonts/             # Inter y Sora (subconjunto, ver más abajo)
├── herramientas/             # Script de build y fuentes originales
├── _headers                  # Caché y seguridad (Netlify/Cloudflare; GitHub Pages no lo lee)
├── .nojekyll                 # GitHub Pages: sirve el sitio sin procesarlo
└── README.md
```

La documentación de publicación y edición está en la carpeta `documentacion/`,
un nivel arriba de `Portafolio/` (no se publica con el sitio):

- `documentacion/GUIA-PUBLICACION-Y-CONTENIDO.md` — pasos para publicar en
  GitHub Pages y actualizar contenido sin tocar código.
- `documentacion/CHECKLIST-LANZAMIENTO.md` — lista de comprobación previa.
- `documentacion/PLANTILLAS-CONTENIDO.md` — bloques listos para proyectos y
  testimonios reales.

## Editar y reconstruir (importante)

Las páginas cargan **`css/estilos.min.css`** y **`js/app.min.js`**, que se
generan a partir de los archivos fuente. Si cambias `css/*.css` o `js/*.js`,
vuelve a generar los optimizados:

```powershell
powershell -ExecutionPolicy Bypass -File herramientas\build.ps1
```

El script necesita Python (`pip install fonttools brotli`) y Node.js; **el
sitio publicado no necesita ninguno de los dos**. Usa la copia de esbuild que
npm ya tiene en caché (sin conexión); si es la primera vez en ese equipo,
ejecuta una vez `npx esbuild@0.24 --version` con red para descargarla.

Qué hace el build:

1. Subconjunto de las fuentes con los caracteres que usa el sitio
   (Inter 47 → 20 KB, Sora 15 → 9 KB).
2. Une y minifica los 4 CSS en un solo archivo (52 → 28 KB, 1 petición).
3. Empaqueta y minifica los módulos JS en un solo archivo (35 → 11 KB, 1 petición).

> **Cambios de contenido no requieren build.** Si solo editas textos, precios,
> FAQ, imágenes o enlaces en los `.html`, guarda y publica. El build solo es
> necesario al tocar `css/*.css`, `js/*.js` o las fuentes. Nunca edites a mano
> `estilos.min.css` ni `app.min.js`.

## Caché y compresión al publicar

`_headers` aplica en **Netlify / Cloudflare Pages**: HTML revalidado,
estáticos en caché 7–30 días y cabeceras de seguridad. La compresión
(gzip/Brotli) es automática en esos servicios.

### GitHub Pages

GitHub Pages **no lee `_headers`** ni permite cabeceras personalizadas.
La caché la controla GitHub. Publica el contenido de `Portafolio/` en la
raíz del repositorio (o en `/docs`) y activa Pages desde la rama
correspondiente. La URL será `https://<usuario>.github.io/<repositorio>/`
o `https://<usuario>.github.io/` si el repositorio es
`<usuario>.github.io`. El archivo `.nojekyll` ya está incluido para que
GitHub Pages sirva el sitio tal cual.

Esta instancia está publicada en:

```text
https://tejedax.github.io/premiun-pages/
```

La URL ya está aplicada en `index.html`, `aviso-de-privacidad.html`,
`sitemap.xml` y `robots.txt` (canonical, Open Graph, JSON-LD y sitemap). Si
cambias de dominio, reemplaza `https://tejedax.github.io/premiun-pages/` en
esos cuatro archivos, con barra final.

Si publicas en **Apache**, añade a `.htaccess`:

```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/json
</IfModule>
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType text/css "access plus 7 days"
  ExpiresByType application/javascript "access plus 7 days"
  ExpiresByType image/svg+xml "access plus 30 days"
  ExpiresByType font/woff2 "access plus 30 days"
</IfModule>
```

Si publicas en **Nginx**:

```nginx
gzip on;
gzip_types text/html text/css application/javascript image/svg+xml application/json;
location ~* \.(css|js)$ { add_header Cache-Control "public, max-age=604800"; }
location ~* \.(woff2|png|svg|webp)$ { add_header Cache-Control "public, max-age=2592000"; }
location ~* \.html$ { add_header Cache-Control "public, max-age=0, must-revalidate"; }
```

## Contenido que debes personalizar antes de publicar

| Qué | Estado / dónde |
|-----|----------------|
| Número de WhatsApp | ✅ `+1 809-491-5427`. Se cambia en `data-whatsapp` del `<body>` y en el número visible; el JS actualiza los 7 enlaces |
| Correo | ✅ `alvintejedax@gmail.com` en `index.html` y en el aviso de privacidad |
| Precios | ✅ Esencial RD$ 999, Profesional RD$ 1,499 y Negocio RD$ 2,499 en `#paquetes` |
| Imágenes de proyectos | ✅ Capturas de las dos demos publicadas en `assets/img/proyecto-*.webp` |
| Dominio | ✅ `https://tejedax.github.io/premiun-pages/` en canonical, Open Graph, JSON-LD, `sitemap.xml` y `robots.txt` |
| Formspree | ✅ Endpoint `https://formspree.io/f/mzegbkkb` en el atributo `action` del `<form>` |
| Portafolio | ✅ Dos demos publicadas (Navaja & Corona y Sazón de Patio), marcadas como demostraciones |
| Testimonios | ⏳ Sección retirada hasta tener clientes reales que autoricen su cita |

## Estado del proyecto

- ✅ Etapas 1–10: arquitectura, HTML, CSS, componentes, interacciones,
  formulario, SEO y accesibilidad WCAG 2.2 AA.
- ✅ Etapa 11: rendimiento (fuentes, CSS/JS minificados, preload, caché).
- ✅ Etapa 12: regresión completa (113 comprobaciones OK) en Chromium/Edge,
  Firefox y WebKit (aproximación a Safari), en móvil y escritorio; enlaces,
  metadatos, imágenes, consola y axe sin errores.
- ✅ Página 404 propia, con `noindex` y enlaces de recuperación.
- ✅ Datos comerciales: WhatsApp, correo y precios actualizados.
- ✅ Portafolio honesto: dos demos publicadas y marcadas como tales, sin clientes inventados.
- ✅ Testimonios de ejemplo retirados; se añadirán con clientes reales.
- ✅ Condiciones claras: sin soporte gratuito de 30 días; el cliente publica el sitio en su propio hosting.
- ✅ Publicado en GitHub Pages: `https://tejedax.github.io/premiun-pages/`
  (URL aplicada en canonical/OG/JSON-LD/sitemap/robots).
- ✅ Formulario: endpoint de Formspree configurado; falta la prueba real de extremo a extremo tras publicar.
- ⏳ Analítica: no instalada (decisión del negocio).

## Pruebas

La regresión de la Etapa 12 vive en `../rendimiento/etapa12-regresion.js` y
necesita el servidor local y Playwright instalado **fuera** del proyecto:

```powershell
# Terminal 1, desde la raíz del proyecto
python rendimiento\servidor.py 8124

# Terminal 2
node rendimiento\etapa12-regresion.js
```

Genera `rendimiento/etapa12-resultados.json` y capturas en
`rendimiento/etapa12-capturas/`. Playwright no forma parte del sitio
publicado; solo se usa para probar. Para revisar solo enlaces, anclas,
recursos y metadatos (sin navegador):

```powershell
node rendimiento\auditar-enlaces.js
```

Si Playwright no está instalado:

```powershell
npm install playwright --prefix C:\Users\user\AppData\Local\Temp\opencode\pw
npx --prefix C:\Users\user\AppData\Local\Temp\opencode\pw playwright install firefox webkit
```

### Añadir proyectos cuando existan

El CSS (`.tarjeta--proyecto`) y `js/filtros.js` siguen preparados. Hay bloques
listos para copiar en `documentacion/PLANTILLAS-CONTENIDO.md`. Para añadir un
proyecto real, duplica una de las tarjetas de `#proyectos`, actualiza
`data-categoria` (`landing`, `tienda` o `corporativo`) y cambia la captura y
el enlace. Si quieres el detalle ampliado, añade un botón `.enlace-detalle`
con `data-proyecto`. No inventes clientes ni resultados: si es una demo,
indícalo como en las dos tarjetas actuales.
