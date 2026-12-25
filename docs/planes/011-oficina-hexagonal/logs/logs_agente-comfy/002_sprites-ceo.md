# 002 — Sprites del CEO en silla de ruedas

- Plan: 011-oficina-hexagonal
- Tarea: T002
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

1. Lectura de `specs/002_sprites-ceo.md`, de la referencia `public/assets/sprites/agents/analisis/analisis-down.png` y de `comfyui-pixel-art/references/sprites-tilesets.md` y `coherencia-nodos.md`.
2. `server_info`: ComfyUI local en http://127.0.0.1:8188, RTX 5060 Ti 16 GB (4,3 GB libres; `free_memory`).
3. `search_templates`: sin plantilla local de pixel-art; se usa `image_z_image_turbo` (Z-Image-Turbo, txt2img, sin nodos API), `check_local` runnable y `validate_workflow` valid:true, spends_credits:false. `image_qwen_image_edit_2511(_int8)` no es ejecutable: falta `qwen_image_edit_2511_fp8mixed.safetensors` / `qwen_image_edit_2511_int8_convrot.safetensors` (solo hay GGUF Q4_K_M y no se puede reescribir el loader).
4. Ancla de estilo literal en los 5 prompts: pixel-art 16-bit, CEO hombre maduro, pelo oscuro corto, bigote castaño oscuro grueso, traje azul marino, camisa blanca, zapatos negros, silla de ruedas de dos ruedas grandes con llanta gris, contorno oscuro de 1 px, paleta limitada, fondo magenta plano #FF00FF, sin texto.
5. Generación con `set_workflow_slot` + `run_workflow(wait=false)` + `job(wait)` + `fetch_outputs(out_dir=...)`: seed 110012, steps 8, cfg 1, res_multistep/simple, 1024×1024.
6. Iteraciones: down v1 (elegida) → v2 → v3; left y right primera válida; up v1 → v2 → v3 (elegida); mover v1 (3×4 márgenes blancos) → v2 (3×4 celdas magenta, elegida) → v3 (fondo blanco) → v4 (4×4 con celdas magenta parciales y direcciones mal) → v5 (seed 220022, 3×4 con márgenes blancos).
7. Inspección visual de todas las imágenes.

Rutas finales (`C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\ceo\`):

- `ceo-down_00001_.png` (prompt_id `62c9075e-7839-449b-b843-4781de6cd199`)
- `ceo-left_00001_.png` (prompt_id `b0dc6abf-54b7-4d7a-85cc-670ec4fa7807`)
- `ceo-right_00001_.png` (prompt_id `9dd48678-0abb-4ebb-9068-132f2647c952`)
- `ceo-up-v3_00001_.png` (prompt_id `0e2f2c0b-04cb-44f7-b69c-866be09b13ed`)
- `ceo-mover-v2_00001_.png` (prompt_id `74fc9a1d-3347-4620-879b-112d211fc4d2`) — hoja 1024×1024 de 3 filas × 4 columnas (12 celdas): fila 1 down ×4, filas 2-3 perfiles y espaldas; celdas magenta con márgenes blancos.
- Descartadas y copias `<prompt_id>_000.png` de `fetch_outputs` en la misma carpeta.

## Por qué

- La tarea exige pixel-art coherente con `analisis-down.png` en ComfyUI local sin nodos de pago; Z-Image-Turbo es la única plantilla local censada que sigue estilo y composición con los pesos instalados.
- Misma seed y ancla de estilo para mantener personaje, paleta y escala; las variantes cambian solo la frase de dirección o de fondo.
- Qwen-Image-Edit 2511 habría dado más coherencia entre vistas, pero falta el peso ejecutable de la plantilla.

## Archivos

- creado: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\ceo\` (PNG finales, intentos descartados y copias de `fetch_outputs`)
- leído: `docs/planes/011-oficina-hexagonal/specs/002_sprites-ceo.md`, `public/assets/sprites/agents/analisis/analisis-down.png`, referencias `comfyui-pixel-art`, `logs_agente-comfy/001_imagenes-salas.md`

## Resultado

Criterio de aceptación: no cumplido — los 5 PNG existen con el mismo tipo de personaje (traje oscuro, bigote, silla de ruedas) y los 4 fijos tienen la dirección correcta, pero (1) `ceo-mover` no es 4×4 sino 3×4, sin la fila `right` completa ni orden estricto down/left/right/up; (2) el fondo es rosado (~#d0508c), no #FF00FF exacto; (3) las vistas fijas conservan una sombra elíptica suave bajo la silla.

## Problemas y pendientes

- Hoja `ceo-mover.png`: el modelo no generó una rejilla 4×4 correcta en 5 intentos (mejor disponible: 3×4 `ceo-mover-v2`). Opciones: insistir con otro prompt/workflow en el intento 2, o elaborar la hoja por recorte/empalme (fuera de agente-comfy).
- Fondo magenta no exacto y sombra de suelo suave: recortables por umbral al integrar.
- No se usó `analisis-down.png` como imagen de entrada por falta de modelo local de edición/ControlNet ejecutable.
- Nota del orquestador: agente-comfy no tiene herramienta de escritura; este log lo guardó el orquestador con el contenido devuelto por el agente.
