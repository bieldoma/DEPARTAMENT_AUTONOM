# Exportación y revisión

## Formatos de salida

- **HTML**: para presentar en navegador o compartir enlace. Un `index.html` autocontenido (CSS en `<style>`, imágenes en `assets/` o en `docs/.../`) o un único archivo con recursos incrustados si se va a enviar.
- **PDF**: para adjuntar o archivar. Una diapositiva por página, 16:9 o A4 horizontal.
- Salvo que la tarea pida solo uno, se entregan HTML y PDF con el mismo contenido. Si la tarea pide otro formato (Markdown, `.pptx`, Google Slides), indícalo y no lo sustituyas por tu cuenta.

## HTML

- Sin dependencias de red salvo las imprescindibles: nada de CDN para fuentes, iconos o frameworks. Si necesitas una fuente externa, incrústala o usa una pila del sistema.
- CSS mínimo: una diapositiva por sección, `aspect-ratio: 16 / 9`, `max-width: 1280px`, `margin: auto`; tipografía legible y alto contraste.
- Navegación con teclado (flechas y espacio) y scroll; que se pueda leer sin JavaScript si es posible.
- Imágenes con ruta relativa, `width`/`height` para evitar saltos y `alt` descriptivo.
- Imprime bien: en el CSS incluye `@media print` con `@page { size: 1280px 720px; margin: 0; }` y `break-after: page` en cada diapositiva.

## PDF

- Genera el PDF con `Ctrl+P` del navegador o con Playwright en modo print respetando el tamaño de diapositiva; no mezcles orientaciones.
- Comprueba página a página: sin texto cortado, sin tablas partidas, sin imágenes estiradas ni bordes blancos irregulares.
- Que las fuentes están incrustadas (Propiedades del PDF) y que el texto es seleccionable.
- Nombra el archivo `<tema>-<contexto-v>-<fecha>.pdf` (por ejemplo `presentacion-oficina-virtual-v1-2026-12-20.pdf`), en minúsculas y con guiones.
- Reabre el PDF exportado y cuenta las páginas antes de darlo por bueno.

## Revisión de fuentes

- Máximo dos familias tipográficas; una para títulos y otra para cuerpo; sin fuentes decorativas ni script.
- Tamaños: título 30–36 pt, cuerpo 20–24 pt, nota 12–14 pt; contraste alto y peso suficiente para proyección.
- Comprueba que la fuente elegida incluye los glifos catalanes y españoles que uses: `à è é í ï ò ó ú ü ç · l·l` y símbolos `€ % →`.
- Si usas una fuente de terceros, verifica su licencia y que el PDF la incrusta; si falla, cambia a una del sistema (Arial, Helvetica, Georgia o system-ui).
- Revisa que los estilos de título, listas y tablas sean homogéneos: no mezcles alineaciones ni colores sin motivo.

## Revisión de imágenes

- Resolución: capturas a pantalla completa de al menos 1920 px de ancho; no amplíes una imagen pequeña.
- Revisa cada captura: sin datos personales (nombres de clientes reales, correos, tokens, URLs internas), sin imágenes rotas, sin barras de navegador innecesarias.
- Mismo idioma, tema y estado de la aplicación que el resto de la demo; si usas maquetas, etiquétalas.
- Mismo tratamiento visual (esquinas, bordes, sombras) en todas las imágenes y piezas; no mezcles estilos.
- Optimiza el peso (PNG/WebP para capturas, JPEG para fotos); las imágenes del HTML deben cargar en local sin red.

## Ortografía y estilo

- Pasa corrector al idioma de la presentación: catalán si el texto es catalán, español si es español; no mezcles idiomas en la misma frase.
- Revisa títulos, pies, notas y texto dentro de diagramas; los errores más comunes están fuera de las diapositivas.
- Siglas desarrolladas en su primera aparición; nombres propios y del proyecto con la grafía oficial (AI Agency Office, Phaser 3.90, Vue 3.5, PostgreSQL 17).
- Fechas en formato ISO o "20 de diciembre de 2026" de forma consistente; porcentajes y cifras con el mismo separador decimal (coma en español/catalán).
- Coherencia de la UI: los textos de interfaz citados van en catalán exactamente como aparecen en la aplicación.

## Checklist antes de entregar

1. HTML abierto desde disco (sin red) y PDF abierto: se ven todas las diapositivas.
2. Sin desbordes, scroll horizontal ni texto cortado; cada página = una diapositiva.
3. Enlaces relativos correctos; ninguno apunta a `C:\` ni a `localhost`.
4. Fuentes incrustadas y glifos correctos; imágenes cargan y tienen `alt`.
5. Sin datos sensibles en capturas; sin texto ni marcas de agua no deseadas.
6. Ortografía revisada y un mismo idioma en todo el texto.
7. Nombre, versión y fecha del archivo correctos; guardado en la carpeta acordada.
8. Anexo con fuentes o notas si se prometió en la presentación.

## Errores típicos

- Usar una fuente de Google Fonts por enlace CDN y que el HTML offline muestre otra distinta.
- Exportar el PDF con la barra de herramientas o los márgenes de impresión por defecto: recortes y páginas extra.
- Capturas con el nombre real de un cliente o un token en la URL.
- Imágenes con ruta absoluta local que no cargan en otro equipo.
- Olvidar revisar las notas del orador y la ortografía de los diagramas.
- Entregar un borrador sin marca de versión como si fuera final.

## Criterios de calidad

- [ ] El HTML y el PDF se abren sin red y muestran una diapositiva por página.
- [ ] Fuentes incrustadas, glifos catalanes/españoles comprobados y dos familias como máximo.
- [ ] Imágenes nítidas, actuales, sin datos sensibles y con texto alternativo.
- [ ] Ortografía y coherencia de idioma revisadas en todo el texto visible y notas.
- [ ] El archivo final lleva nombre, versión y fecha y se ha comprobado tras exportar.
