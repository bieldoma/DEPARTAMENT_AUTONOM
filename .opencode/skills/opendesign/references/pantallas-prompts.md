# Pantallas y prompts en OpenDesign

Guía para transformar el brief en pantallas concretas con el MCP OpenDesign, iterar sin dispersarse y elegir la versión definitiva.

## 1. Comprobar el MCP

- Verifica si las herramientas `open-design*` están disponibles en tu sesión.
- Si no lo están (porque `od` no está instalado o el daemon de OpenDesign no responde en `127.0.0.1:7456`), no simules pantallas: escribe el brief y los prompts en la documentación, indica el bloqueo y continúa con lo que no dependa de OpenDesign.
- Cuando estén disponibles, trabaja siempre dentro de un proyecto del MCP y guarda el identificador para recuperar pantallas después.

## 2. Brief de pantalla (antes del prompt)

Rellena esta ficha por cada pantalla:

- Objetivo único: qué debe conseguir el visitante (reservar, contactar, entender el servicio).
- Secciones en orden: hero, prueba social, servicios, proceso, contacto...
- Contenido real: titular, subtítulos, nombres de servicio, CTA y datos de contacto (no lorem ipsum).
- Tokens de la dirección de arte: 5-8 hex con rol, familias tipográficas, radios, densidad de espaciado.
- Referencias y anti-referencias: qué sí y qué evitar explícitamente.
- Restricciones técnicas: landing Vue 3.5 + CSS variables, canvas Three.js en el hero, sin Phaser, rendimiento móvil.
- Idioma visible del copy.

## 3. Anatomía del prompt

Incluye siempre estos bloques, en este orden:

1. **Contexto**: negocio, público y concepto de marca en una frase.
2. **Pantalla y objetivo**: nombre de la página y acción principal.
3. **Layout**: secciones de arriba abajo, qué ocupa el primer viewport, comportamiento en móvil (una columna, CTA al final del hero).
4. **Componentes**: cabecera, botones, tarjetas, formulario, pie; estados si importan.
5. **Estilo y atmósfera**: territorio visual, materiales, luz, densidad; referencia a la dirección de arte.
6. **Tokens**: hex con rol, fuentes con jerarquía, radios y ritmo de espaciado.
7. **Contenido e idioma**: copy real y el idioma visible.
8. **Evitar**: plantillas genéricas, stock, degradados morados, sombras duras, exceso de tarjetas...

## 4. Ejemplo de prompt

```text
Contexto: taller de cerámica artesanal; público urbano de 30-50 años; concepto "precisión, taller, luz".
Pantalla: landing de una sola página. Objetivo: conseguir reservas de taller de iniciación.
Layout desktop: cabecera mínima (logotipo + enlaces + botón Reservar); hero a dos columnas con
titular "Fang, foc i forma." a la izquierda y un hueco para canvas 3D de una pieza de cerámica
a la derecha; sección de servicios en 3 tarjetas; proceso en 4 pasos numerados; testimonios breves;
formulario de reserva; pie con dirección y horario.
Móvil: una columna, canvas 3D debajo del titular y antes del CTA, botón Reservar a ancho completo.
Componentes: botón primario y secundario, tarjeta de servicio con borde de 1 px, campos con label visible.
Estilo: editorial cálido, materiales cerámicos, mucho aire, sin sombras fuertes.
Tokens: fondo #F4EFE6, superficie #FFFFFF, texto #1B1A17, secundario #5E5A52, acción #C8451F,
acento #1F6F78, borde #D8D0C2; display serif con carácter, texto sans legible; radios 16 px,
espaciado en múltiplos de 8.
Contenido: usar los textos reales adjuntos. Idioma: catalán.
Evitar: degradados morados, fotos de stock, carruseles, tipografías redondeadas infantiles.
```

## 5. Iteración

- Máximo 2-3 rondas por pantalla; cada ronda pide un cambio concreto ("mantén el layout y cambia solo el estilo de las tarjetas a borde de 1 px sin sombra").
- Si dos rondas no acercan el resultado, reescribe el prompt desde otro ángulo en vez de seguir parcheando.
- Guarda cada versión con su prompt y una nota de una línea de qué cambió (`v1`, `v2`...).
- No regeneres toda la pantalla para arreglar un detalle; pide la edición sobre la versión elegida.

## 6. Selección

- Puntúa las candidatas de 1 a 5 en: coherencia con el concepto, jerarquía y claridad del CTA, legibilidad, diferenciación y viabilidad real en Vue/Three.js.
- Elige una sola ganadora por flujo y anota por qué; el resto pasa a descartes en `DESIGN.md`.
- Antes de cerrar, revisa que los colores tengan contraste AA y que el móvil mantenga el mensaje.

## 7. Errores típicos

- Prompts con "moderno, limpio, profesional" sin tokens ni concepto.
- Mezclar tres pantallas en un prompt y obtener una sopa de secciones.
- Aceptar el primer resultado o iterar sin registrar prompts y versiones.
- Pedir en OpenDesign el modelo 3D en vez de describir el hueco y la atmósfera del canvas.
- Olvidar el idioma visible o dejar lorem ipsum en la selección final.

## Checklist

- [ ] MCP comprobado; disponibilidad o bloqueo registrado.
- [ ] Ficha de brief completa por pantalla.
- [ ] Prompt con los 8 bloques y copy real.
- [ ] Desktop y móvil descritos.
- [ ] Versiones, prompts y motivo de selección guardados.
