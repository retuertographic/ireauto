# Informe comparativo · Errores detectados frente a mejoras aplicadas

**Proyecto:** nueva web de IREAUTO 2000 con recepción online del vehículo
**Web original:** https://ireauto.es (WordPress + Divi)
**Nueva web:** https://retuertographic.github.io/ireauto/ (versión de presentación)
**Fecha de la medición:** 30/11/2026

Este informe toma cada error del primer informe (`INFORME-MEJORAS.md`) y comprueba su estado **hoy** en las dos webs. Todas las cifras se han vuelto a medir para este documento; no son las del primer informe.

---

## 1. Resumen

| Indicador | ireauto.es (hoy) | Nueva web | Resultado |
| --- | --- | --- | --- |
| Páginas que responden correctamente | 24 de 27 (2 redirigen a la portada y la recepción online no existe) | **27 de 27** | ✅ |
| Enlaces internos rotos (404) | 3 de 183 | **0 de 172** | ✅ |
| Enlaces de teléfono mal formados | 7 | **0** | ✅ |
| Páginas sin título principal (H1) | 11 | **0** | ✅ |
| Páginas sin meta descripción | 7 | **0** (con una descripción genérica de respaldo) | ⚠️ Parcial |
| Páginas con identificadores HTML duplicados | 14 | **0** | ✅ |
| Erratas detectadas | 5 | **0** | ✅ |
| Páginas que cargan una imagen de `localhost` | 24 | **0** | ✅ |
| Imágenes sin texto alternativo (5 páginas de muestra) | 55 de 90 (61 %) | 33 de 70 (47 %) | ⚠️ Parcial |
| Cabecera en móvil | 187 px, desaparece al bajar | **103 px fija** (60 px de barra + 43 px del aviso de recepción online) | ✅ |
| Ancho del texto en móvil (filas con margen) | 312 px | **350 px (+12 %)** | ✅ |
| Animaciones de entrada que dejan zonas en blanco | 338 elementos animados | **0** | ✅ |
| Peso del HTML de la portada (comprimido) | 63 KB | **30 KB (−53 %)** | ✅ |
| Peticiones al cargar la portada en móvil | 63 | **56 (−11 %)** | ✅ |
| Peso total de la portada en móvil | 2.647 KB | **2.191 KB (−17 %)** | ✅ |
| JavaScript descargado | 831 KB (21 archivos) | **595 KB (−28 %)** | ✅ |
| Tipografías descargadas | 13 archivos · 474 KB | **11 archivos · 233 KB (−51 %)** | ✅ |
| Servicios externos contactados | 7 | **3** | ✅ |
| Recepción online del vehículo | No existe | **Sí**, con Taller Flow (crea el expediente en el taller) | ✅ Nueva |

**Balance:** de los 30 puntos revisados en los apartados 3, 4 y 5, **27 están corregidos** y **3 lo están en parte**: Términos y Condiciones, meta descripciones y textos alternativos. Esos tres dependen de textos que tiene que aportar el cliente (detalle en el apartado 7).

---

## 2. Cómo se ha medido

- **Páginas:** las 27 rutas públicas de ireauto.es más la nueva `/recepcion-online/`, en las dos webs.
- **Enlaces:** se han comprobado todos los enlaces internos e imágenes de cada página (183 en el original y 172 en la nueva web).
- **Dispositivos:** móvil de 390 × 844 px y escritorio de 1440 × 900 px, con un navegador Chromium automatizado.
- **Rendimiento:** portada con caché vacía. Se han medido peticiones, peso, JavaScript, tipografías, LCP (tiempo hasta que aparece el elemento principal) y CLS (saltos de la página durante la carga).
- **Aviso:** las dos webs están en servidores distintos (WordPress en su propio servidor y GitHub Pages). Los tiempos de carga dependen en parte del servidor, así que los pesos y el número de peticiones son la comparación más justa.

---

## 3. Enlaces, teléfonos y errores técnicos

