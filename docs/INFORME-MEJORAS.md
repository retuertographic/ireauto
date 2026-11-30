# Informe de mejoras · Nueva web IREAUTO 2000

**Proyecto:** copia completa de https://ireauto.es con sistema de **recepción online del vehículo** y mejoras visuales y técnicas.
**Fecha:** 30/11/2026
**Base técnica:** plantilla *AI Website Cloner* (Next.js 16 + React 19 + Tailwind CSS 4).

---

## 1. Resumen

| | Web actual (WordPress + Divi) | Nueva versión |
| --- | --- | --- |
| Páginas copiadas | 27 URL públicas + 2 páginas que ya no se muestran | **29 rutas + página nueva `/recepcion-online/`** |
| Portal de Transparencia | Sí | **Sí, completo** (9 apartados, 45 documentos PDF/ODT descargados en local) |
| Recepción online del vehículo | No existe (solo formularios "Pedir cita" básicos) | **Asistente de 5 pasos con fotos, firma y referencia** |
| Llamadas a la acción de recepción | — | En **todas las páginas** (barra superior, menú, botón flotante, barra móvil, bloque en inicio y franja en páginas de servicio) |
| Cabecera en móvil | 186 px, no fija | 60 px, fija, con botón "Check-in" |
| Ancho útil del contenido en móvil | 80 % (312 px en un móvil de 390 px) | 100 % menos 20 px de margen (350 px): **un 12 % más de ancho para el texto** |
| Enlaces rotos detectados | 8 | **0** (corregidos) |
| Peso HTML de la portada (comprimido gzip) | 63 KB | **30 KB (−53 %)**, pregenerado como HTML estático |

