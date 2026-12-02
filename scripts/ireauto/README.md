# Extracción de ireauto.es

Scripts usados para copiar el contenido de la web WordPress/Divi a `src/content/ireauto/*.json`.

| Paso | Script | Resultado |
| --- | --- | --- |
| 1 | `curl` de cada URL del sitemap + API REST (`/wp-json/wp/v2/pages`, `posts`, `categories`) | HTML guardado por página |
| 2 | `node scripts/ireauto/extract.js <raw_dir> <slug…>` | Estructura Divi (secciones → filas → columnas → módulos) con estilos calculados en escritorio (1440px) y móvil (390px) |
| 3 | `python3 scripts/ireauto/transform.py <raw_dir> src/content/ireauto` | JSON limpio: visibilidad por dispositivo, tipografía fluida, enlaces y recursos locales, correcciones de enlaces rotos y erratas |
| 4 | `python3 scripts/ireauto/anchors.py <raw_dir> <html_dir> src/content/ireauto` | Anclas internas (`#contacto`, `#cita-taller`, …) |
| 5 | `python3 scripts/ireauto/shortcodes.py <rest.json> <slug> <out.json> [post]` | Páginas que existen en WordPress pero redirigen (301) en la web: `descarbonizar-motor-tenerife`, `promociones-citroen-tenerife` |
| 7 | `python3 scripts/ireauto/optimize_images.py` | Copias WebP de las imágenes (1920 px y 800 px para móvil); la web las usa automáticamente |
| 6 | `python3 scripts/ireauto/patch_blog.py src/content/ireauto/blog.json` | Maquetación del blog (lista, destacado, rejilla, slider) medida en ireauto.es/blog |

Los recursos (imágenes, PDF y ODT del Portal de Transparencia) están en `public/sites/ireauto/uploads/`, con la misma ruta que tenían en `wp-content/uploads/`.