| # | Error del primer informe | ireauto.es hoy | Nueva web | Estado |
| --- | --- | --- | --- | --- |
| 1 | Pie › «Promociones» lleva a `/promociones-taller` (404) | Sigue roto (404) | Lleva a la sección Promociones de la portada | ✅ |
| 2 | Pie › «Instalación y homologación bola de remolque» (404) | Sigue roto (404) | Lleva a la página del Taller | ✅ (la página sigue pendiente de crear) |
| 3 | Pie › «Desempeño Ambiental» con dos direcciones pegadas y PDF inexistente | Sigue roto (404) | Lleva a `/desempeno-ambiental/` | ✅ (falta volver a subir el PDF de 2026) |
| 4 | Pie › «Términos y Condiciones» enlaza a `#` | Sigue igual | Enlace retirado | ⚠️ Falta redactar la página |
| 5 | Botón «Pide tu cita» con prefijo de Bélgica (`+32 552 235 064`) | Sigue en Taller, Kit distribución y Tacógrafos | +34 922 235 064 | ✅ |
| 6 | Enlaces `tel:34235064` (faltan dígitos) | Siguen en 9 páginas | +34 922 235 064 | ✅ |
| 7 | Enlace `tel:+3492210599` (falta un dígito) | Sigue en Reparación de inyectores | +34 922 100 599 | ✅ |
| 8 | Teléfonos sin el «+» internacional (`tel:34…`) | 5 números distintos así | Todos en formato +34 | ✅ |
| 9 | Imagen cargada desde `http://localhost:8080/pruebas9/…` | En las 24 páginas | Eliminada | ✅ |
| 10 | Erratas: «vehíuclo», «respuestos», «Regalmento» (×2), «Ireauto 200, S.L.U» | Las 5 siguen | Corregidas | ✅ |
| 11 | Identificadores HTML duplicados (`organizativa` ×9, `legal`…) | En 14 páginas | Ninguno | ✅ |

---

## 4. Versión móvil y diseño

| # | Problema del primer informe | ireauto.es hoy | Nueva web | Estado |
| --- | --- | --- | --- | --- |
| 1 | Cabecera de 186 px que no se queda fija | 187 px, desaparece al bajar | Barra fija de 60 px + aviso de recepción online (103 px en total) | ✅ |
| 2 | Filas al 80 % del ancho (312 px en un móvil de 390 px) | 312 px | 350 px | ✅ |
| 3 | Rellenos de escritorio que estrechan las columnas en móvil | Sigue | Rellenos medidos en la versión móvil y limitados a 50 px | ✅ |
| 4 | Títulos de 75–85 px que cambian de tamaño a saltos | Sigue | Tamaño progresivo, con un máximo de 40 px en móvil | ✅ |
| 5 | Texto de 13–14 px en móvil | Mínimo 14 px | Texto principal a 15 px como mínimo (las notas legales, a 12 px) | ✅ |
| 6 | Zonas en blanco hasta hacer scroll (animaciones de Divi) | 338 elementos animados | Ninguno: el contenido se ve desde el principio | ✅ |
| 7 | Saltos de la página mientras carga | CLS de 0,07–0,12 en móvil y hasta 0,86 en escritorio, según la carga | CLS de 0,004 en móvil y 0 en escritorio | ✅ |
| 8 | El aviso de cookies tapa el WhatsApp y el sello de reCAPTCHA queda encima | Sigue | Aviso adaptado, con opción «Solo necesarias» y sin sello flotante | ✅ |
| 9 | Un solo botón de WhatsApp | Sigue | Panel con 3 contactos (Taller, Lab Diésel, Ventas) | ✅ |
| 10 | Menú del Portal de Transparencia oculto tras una hamburguesa en móvil | Sigue | Botones de acceso rápido visibles | ✅ |
| 11 | Sin página 404 propia | Página de WordPress | Página propia con enlace a la recepción online | ✅ |
| 12 | Blog con cuatro tipos de bloque | (original) | Copiado con sus cuatro maquetaciones (lista, destacada, rejilla y carrusel) | ✅ |

> **Escritorio:** la cabecera pasa de 153 a 206 px porque se ha añadido arriba la barra roja de «Recepción online», que el cliente pidió destacar en todo momento. Al bajar, el menú se queda fijo arriba con solo 41 px.

---

## 5. SEO

| # | Problema del primer informe | ireauto.es hoy | Nueva web | Estado |
| --- | --- | --- | --- | --- |
| 1 | Páginas sin H1 (blog, transparencia, legales, categorías…) | 11 páginas | 0 | ✅ |
| 2 | Dos páginas de privacidad con el mismo contenido | Sin *canonical* | `/politica-privacidad/` apunta a `/politica-de-privacidad/` | ✅ |
| 3 | Páginas del sitemap que redirigen a la portada | 2 (descarbonizar, promociones Citroën) | Las 2 con contenido propio | ✅ |
| 4 | Páginas sin meta descripción | 7 | 0, aunque usan una descripción genérica | ⚠️ Conviene redactar una por página |
| 5 | Sin datos estructurados del negocio | Solo los genéricos de Yoast (WebPage, Organization…) | Ficha `AutoRepair` (dirección, horario, teléfono, coordenadas), acción de reserva hacia la recepción online y preguntas frecuentes | ✅ |
| 6 | Imágenes sin texto alternativo | 61 % de las imágenes | 47 % | ⚠️ Faltan textos descriptivos |
| 7 | Mantener las URL para no perder posicionamiento | — | Se conservan las mismas URL, con la «/» final | ✅ |

