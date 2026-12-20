# Prompt base y vistas

## 1. Ficha del sujeto

Antes de escribir el prompt, concreta en una línea cada rasgo y úsalo literal en todas las vistas:

| Campo | Ejemplo |
| --- | --- |
| Nombre | `reception-desk` / `ceo-avatar` |
| Tipo | objeto de oficina / personaje estilizado |
| Silueta y proporciones | "1.8 units tall, slim, long coat to mid-thigh" |
| Materiales y colores | "matte white plastic body, dark walnut wood top, brass trim #b08d57" |
| Detalles distintivos | "round monitor on left side, 3 drawers on right" |
| Escala de referencia | "height of a 1.75 m adult" o "width 140 cm" |

## 2. Prompt base reutilizable

```text
[SUBJECT_BLOCK]
SUBJECT_BLOCK = "full body [objeto/personaje], [silueta y proporciones], [materiales y colores],
[detalles distintivos], single subject, isolated, centered, complete, nothing cropped"

STYLE_BLOCK = "clean stylized 3d-ready concept reference, realistic materials, orthographic-looking
telephoto lens (85mm), camera at subject mid-height, level horizon, subject fills about 80 percent
of frame height with even margin, neutral soft studio lighting, no colored light, no harsh shadows,
flat uniform neutral grey background (#808080), no floor, no cast shadow, no reflection, no text"
```

- Mantén `SUBJECT_BLOCK` y `STYLE_BLOCK` idénticos carácter a carácter; concatena delante la frase de cámara de la vista.
- Escribe siempre en inglés y evita adjetivos subjetivos ("beautiful", "epic").

## 3. Frases de cámara por vista

| Vista | Frase a añadir (una sola por generación) | Archivo |
| --- | --- | --- |
| Frontal | `front view, camera looking straight at the front of the subject` | `<objeto>-front.png` |
| Lateral derecha | `right side profile view, exact 90 degrees, camera looking at the right side` | `<objeto>-side.png` |
| Trasera | `back view, exact 180 degrees, camera looking straight at the back` | `<objeto>-back.png` |
| Tres cuartos | `three-quarter front view from the right, camera rotated 45 degrees` | `<objeto>-three-quarter.png` |
| Cenital | `top view, orthographic bird's-eye view from directly above, exact 90 degrees` | `<objeto>-top.png` |

- Fija un lado (derecha o izquierda) y documenta cuál es el `side`; no mezcles.
- No uses tres cuartos si la spec solo pide vistas ortográficas; consulta la lista exacta de la tarea.

## 4. Prompt negativo

```text
perspective distortion, wide-angle lens, fisheye, camera tilted, subject cropped, cut off, partial view,
multiple views in one image, split screen, collage, grid, turnaround sheet, text, letters, numbers,
watermark, logo, signature, ui elements, labels, dramatic lighting, rim light, colored lighting,
hard shadow, cast shadow on floor, reflection on floor, busy background, gradient background,
blurry, low resolution, jpeg artifacts, extra limbs, duplicate subject, floating objects
```

Quita `extra limbs` si el sujeto es un objeto inanimado.

## 5. Parámetros fijos y semilla

- Fija modelo, resolución (cuadrada 1024×1024 o la que admita la plantilla local), pasos, cfg, sampler y semilla. Anótalos.
- Usa la misma semilla en todas las vistas; no la cambies para "probar suerte" entre vistas. Si una vista concreta falla, repítela primero con la misma semilla y solo ajusta la frase de cámara; si sigue fallando, cambia la semilla y regenera **todas** las vistas con la nueva.
- En ComfyUI, el slot de semilla se fija con `set_workflow_slot` sobre la plantilla o pasando el parámetro a `run_template`; copia el nombre exacto del slot desde `list_workflow_slots` o `get_template_schema`.

## 6. Flujo con comfy-mcp

1. `server_info` y comprobación de que ComfyUI local responde.
2. `search_templates` (por ejemplo `image`, `txt2img`, `product`) y elige una plantilla local sin nodos `API`. `generate_image` sirve para una prueba rápida gratuita si no hay plantilla mejor.
3. Fija semilla y prompt base en la plantilla; ejecuta la vista frontal y espera con `job(action="wait", prompt_id=...)`.
4. `fetch_outputs(prompt_id, out_dir=...)` y revisa la frontal. Si no sirve, corrige el prompt base antes de generar el resto.
5. Con la frontal aprobada, genera las demás vistas cambiando solo la frase de cámara y con la misma semilla.
6. Si el modelo local tiene nodos gratuitos de referencia (por ejemplo image-to-image o adaptadores de identidad), puedes usarlos para acercar la identidad a la frontal, manteniendo los mismos parámetros; documéntalo.
7. Si una plantilla local no basta, informa al orquestador; no uses `partner_generate` ni nodos de pago sin confirmación explícita.

## 7. Errores típicos

- Reutilizar el prompt de una vista y olvidar quitar la frase de cámara anterior.
- Cambiar resolución entre vistas: cambia el encuadre percibido aunque el sujeto sea el mismo.
- Mezclar tres cuartos con perspectiva de gran angular y perder la ortogonalidad.
- Usar la misma semilla con prompts muy distintos y esperar coherencia milagrosa; si la identidad baila, usa referencia de la frontal con nodos locales gratuitos.
- Aceptar una imagen con el sujeto cortado o con dos objetos.

## Criterios de calidad

- [ ] Existe una ficha del sujeto con proporciones, materiales y detalles.
- [ ] `SUBJECT_BLOCK`, `STYLE_BLOCK` y negativo son idénticos en todas las vistas.
- [ ] Semilla, modelo, resolución, pasos y cfg son los mismos en todo el juego.
- [ ] Cada vista varía solo en su frase de cámara y en el archivo de salida.
- [ ] La frontal se aprueba antes de generar el resto.
