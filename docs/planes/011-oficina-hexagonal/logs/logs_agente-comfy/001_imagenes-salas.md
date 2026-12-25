# 001 — Imágenes isométricas de las 8 salas

- Plan: 011-oficina-hexagonal
- Tarea: T001
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

1. Lectura de `specs/001_imagenes-salas.md`, de `src/game/config.js` (paleta) y de las referencias `comfyui-pixel-art/references/sprites-tilesets.md` y `coherencia-nodos.md`.
2. `server_info`: ComfyUI local arriba en http://127.0.0.1:8188, RTX 5060 Ti con ~13,2 GB de VRAM libre.
3. `search_templates` (pixel art, isometric, text to image, exclude_api): no existe plantilla local de pixel-art isométrico; se elige la plantilla local gratuita `image_z_image_turbo` (Z-Image-Turbo, txt2img, sin nodos partner/API).
4. `check_template` -> runnable; `fetch_template`, `validate_workflow` -> valid:true, spends_credits:false.
5. Ancla de estilo literal para los 8 prompts: pixel-art 16-bit isométrico 2:1, sala hexagonal en corte, ~80 % del lienzo, píxel nítido sin antialiasing, contorno oscuro de 1 px, paleta cálida (#8a6b4a, #4a3524, #24423f, #33406b, #3f3557, #4a5568, #11151f, #a3be8c, #ebcb8b), sin personajes, sin texto legible, fondo magenta plano #FF00FF.
6. Generación con `set_workflow_slot` + `run_workflow(wait=false)` + `job(wait)` + `fetch_outputs`, seed 110011, steps 8, cfg 1, 1024x1024 en las 8 salas.
7. Segunda iteración solo en `sala-reuniones` (v2): prompt reformulado para exigir 8 sillas grises alrededor de la mesa (misma seed y parámetros). v2 elegida por más sillas visibles y sala más limpia.
8. Inspección visual de las 8 imágenes con la herramienta de lectura de imagen.

Rutas (carpeta `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\`):

- `sala-reuniones-v2_00001_.png` (prompt_id `e514381b-b619-4e8d-b068-09bd4a19bf5a`)
- `departamento-analisis_00001_.png` (prompt_id `a0e05088-9211-4b44-a33d-adb8aeb5540e`)
- `departamento-creativo_00001_.png` (prompt_id `460d7525-ddf7-41d1-903f-5e1c8901f1db`)
- `departamento-desarrollo_00001_.png` (prompt_id `78df5e9f-d3d6-46fa-afb3-117a5b2f3e02`)
- `departamento-calidad_00001_.png` (prompt_id `1a1ef457-9a67-4be2-9ab2-3869729511c4`)
- `departamento-entregas_00001_.png` (prompt_id `a27c8e25-f0fa-4a96-b72b-71168ab89941`)
- `departamento-diseno-3d_00001_.png` (prompt_id `92113886-9ec1-41c0-827d-9110a2a03d13`)
- `ceo-office_00001_.png` (prompt_id `c8ede8b6-7611-4e77-9add-3854cca043b2`)
- Descartada: `sala-reuniones_00001_.png` (intento 1, prompt_id `c60ed96b-937e-44dd-9de1-64f27e4a1baf`); workflow reutilizable en `workflow_z_image_turbo.json`.

Contenido: sala hexagonal con brasero/parrilla circular y sillas alrededor; análisis con 6 mesas, monitores, estantería, pizarra; creativo con mesas de dibujo, tableros y plantas; desarrollo con escritorios de doble monitor y rack; calidad con pantallas de checklists y mesa de pruebas; entregas con estanterías de cajas y mesas de embalaje; diseño 3D con monitores de modelos e impresora 3D; CEO con mesa grande, sillón, estantería y ventanal.

## Por qué

- La tarea pide 8 PNG isométricos pixel-art 1024x1024 con fondo magenta/alfa con ComfyUI local y sin nodos de pago; Z-Image-Turbo es la única plantilla local censada que sigue instrucciones de estilo y composición con los pesos ya instalados.
- Ancla de estilo idéntica y seed fija mantienen coherencia de paleta y encuadre; el segundo intento de sala-reuniones solo cambió la frase de las sillas.

## Archivos

- creado: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\` (9 PNG + `workflow_z_image_turbo.json`)
- creado: `<repo>/outputs/` (9 PNG espejo de `fetch_outputs`, pendientes de limpiar)
- leído: `docs/planes/011-oficina-hexagonal/specs/001_imagenes-salas.md`, `src/game/config.js`, referencias `comfyui-pixel-art`

## Resultado

Criterio de aceptación: cumplido — 8 PNG 1024x1024 isométricos pixel-art sin escena de fondo (fondo magenta plano), una por sala con el contenido pedido, plantilla local gratuita y rutas devueltas. Salvedad: el magenta es rosado (~#d0508c, recortable por umbral) y en sala-reuniones se ven 6 sillas (2 ocultas tras la mesa).

## Problemas y pendientes

- Fondo magenta no exacto #FF00FF; conviene recortar por umbral de color al integrar en Phaser.
- `fetch_outputs` escribió copias espejo en `<repo>/outputs/` (no borrables por agente-comfy); limpiar en T003.
- Nota del orquestador: agente-comfy no tiene herramienta de escritura; este log lo guardó el orquestador con el contenido devuelto por el agente.