---

## 6. Rendimiento (portada en móvil)

| Medida | ireauto.es | Nueva web | Diferencia |
| --- | --- | --- | --- |
| HTML comprimido | 63 KB | 30 KB | −53 % |
| Peticiones | 63 | 56 | −11 % |
| Peso total | 2.647 KB | 2.191 KB | −17 % |
| JavaScript | 831 KB | 595 KB | −28 % |
| CSS | 82 KB | 20 KB | −76 % |
| Tipografías | 13 archivos · 474 KB | 11 archivos · 233 KB | −51 % |
| Servicios externos | 7 | 3 | −4 |
| LCP (aparece el contenido principal) | 1,6–2,0 s | 0,5–0,9 s | Unas 2–3 veces más rápido |
| CLS (saltos durante la carga) | 0,07–0,12 | 0,004 | Prácticamente sin saltos |

Los valores de LCP y CLS se han medido dos veces y se dan como intervalo porque varían entre cargas.

---

## 7. Lo que queda pendiente (depende del cliente)

| # | Tema | Situación |
| --- | --- | --- |
| 1 | Página de **Términos y Condiciones** | No existe en la web original; el enlace se ha retirado hasta tener el texto |
| 2 | Página de **bola de remolque** | No existe; el enlace lleva al Taller hasta recrearla |
| 3 | **PDF «Desempeño ambiental 2026»** | Da 404 en el servidor original; hay que volver a subirlo |
| 4 | **Meta descripciones** propias en 7 páginas | Ahora usan un texto genérico |
| 5 | **Textos alternativos** de las imágenes | Quedan un 47 % sin texto descriptivo |
| 6 | **Horario** | La web original muestra tres horarios distintos. La nueva usa el que más se repite (L–J 07:30–16:30 · V 07:30–16:00); falta que el cliente lo confirme |
| 7 | **Promociones caducadas** | Promo baterías «hasta el 31/12/2025», Promociones Citroën y la entrada «El mejor SUV de 2019» |
| 8 | **Enlace «Entradas más antiguas» del blog** | No incluido: la segunda página del blog no existe en el clon |

---

## 8. Mejoras nuevas (no estaban en la web original)

- **Recepción online del vehículo** en `/recepcion-online/`, con el widget de **Taller Flow**, el mismo sistema que usa Green Car Service Tenerife. Se ha probado con un envío real, que creó en el taller el expediente **EXP-W926171**. Conviene borrarlo.
- **Acceso a la recepción en todas las páginas:** barra superior, botón en el menú, botón flotante, barra fija en móvil, bloque en la portada y franja en las páginas de servicio.
- **Mejoras en el propio widget de Taller Flow:**
  - se ha corregido el fallo que lo hacía crecer sin fin al insertarlo en una web;
  - se ha añadido el permiso de cámara, para que el cliente pueda hacer fotos desde el móvil.

  Las dos mejoras sirven también para las demás empresas que usan Taller Flow.

---

## 9. Errores encontrados al preparar este informe (ya corregidos)

Al repetir la auditoría sobre la nueva web aparecieron cuatro problemas del propio clon, que se corrigieron antes de cerrar este informe:

1. **4 enlaces internos rotos:** páginas que en ireauto.es redirigen a la portada (aire acondicionado, promo descarbonización, promo aceite y página de autor) daban 404 en el clon. Ahora llevan a la sección equivalente.
2. **Un teléfono mal formado**, `+922 826 427`, que ya venía mal en una página antigua del original. Ahora es +34 922 826 427.
3. **Tipografías demasiado pesadas:** el clon descargaba 40 archivos de fuentes (863 KB), más que el original. Ahora descarga 11 (233 KB).
4. **Nota legal de los formularios a 11 px:** subida a 12 px.

Con estas correcciones, la nueva web queda con **0 enlaces rotos** y **0 teléfonos mal formados**.