El diseño original se mantiene: colores (rojo #C10F1B, pizarra #333B44, azul noche #171728), tipografías (Ubuntu, Lato, Teko, Montserrat, Rubik, Open Sans), estructura de secciones, textos, imágenes y orden de contenidos.

---

## 2. Sistema de recepción online del vehículo

> **Nota sobre las referencias:** el cliente pidió basarse en el sistema de *Green Card Service Tenerife* y de *Concepto Mecánica*. No conseguimos localizar ninguna de las dos webs: las búsquedas no dieron resultados y los dominios probables no responden. Por eso el sistema reúne las prácticas habituales de recepción y cita online en talleres (formularios de cita de talleres canarios, pre-check-in de concesionarios). **Si el cliente nos da las URL exactas, adaptaremos campos y textos para igualarlos.**

### 2.1 Dónde se destaca (protagonismo "en todo momento")
1. **Barra roja superior** en todas las páginas: "NUEVO · Recepción online del vehículo… → Hacer check-in".
2. **Menú principal**: botón rojo "RECEPCIÓN ONLINE" con un pulso animado (3 veces, para no molestar).
3. **Escritorio**: botón flotante "Recepción online" junto al de WhatsApp.
4. **Móvil**: barra fija inferior con *Check-in online* · *Llamar* · *WhatsApp*, y botón "Check-in" en la cabecera.
5. **Inicio**: bloque nuevo justo después del carrusel principal, con el mismo estilo que "LAB DIÉSEL IREAUTO" (fondo pizarra, título grande en mayúsculas, adhesivo "NUEVO" y 4 tarjetas con borde blanco que explican el proceso).
6. **Páginas de servicio, blog y entradas**: franja roja "¿Traes tu vehículo al taller?" antes del formulario de contacto.
7. **Formularios de contacto y cita existentes**: aviso "¿Vienes al taller? Haz la recepción online…".
8. **Pie de página**: enlace "Recepción online del vehículo" con la etiqueta NUEVO.

### 2.2 La página `/recepcion-online/`
- Cabecera con foto del taller: "Recepción online de tu vehículo" (3 minutos · turismos, furgonetas e industriales · confirmación por WhatsApp).
- **Cómo funciona** en 4 pasos: Registra tu vehículo → Te confirmamos la cita → Deja el coche y las llaves → Presupuesto y aviso.
- **Asistente en 5 pasos**, con barra de progreso:
  1. **Vehículo:** matrícula (estilo placa europea, admite formatos actuales y provinciales como TF), tipo (turismo, furgoneta, industrial, autobús), marca, modelo, km, año, combustible y bastidor (opcional, para pedir recambios).
  2. **Servicio:** 17 servicios reales del taller (incluidos Laboratorio diésel, tacógrafo, limpieza con ozono y descarbonización), descripción de síntomas, testigos encendidos en el cuadro y **hasta 5 fotos** (se comprimen en el móvil antes de enviarlas).
  3. **Cita y entrega:** día preferido (solo de lunes a viernes, a partir de mañana) y franja según el horario del taller; modo de entrega (dejar el vehículo, esperar en el taller o **vehículo de sustitución con AIVALU**); presupuesto ("avisadme antes" o autorizar hasta 300 € / 600 €).
  4. **Datos del cliente:** nombre, teléfono/WhatsApp, email, NIF/CIF para la factura, empresa o flota, medio de contacto preferido y código promocional (p. ej. BATERIA25).
  5. **Confirmar:** resumen editable, observaciones, **firma de conformidad** (con el dedo o el ratón), autorización de la orden de trabajo, privacidad (RGPD) y consentimiento comercial opcional.
- **Al terminar:** referencia única (p. ej. `IRE-261130-JJ79`), instrucciones para el día de la entrega y botones **Enviar resumen por WhatsApp**, **Añadir al calendario** (.ics) e **Imprimir**.
- **Borrador automático:** si el cliente sale a medias, lo recupera al volver (sin fotos ni firma, por privacidad).
- Validación en cada paso con mensajes claros, accesible con teclado y lector de pantalla.
- Preguntas frecuentes con datos estructurados (FAQPage) para Google.

### 2.3 A dónde llegan las solicitudes
La ruta `/api/recepcion` valida los datos en el servidor, genera la referencia y:
- guarda cada solicitud en un registro (`recepcion.jsonl`);
- si se configura la variable `RECEPCION_WEBHOOK_URL`, la reenvía a Make, Zapier o n8n. Desde ahí puede llegar por email a recepcion@ireauto.com, a una hoja de cálculo, al CRM o al programa de gestión del taller.

Los formularios de contacto y "Pedir cita" que ya existían en la web funcionan igual, a través de `/api/contacto`.

**Pendiente de decidir con el cliente:** el destino final de los avisos (email o programa de gestión) y si el taller tiene buzón de llaves para entregas fuera de horario. Si lo tiene, se añadiría como cuarta opción de entrega.

---

## 3. Mejoras visuales y de versión móvil

| # | Problema en la web actual | Mejora aplicada |
| --- | --- | --- |
| 1 | La cabecera en móvil ocupa 186 px (logotipo de 121 px + barra de 65 px con hamburguesa) y no queda fija | Barra compacta y fija de 60 px con logotipo, botón "Check-in" y menú desplegable animado |
| 2 | En móvil las filas ocupan el 80 % del ancho (312 px en un móvil de 390 px): mucho margen y texto apretado | Contenido a todo el ancho con márgenes de 20 px |
| 3 | En móvil se mantienen los rellenos de escritorio en px y algunas columnas quedan muy estrechas | Rellenos medidos en la propia versión móvil de la web y limitados a 50 px |
| 4 | Los títulos de 75–85 px se escalan a saltos | Tipografía fluida que pasa de forma progresiva del tamaño móvil al de escritorio, con máximo de 40 px en móvil |
| 5 | Textos de 13–14 px en móvil | Texto mínimo de 15 px en móvil |
| 6 | Secciones que aparecen en blanco hasta que se hace scroll (animaciones de entrada de Divi) | Contenido visible desde el principio |
| 7 | El aviso de cookies tapa el botón de WhatsApp y el sello de reCAPTCHA queda superpuesto | Aviso de cookies adaptado a la barra móvil, con opción "Solo necesarias" y sin sello flotante |
| 8 | Botón de WhatsApp en solitario | Panel con los 3 contactos reales (Taller, Lab Diésel, Venta de vehículos) y mensaje prerrellenado |
| 9 | En escritorio el menú desaparece al bajar | El menú se queda fijo arriba al hacer scroll |
| 10 | Menú del Portal de Transparencia con hamburguesa en móvil (difícil de usar) | Accesos rápidos en forma de botones, visibles en todos los dispositivos |
| 11 | Enlaces del pie con poco espacio para el dedo | Zonas táctiles más altas en móvil |
| 12 | Botones con letras muy separadas que no caben en móvil | Espaciado de letras reducido en pantallas pequeñas |
| 13 | Sin indicación de la página activa | Subrayado rojo en la sección actual del menú |
| 14 | Página 404 por defecto de WordPress | Página 404 propia con acceso al inicio y a la recepción online |

En `docs/design-references/ireauto/` hay capturas antes/después en móvil (portada, taller y transparencia) y una captura de la página de recepción online.

---

## 4. Errores corregidos

| # | Error en la web actual | Corrección |
| --- | --- | --- |
| 1 | Pie > "Promociones" enlaza a `/promociones-taller` → **404** | Enlaza a la sección Promociones de la portada |
| 2 | Pie > "Instalación y homologación bola de remolque" → **404** | Enlaza a Taller (la página ya no existe; recomendamos recrearla) |
| 3 | Pie > "Desempeño Ambiental": la URL está mal formada (dos direcciones pegadas) y el PDF de 2026 da **404** | Enlaza a la página `/desempeno-ambiental/` |
| 4 | Pie > "Términos y Condiciones" enlaza a `#` (no existe la página) | Enlace retirado (recomendamos redactar la página) |
| 5 | Botón "Pide tu cita" con el teléfono **tel:+32552235064** (prefijo de Bélgica) en Taller, Kit distribución y Tacógrafos | Corregido a +34 922 235 064 |
| 6 | Enlaces `tel:34235064` (le faltan dígitos) en 9 páginas | Corregido a +34 922 235 064 |
| 7 | Enlace `tel:+3492210599` (le falta un dígito) en Reparación de inyectores | Corregido a +34 922 100 599 |
| 8 | Teléfonos sin prefijo internacional (`tel:34…`) | Normalizados al formato +34 |
| 9 | La cabecera carga una imagen desde `http://localhost:8080/pruebas9/…` (imagen rota y contenido inseguro) | Eliminada |
| 10 | Erratas: "vehíuclo", "Regalmento", "respuestos", "Ireauto 200, S.L.U" | Corregidas a "vehículo", "Reglamento", "repuestos", "Ireauto 2000, S.L.U" |
| 11 | IDs HTML duplicados (`organizativa` ×9, `legal`…) en el Portal de Transparencia | Anclas únicas |

---

## 5. SEO y rendimiento

| Problema | Mejora |
| --- | --- |
| Blog, Portal de Transparencia, páginas legales y de categoría **sin H1** | Todas las páginas tienen un H1 |
| `/politica-privacidad/` y `/politica-de-privacidad/` tienen el mismo contenido (contenido duplicado) | Se conservan las dos URL, con *canonical* a `/politica-de-privacidad/` |
| El sitemap incluye URL que redirigen a la portada (`/descarbonizar-motor-tenerife/`, `/promociones-citroen-tenerife/`) | Las dos páginas vuelven a tener contenido propio |
| 7 páginas sin meta descripción | Se mantienen las de Yoast y se añade una descripción general de respaldo (recomendamos redactar una por página) |
| Sin datos estructurados del negocio | JSON-LD `AutoRepair` (dirección, coordenadas, horario, teléfono) con acción `ReserveAction` hacia la recepción online |
| 8 familias de Google Fonts con decenas de variantes, jQuery y los scripts de Divi | Fuentes servidas desde el propio dominio, solo con los pesos que se usan; HTML generado de antemano y sin jQuery |
| URL de WordPress | Se conservan exactamente (con "/" final), así no se pierde posicionamiento |
| Imágenes sin texto alternativo: 14 de 19 en la portada y 14 de 14 en Seguros | En las tarjetas se usa el título como texto alternativo; el resto queda como recomendación |

---

## 6. Inventario de páginas copiadas

| Ruta | Página |
| --- | --- |
| `/` | Inicio (coches de ocasión y taller multimarca) |
| `/recepcion-online/` | **NUEVA** · Recepción online del vehículo |
| `/taller-multimarca-tenerife/` | Taller Multimarca |
| `/reparacion-inyectores-diesel-tenerife/` | Laboratorio Diésel · Reparación de inyectores |
| `/revision-tacografos-tenerife/` | Revisión de tacógrafos |
| `/cambio-baterias-tenerife/` | Baterías −30 % |
| `/taller-cambio-kit-distribucion-tenerife/` | Promo Kit de distribución |
| `/limpieza-coche-ozono-taller-tenerife/` | Limpieza con ozono |
| `/taller-tenerife-iniciativa-solidaria/` | Iniciativa cambio de aceite gratis para sanitarios |
| `/seguros/` | Seguros |
| `/portal-de-transparencia/` | **Portal de Transparencia** (9 apartados + documentos PDF/ODT) |
| `/reconocimiento-de-financiacion/` | Reconocimiento de financiación (Subvención Industria 2019) |
| `/politica-de-calidad-y-medio-ambiente/` | Política de calidad y medio ambiente |
| `/desempeno-ambiental/` | Desempeño ambiental |
| `/politica-de-privacidad/` · `/politica-privacidad/` | Política de privacidad (las dos URL existentes) |
| `/politica-de-cookies/` | Política de cookies |
| `/blog/` | Blog |
| `/consejos-adblue-taller-diesel-tenerife/` | Entrada: Consejos AdBlue |
| `/pasar-vehiculo-mixto-a-turismo-tenerife/` | Entrada: Pasar de mixto a turismo |
| `/descarbonizar-motor-tenerife/` | Entrada: Descarbonizar el motor (redirigía a la portada en la web actual) |
| `/nueva-citroen-berlingo-canarias/` | Entrada: Nueva Citroën Berlingo |
| `/el-mejor-suv-de-2019/` | Entrada: El mejor SUV de 2019 |
| `/citroen-tenerife/` · `/consejos-taller/` · `/gama-suv/` | Categorías del blog |
| `/promociones-citroen-tenerife/` | Promociones Citroën (página antigua, redirigía a la portada; contenido rescatado) |

Los enlaces externos se mantienen: IREAUTO Ocasión (ocasion.ireauto.es), AIVALU, Facebook, YouTube, BOE y Registradores.

---

## 7. Recomendaciones pendientes (requieren decisión o contenido del cliente)
1. Decidir a dónde llegan las recepciones online (email, Google Sheets o programa de gestión) y configurar `RECEPCION_WEBHOOK_URL`.
2. Unificar el horario: la web actual da tres distintos (07:00–17:00; 07:30–16:30; viernes hasta 16:00). La nueva versión usa *L–J 07:30–16:30 · V 07:30–16:00*, el que más se repite.
3. Redactar la página de "Términos y Condiciones" (o aviso legal) y recrear la de "Bola de remolque".
4. Revisar las promociones caducadas: "Promo batería válida hasta el 31/12/2025", la página de Promociones Citroën y la entrada "El mejor SUV de 2019".
5. Escribir textos alternativos descriptivos para las imágenes y metadescripciones propias para las páginas legales.
6. Si existe buzón de llaves o servicio de recogida a domicilio, añadirlo como opción de entrega.
7. Subir de nuevo el PDF "Desempeño ambiental 2026", que da 404 en el servidor actual.

---

## 8. Cómo ejecutar
```bash
npm install
npm run dev        # desarrollo en http://localhost:3000
npm run check      # lint + tipos + compilación de producción
npm run build && npm start
```
Variables opcionales: `RECEPCION_WEBHOOK_URL` (reenvío de solicitudes) y `RECEPCION_STORE_DIR` (carpeta del registro).
