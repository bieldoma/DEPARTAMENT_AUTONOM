# Sprites y tilesets pixel-art

## Preparar la petición

Antes de tocar ComfyUI, concreta qué asset pide la spec y anota:

- Tipo: sprite de personaje (jefe, subagente), tile de suelo/pared, conjunto de muebles o tileset completo.
- Tamaño lógico: 16, 32 o 48 px; para personajes, frame de 32×48 o 48×48.
- Vistas: 4 direcciones (`down`, `left`, `right`, `up`) y 4 frames si es hoja de animación.
- Paleta: colores de la oficina (fondo, escritorio, 6 departamentos) que ya estén definidos.
- Fondo: transparente real si el nodo de salida lo permite; si no, neutro uniforme.

## Prompt de sprite

Usa inglés, frases cortas y sin contradicciones. Plantilla:

```text
16-bit pixel art game sprite, full body, [personaje: ceo / jefe de desarrollo / recepcionista],
[descripción: traje azul marino, coleta, gafas], top-down three-quarter view,
facing [down / left / right / up], centered on one cell, generous empty margin around the sprite,
clean 1-pixel dark outline, limited palette of [N] colors ([lista de hex o nombres]),
crisp square pixels, no antialiasing, flat even lighting from top left,
isolated on solid flat #FF00FF background, no shadow crossing cell edges, no text
```

- Un solo personaje por imagen; si necesitas varios, pídelos por separado o una hoja con rejilla explícita.
- No pidas "32x32" al modelo como única indicación: un modelo de difusión no genera rejillas exactas. Genera a 512×512 o 1024×1024 con aspecto pixel-art, elige el mejor sprite y recórtalo/escala con vecino más cercano al tamaño lógico.
- Para fondo transparente: `#FF00FF` (magenta) o `#00FF00` solo si el personaje no usa ese color; indica "flat solid, uniform" para que luego se pueda eliminar con umbral de color. Si el workflow local tiene nodo de eliminación de fondo, úsalo.
- Evita pedir sombra larga, degradados, luces de color, texto o marco.

## Prompt de tileset

```text
pixel art tileset sheet, [tema: modern startup office], seamless tileable tiles,
top-down three-quarter view, strict square grid of [4x4 / 8x8] equal tiles,
[elementos: wood floor, carpet, wall, window, desk, computer, chair, plant, whiteboard],
limited palette of [N] colors ([lista]), crisp square pixels, no antialiasing,
consistent top-left lighting, flat colors, no labels, no text, no watermark,
solid [#00FF00] background outside tiles
```

- Agrupa elementos en lotes pequeños (4×4 u 8×8) para que el modelo mantenga el detalle; luego se recortan y ordenan en el tileset real (`office-tiles.png`).
- Pide el mismo tamaño de tile aparente y la misma paleta en todos los lotes.
- Para tiles de suelo, pide "seamless, repeating pattern" y comprueba continuidad al repetir.

## Prompt negativo

```text
antialiasing, blurry, soft edges, gradients, glossy 3d render, photorealistic, vector art,
text, letters, watermark, signature, logo, ui panel, frame border, multiple characters,
cropped, cut off, extra limbs, deformed, mixed perspective, noisy dithering, jpeg artifacts
```

Adapta la lista si el sujeto es un objeto (quita "extra limbs").

## Tamaño y resolución de trabajo

- Genera a la resolución nativa del modelo local (512×512, 768×768 o 1024×1024). No fuerces dimensiones que el modelo no domine.
- Al entregar, indica dimensiones reales del PNG y tamaño lógico propuesto; el orquestador decide si se recorta en `public/assets/`.
- Si reduces escala, usa interpolación "nearest neighbor" y divisor entero (1024 → 512 → 256 → 128).

## Revisión del resultado

1. Abre la imagen al 100 % y reducida: ¿píxeles cuadrados sin halo y un único sujeto centrado y completo, con margen para animar extremidades?
2. ¿La paleta respeta los colores acordados y el número de tonos es bajo?
3. ¿El fondo es uniforme y fácil de recortar (o transparente)?
4. ¿Aparecen texto, marcas de agua, marcos o sombras fuera de sitio?
5. Si falla, corrige una sola cosa del prompt o cambia la semilla; no repitas la misma petición.

## Nombres de salida y entrega

- Nombre previsto: `public/assets/sprites/<personaje>-<animacion>.png` o `public/assets/tilesets/office-tiles.png` (según lo fije la spec).
- Descarga con `fetch_outputs(prompt_id, out_dir=...)` a la carpeta que indique la tarea o a una temporal de trabajo; no sobrescribas archivos existentes ni edites o copies nada dentro del repositorio.
- Devuelve al orquestador: ruta generada, nombre propuesto, dimensiones, prompt, negativo, semilla, plantilla y si el fondo es transparente o requiere recorte.

## Errores típicos

- Prompt con varias vistas o personajes en una sola generación: salen mezclados y con escala irregular.
- Fondo con degradado o sombra: el recorte queda con halos.
- Escalar con interpolación bilineal: pixel-art convertido en manchas.
- Confundir resolución del archivo con tamaño lógico del tile.
- Entregar solo "el archivo está en tal carpeta" sin prompt ni semilla para reproducirlo.

## Criterios de calidad

- [ ] Un sujeto/tileset por imagen, completo y centrado.
- [ ] Píxeles nítidos, paleta acotada y fondo uniforme o transparente.
- [ ] Sin texto, logos, marcas de agua ni elementos ajenos.
- [ ] Dimensiones y tamaño lógico anotados.
- [ ] Semilla, prompt y plantilla devueltos junto a la ruta.
