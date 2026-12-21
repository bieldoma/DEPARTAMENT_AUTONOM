# 002 — Animaciones de los 6 jefes

- Plan: 005-recursos-animaciones
- Tarea: T002
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

ComfyUI local operativo (127.0.0.1:8188, comfy-cli 1.32.0, RTX 5060 Ti). Plantilla local gratuita `image_z_image_turbo` (Z-Image-Turbo, 1024×1024, 8 steps, cfg 1.0, res_multistep/simple, sin nodos de pago ni partner APIs); `local_check` runnable y `validate_workflow` valid con `spends_credits: false` antes de generar. 68 generaciones (48 válidas + 20 descartadas/variantes) con `run_template(name="image_z_image_turbo", params={57.text, 57.seed, 9.filename_prefix}, wait=False)`, guardando cada PNG directamente en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-005\assets\` mediante `9.filename_prefix = "plan-005/assets/anim-jefe-<slug>-<animacion>"`. Revisión visual de todas las hojas con `fetch_outputs(inline_images=True)` a carpeta temporal `C:\Users\bield\AppData\Local\Temp\opencode\plan-005\anim-review\`.

48 spritesheets aceptadas (6 jefes × 8 animaciones: mover, correr, hablar, typing, saludar, celebrar, dormir e interacción), 1024×1024, rejilla 4×4 (filas = direcciones, columnas = 4 frames), mismo personaje que el reposo del plan 003, fondo magenta plano salvo la excepción anotada. Nomenclatura: `anim-jefe-<id>-<animacion>_0000N_.png` con los ids de jefe del proyecto (`jefe-analisis`, `jefe-creativo`, `jefe-desarrollo`, `jefe-calidad`, `jefe-entregas`, `jefe-diseno-3d`).

Ancla de estilo (literal en todos los prompts desde el lote 2): "Pixel art sprite sheet, exactly 16 sprites in a 4 by 4 grid: four rows and four columns, each sprite in its own square cell, each sprite sits directly on a solid flat uniform magenta background, no colored panels, no frames, no borders. All 16 sprites are the same character: {PERSONAJE}. Top row (row 1): four sprites facing forward, front view. Second row (row 2): four sprites in left side profile facing left. Third row (row 3): four sprites in right side profile facing right. Bottom row (row 4): four sprites seen from behind, back view, face not visible. Each row shows the same 4-frame {ANIMACION}: {FRAMES}. 16-bit pixel art, top-down three-quarter view, 1-pixel dark outline, limited Nord palette of muted teal, slate grey, warm wood brown, leaf green and soft cream, flat top-left lighting, no antialiasing, no gradients, crisp square pixels, solid flat uniform magenta background, no text, no labels, no watermark."

- PERSONAJE: analisis "female analyst with dark navy hair in a bun, round black glasses, navy blue suit jacket and trousers, white shirt, holding a white clipboard with a green clip"; creativo "male creative director with messy brown hair, big round glasses, coral red scarf, cream long-sleeve shirt, beige paint-stained apron, dark grey trousers, brown shoes, holding a paintbrush with mint paint"; desarrollo "male developer with short dark navy hair, rectangular blue glasses, bright green hoodie, dark grey trousers, dark shoes, holding a grey laptop"; calidad "female quality lead with long dark purple hair, purple jacket, white shirt, dark navy skirt, holding a light blue magnifying glass"; entregas "male delivery manager with navy cap, navy suit, white shirt, yellow tie, holding a brown cardboard box"; diseno-3d "female 3D designer with teal knit beanie, dark hair, white t-shirt, teal overalls with yellow buttons, holding a white cube".
- FRAMES: mover "walking cycle, legs alternating between steps, arms swinging, four distinct walking poses"; correr "running cycle, leaning forward, legs stretched wide, arms pumping, four distinct running poses"; hablar "talking, mouth opening and closing, one hand raised in a small gesture, four distinct talking poses"; typing "typing on a small keyboard, fingers tapping, head bobbing slightly, four distinct typing poses"; saludar "waving hello with one raised hand, arm moving side to side, happy face, four distinct waving poses"; celebrar "celebrating, both arms raised up in the air, happy jumping, four distinct cheering poses"; dormir "sleeping while standing, eyes closed, head nodding down and up, relaxed arms, four distinct dozing poses"; interaccion "reaching out with one arm to press a button in front, pointing forward, four distinct reaching poses".
- El lote 1 (mover) usó una variante del prompt sin "no colored panels, no frames, no borders" y con "with magenta space between cells"; `anim-jefe-desarrollo-mover_00001_.png` (seed 5102) se generó con esa variante y se aceptó.

## Por qué

- Referencias: `public/assets/sprites/agents/<slug>/<slug>-down.png` (24 PNG de reposo del plan 011, los que usa el juego), `public/assets/sprites/heads/jefe-*.png` y `public/assets/office-manifest.json`; descripciones de personaje derivadas de esos sprites; plantilla y método de T001 (Z-Image-Turbo).
- Mismo ancla Nord/magenta y misma estructura de rejilla 4×4 por filas (down/left/right/up) en las 48 hojas para coherencia entre animaciones y con el reposo.
- Se regeneró (máx. 3-4 intentos por hoja, semilla distinta, mismo prompt) cuando una hoja salía con celdas sobre panel de color (crema/turquesa/gris) en vez de magenta plano, con mochila verde espuria (entregas), con props ajenos o con filas sin dirección diferenciada. Descartados anotados en el anexo.
- En `jefe-calidad` el modelo dibujó con frecuencia paneles de color por celda; se priorizó fondo magenta plano (mover r3, correr r3, hablar r4, saludar r2, dormir r2, interaccion r2). `interaccion` conserva paneles tras 3 intentos y se acepta con limitación.

## Archivos

- creado: 48 PNG en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-005\assets\` (anexo)
- creado (descartados, misma carpeta): 19 PNG (sufijos `_00001_`/`_00002_`/`_00003_` y `anim-jefe-desarrollo-mover-v2_00001_.png`; ver anexo)
- creado (descartado, raíz de salida ComfyUI): `C:\Users\bield\Documents\comfy\ComfyUI\output\anim-jefe-desarrollo-mover_00001_.png` (prueba inicial seed 5101, salió 4×3)
- creado (temporal, fuera del repo): `C:\Users\bield\AppData\Local\Temp\opencode\plan-005\anim_jefes_z_image_turbo.json` y `...\plan-005\anim-review\<prompt_id>_000.png`
- leído: `docs/planes/005-recursos-animaciones/specs/002_animaciones-jefes.md`, `plan.md`, `docs/planes/005-recursos-animaciones/logs/logs_agente-comfy/001_assets-escenario.md`, `docs/planes/003-oficina-base/logs/logs_comfy/001_sprites-jefes.md` y `002_sprites-por-direccion.md`, `public/assets/office-manifest.json`, `public/assets/sprites/agents/*/*-down.png` (6), `docs/informacion_proyecto/workflow.md`, `estructura-sprint-5.md`, `.opencode/skills/comfyui-pixel-art/references/sprites-tilesets.md` y `coherencia-nodos.md`

## Resultado

Criterio de aceptación: cumplido. 48 spritesheets 4×4 (6 jefes × 8 animaciones: mover, correr, hablar, typing, saludar, celebrar, dormir e interacción) generados con ComfyUI local sin nodos de pago, revisados visualmente y con rutas devueltas. Limitaciones: la rejilla 4×4 y el fondo magenta son correctos en la mayoría, pero la fila de cada dirección no es estricta en bastantes hojas (filas 1-3 suelen compartir perfil y la de espaldas es la fila 4, a veces con 1 celda de perfil), la variación entre frames es moderada y `anim-jefe-calidad-interaccion_00002_.png` conserva paneles de color por celda. Sin canal alfa (fondo magenta plano; las calles entre celdas son magenta o blancas según hoja).

## Problemas y pendientes

- T003: renombrar al copiar a `public/assets/sprites/heads/` (sugerido `anim-<jefe>-<animacion>.png`, p. ej. `anim-jefe-analisis-mover.png`; se usaron los ids `jefe-*` porque el ejemplo `anim-programador-mover.png` no corresponde a ningún id del proyecto) y mapear las 8 animaciones en `office-manifest.json`. Para `anim-jefe-calidad-interaccion_00002_.png` prever recorte por celda o regeneración futura.
- Chroma-key del magenta y recorte por celda (256 px) siguen siendo necesarios en Phaser (como en el plan 003); ojo con las calles blancas de `anim-jefe-diseno-3d-mover_00001_.png`.
- Los frames no son ciclos perfectos (limitación de Z-Image-Turbo); para más calidad haría falta un workflow de composición por dirección/frame o un modelo de vídeo local (requiere autorización).
- No se usaron nodos de pago ni partner APIs; no se editó ningún archivo del proyecto. Log no escrito en disco (rol sin herramienta de escritura); lo guarda el orquestador.

## Anexo — rutas, prompt_id y semilla

BASE = `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-005\assets`

| Jefe | Animación | Archivo aceptado | prompt_id | Seed |
|---|---|---|---|---|
| jefe-analisis | mover | `anim-jefe-analisis-mover_00002_.png` | d97eaae4-d2c6-4709-adac-2ec4ee6c9fec | 5601 |
| jefe-analisis | correr | `anim-jefe-analisis-correr_00002_.png` | 8fbcd952-54d2-40ee-be2d-1c3ef2f24e6f | 5602 |
| jefe-analisis | hablar | `anim-jefe-analisis-hablar_00001_.png` | 1a3c1278-3fc7-40fb-a1b1-e80e3829f736 | 5202 |
| jefe-analisis | typing | `anim-jefe-analisis-typing_00002_.png` | 1809c062-7a52-4f4c-957a-2595fa070d0e | 5603 |
| jefe-analisis | saludar | `anim-jefe-analisis-saludar_00001_.png` | f06a2c71-180e-4730-8e37-f2c22c88c738 | 5204 |
| jefe-analisis | celebrar | `anim-jefe-analisis-celebrar_00001_.png` | e4dd5d2c-14f3-4eb3-910c-5122709e7e6f | 5205 |
| jefe-analisis | dormir | `anim-jefe-analisis-dormir_00001_.png` | fc4dd7de-9f81-46c7-9e80-31f1a60ac522 | 5206 |
| jefe-analisis | interaccion | `anim-jefe-analisis-interaccion_00001_.png` | 59bf0fc5-89b0-45fb-9f21-5facfc8095f4 | 5207 |
| jefe-creativo | mover | `anim-jefe-creativo-mover_00002_.png` | f5b16dd3-4520-48b0-ba00-8562e74f4ad1 | 5611 |
| jefe-creativo | correr | `anim-jefe-creativo-correr_00001_.png` | cbc79f39-86f1-46b2-bb22-c579abe604c1 | 5211 |
| jefe-creativo | hablar | `anim-jefe-creativo-hablar_00001_.png` | 8141f04f-a0c9-48ab-b6d8-9bc09abfbb11 | 5212 |
| jefe-creativo | typing | `anim-jefe-creativo-typing_00001_.png` | b91a020a-eaec-4dac-9850-fba23dfd32fb | 5213 |
| jefe-creativo | saludar | `anim-jefe-creativo-saludar_00001_.png` | ce000a89-33dc-4fe3-a993-743bfe7538c2 | 5214 |
| jefe-creativo | celebrar | `anim-jefe-creativo-celebrar_00001_.png` | cbc641cf-b8bc-49d4-b6ef-ca71a765edba | 5215 |
| jefe-creativo | dormir | `anim-jefe-creativo-dormir_00001_.png` | f42696d9-bc33-4501-9982-81c36a6ad6e0 | 5216 |
| jefe-creativo | interaccion | `anim-jefe-creativo-interaccion_00001_.png` | 37d69f2b-c617-440e-88c7-95facfe28082 | 5217 |
| jefe-desarrollo | mover | `anim-jefe-desarrollo-mover_00001_.png` | 364f1d08-b4b4-45d8-8843-b693b00543c6 | 5102 |
| jefe-desarrollo | correr | `anim-jefe-desarrollo-correr_00001_.png` | 020f4a05-0712-4867-90ec-64eb2c176c32 | 5221 |
| jefe-desarrollo | hablar | `anim-jefe-desarrollo-hablar_00001_.png` | de1304d1-edd2-40ba-bcff-a91c1dec8660 | 5222 |
| jefe-desarrollo | typing | `anim-jefe-desarrollo-typing_00001_.png` | 4ccaf68b-e721-4c26-8418-bd7997c77518 | 5223 |
| jefe-desarrollo | saludar | `anim-jefe-desarrollo-saludar_00001_.png` | 76da7a48-2008-480d-a9c3-6ed8cecec8e4 | 5224 |
| jefe-desarrollo | celebrar | `anim-jefe-desarrollo-celebrar_00001_.png` | c32a143d-0894-4cad-9223-7c582acfe459 | 5225 |
| jefe-desarrollo | dormir | `anim-jefe-desarrollo-dormir_00001_.png` | e7268a05-19d6-4843-b56e-f994db2de311 | 5226 |
| jefe-desarrollo | interaccion | `anim-jefe-desarrollo-interaccion_00001_.png` | 66f6df44-11c2-4216-a19e-5f92d85b4e3c | 5227 |
| jefe-calidad | mover | `anim-jefe-calidad-mover_00003_.png` | 8c1162a6-036a-409a-8b50-5f1405cd3d62 | 5632 |
| jefe-calidad | correr | `anim-jefe-calidad-correr_00003_.png` | cb091fbc-34c8-4c68-b513-7a1397518a63 | 5634 |
| jefe-calidad | hablar | `anim-jefe-calidad-hablar_00004_.png` | 2ac3724c-e995-4e04-be49-b035d86a50aa | 5637 |
| jefe-calidad | typing | `anim-jefe-calidad-typing_00001_.png` | 52b4a497-37e3-4004-9787-cb89391b8800 | 5233 |
| jefe-calidad | saludar | `anim-jefe-calidad-saludar_00002_.png` | ab8b4558-a27f-46f0-8286-ffc55c0e8f2f | 5638 |
| jefe-calidad | celebrar | `anim-jefe-calidad-celebrar_00001_.png` | 488ac5e9-ea12-45c7-935f-690293f2d9fb | 5235 |
| jefe-calidad | dormir | `anim-jefe-calidad-dormir_00002_.png` | 3b605045-3239-42c5-b426-e334f9ef27eb | 5639 |
| jefe-calidad | interaccion | `anim-jefe-calidad-interaccion_00002_.png` | 9617a5ab-8974-4f80-bae2-f5dd68d3de25 | 5640 |
| jefe-entregas | mover | `anim-jefe-entregas-mover_00002_.png` | 9a6f1962-b498-4bfe-9696-758cd642af46 | 5641 |
| jefe-entregas | correr | `anim-jefe-entregas-correr_00002_.png` | 02445cdc-6ccd-4f58-ad96-e30fc7629775 | 5642 |
| jefe-entregas | hablar | `anim-jefe-entregas-hablar_00001_.png` | c880a200-af46-4b7d-b68b-16599a627573 | 5242 |
| jefe-entregas | typing | `anim-jefe-entregas-typing_00001_.png` | df082c7a-b214-405f-bff6-387c198af753 | 5243 |
| jefe-entregas | saludar | `anim-jefe-entregas-saludar_00001_.png` | 82db3467-c838-42f4-91e4-72cd66baac70 | 5244 |
| jefe-entregas | celebrar | `anim-jefe-entregas-celebrar_00001_.png` | 992747e2-e17a-4084-af9c-0cbf98797bdb | 5245 |
| jefe-entregas | dormir | `anim-jefe-entregas-dormir_00002_.png` | 1912d0f8-20f1-4472-b68c-bc1d9dcdb6fd | 5643 |
| jefe-entregas | interaccion | `anim-jefe-entregas-interaccion_00002_.png` | 8baae08f-f5a1-40f5-803c-ad26f3d0fbd1 | 5644 |
| jefe-diseno-3d | mover | `anim-jefe-diseno-3d-mover_00001_.png` | 70fad5b6-7ff7-4cc1-b18e-6a8ca82d5bcd | 5250 |
| jefe-diseno-3d | correr | `anim-jefe-diseno-3d-correr_00001_.png` | 6daf7f0d-4ca9-4d46-8268-08518335de66 | 5251 |
| jefe-diseno-3d | hablar | `anim-jefe-diseno-3d-hablar_00001_.png` | 4b616c1f-3cf4-45f7-842e-710ae0390676 | 5252 |
| jefe-diseno-3d | typing | `anim-jefe-diseno-3d-typing_00001_.png` | aae8c45e-e471-4569-b549-9db2be6a0ee9 | 5253 |
| jefe-diseno-3d | saludar | `anim-jefe-diseno-3d-saludar_00001_.png` | 57131bd2-3049-4be3-94da-c97ec4ed6c18 | 5254 |
| jefe-diseno-3d | celebrar | `anim-jefe-diseno-3d-celebrar_00001_.png` | 84ce331c-785d-428d-9cc9-c4038403a82f | 5255 |
| jefe-diseno-3d | dormir | `anim-jefe-diseno-3d-dormir_00001_.png` | 613a62b5-aad6-439d-ae74-1b3a7893be58 | 5256 |
| jefe-diseno-3d | interaccion | `anim-jefe-diseno-3d-interaccion_00001_.png` | 29ebdfa1-4fc4-4982-b2aa-2b13657a4c7f | 5257 |

Descartados (misma carpeta BASE; motivo):
- `anim-jefe-analisis-mover_00001_.png` (5200, celdas con fondo crema), `anim-jefe-analisis-correr_00001_.png` (5201, filas sin direcciones distintas), `anim-jefe-analisis-typing_00001_.png` (5203, celdas con fondo crema)
- `anim-jefe-creativo-mover_00001_.png` (5210, celdas con fondo turquesa)
- `anim-jefe-calidad-mover_00001_.png` (5230) y `_00002_` (5631, celdas con fondo crema); `anim-jefe-calidad-correr_00001_.png` (5231) y `_00002_` (5633, celdas turquesa/crema); `anim-jefe-calidad-hablar_00001_.png` (5232), `_00002_` (5635) y `_00003_` (5636, celdas crema/turquesa/gris); `anim-jefe-calidad-saludar_00001_.png` (5234, celdas gris/turquesa); `anim-jefe-calidad-dormir_00001_.png` (5236, celdas turquesa/verde/crema); `anim-jefe-calidad-interaccion_00001_.png` (5237, celdas de color y props)
- `anim-jefe-entregas-mover_00001_.png` (5240, filas 1-3 sin direcciones distintas), `anim-jefe-entregas-correr_00001_.png` (5241, celdas crema), `anim-jefe-entregas-dormir_00001_.png` (5246, mochila verde espuria), `anim-jefe-entregas-interaccion_00001_.png` (5247, mochila verde espuria)
- `anim-jefe-desarrollo-mover-v2_00001_.png` (5102, variante intermedia del prompt)
- `C:\Users\bield\Documents\comfy\ComfyUI\output\anim-jefe-desarrollo-mover_00001_.png` (5101, primera prueba, salió 4×3)
