# 003 — Sprites del CEO en silla de ruedas (intento 2)

- Plan: 011-oficina-hexagonal
- Tarea: T002
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-22
- Intento: 2 de 2

## Qué se hizo

1. Relectura de `specs/002_sprites-ceo.md` y de la nota del intento 1. Se mantienen los 4 fijos ya válidos (`ceo-down_00001_.png`, `ceo-left_00001_.png`, `ceo-right_00001_.png`, `ceo-up-v3_00001_.png`) sin regenerar y se trabaja solo la hoja `ceo-mover`.
2. `server_info`: ComfyUI local arriba en http://127.0.0.1:8188. Se descarta de nuevo `image_qwen_image_edit_2511`/`_int8` (falta el peso safetensors; solo hay GGUF y no se puede reescribir el loader de la plantilla sin herramienta de escritura). Única plantilla local gratuita ejecutable: `image_z_image_turbo` (Z-Image-Turbo, 1024×1024, steps 8, cfg 1, res_multistep/simple, seed fija).
3. Nueve generaciones de la hoja con formulaciones explícitas de rejilla 4×4 (misma ancla de estilo del intento 1: pixel-art 16-bit, CEO con bigote y traje azul marino en silla de ruedas, contorno oscuro de 1 px, paleta acotada, fondo magenta #FF00FF, sin sombra):
   - A) "4x4 sprite sheet, 16 equal cells separated by thin magenta grid lines..." seed 110012 -> 4×4 con celdas magenta y huecos blancos; fila 1 mezcla frente+perfil, resto perfiles izq., una celda de espalda; sin bigote claro en perfiles.
   - B) "4 rows x 4 columns, 16 small sprites... magenta visible between every sprite..." seed 110012 -> 4×4 pero la fila 2 sale solo de cabezas sueltas y el fondo es un degradado radial.
   - C) "sprite sheet, 4x4, 16 frames, rows down/left/right/up" seed 330033 -> 4×4 sobre magenta con franjas blancas, todos en perfil derecho, sin bigote.
   - D) "16-frame animation... 4 rows 4 columns, grid lines in magenta" seed 440044 -> 3×4 con líneas magenta y celdas blancas.
   - E) "Every cell in row N shows..." con instrucción dirección por fila, seed 550055 -> **4×4 real**, magenta continuo con líneas finas magenta, sin sombra, mismo personaje con bigote y silla; fila 1: 2 frente + 2 perfil izq.; fila 2: 4 perfil izq.; fila 3: 3 perfil izq. + 1 espalda; fila 4: 2 perfil izq. + 2 espaldas. No hay perfil derecho.
   - F) "4 rows and 4 columns... front / left side / right side / rear view... no shadow" seed 560056 -> 4×4 sobre magenta plano sin líneas, pero la primera celda sale de pie sin silla y las direcciones están mezcladas.
   - G) "4 horizontal strips stacked vertically..." seed 570057 -> 4×4 pero solo la fila 1 tiene celdas magenta; el resto fondo blanco.
   - H) variante de E con "left profile / right profile, nose pointing..." seed 580058 -> 4×4 con celdas magenta y huecos blancos; todos los perfiles a la izquierda, 2 espaldas.
   - I) misma variante de H con seed 590059 -> 4×4, todos en perfil izquierdo salvo una espalda.
4. Entre las 9, se elige **E** (`ceo-mover-i2-e_00001_.png`) por ser la única 4×4 con fondo magenta continuo sin huecos blancos, sin sombra de suelo, personaje coherente con el de los fijos y variedad frente/perfil/espalda. Se descartan A-D, F-I.
5. Incidencia de infraestructura: hacia el final un trabajo ajeno de textura (Trellis, ~439 s) bloqueó la cola y el proceso MCP se reinició; los dos últimos trabajos (H, I) estaban en cola y se completaron tras el reinicio sin relanzarlos.

Rutas (carpeta `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\ceo\`):

- Fijos (intento 1, sin cambios): `ceo-down_00001_.png`, `ceo-left_00001_.png`, `ceo-right_00001_.png`, `ceo-up-v3_00001_.png`
- Hoja elegida: `ceo-mover-i2-e_00001_.png` (prompt_id `4148c7d0-20e7-4171-a571-5e140e4fca22`, 1024×1024, seed 550055)
- Descartadas: `ceo-mover-i2-a/b/c/d/f/g/h/i_00001_.png` y copias `<prompt_id>_000.png`

## Por qué

- La nota del intento 1 pedía una rejilla 4×4 estricta con orden down/left/right/up y sin sombra; se probaron formulaciones más explícitas (dirección repetida por fila, "every cell in row N", tiras horizontales, distintas seeds) manteniendo solo la plantilla local gratuita ejecutable.
- Z-Image-Turbo sí genera la rejilla 4×4 y el fondo magenta continuo, pero no asigna de forma fiable cuatro direcciones distintas por fila: sesga los perfiles hacia la izquierda y nunca produjo una fila completa de perfil derecho.
- Se elige la mejor esfuerzo (E) en lugar de una hoja 3×4 o con fondo blanco/degradado.

## Archivos

- creado: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\ceo\` (9 PNG de intento 2 + copias de `fetch_outputs`)
- leído: `docs/planes/011-oficina-hexagonal/specs/002_sprites-ceo.md`
- no modificado: ningún archivo del repositorio; no se escribió en `<repo>/outputs/`

## Resultado

Criterio de aceptación: no cumplido — motivo: hay 5 PNG (4 fijos válidos + hoja 1024×1024 en rejilla real 4×4 con el mismo personaje y fondo magenta continuo sin sombra en la hoja), pero la hoja no respeta el orden de filas `down`, `left`, `right`, `up`: falta la fila de perfil derecho (todos los perfiles miran a la izquierda) y las filas mezclan direcciones (fila 1: 2 frente + 2 perfil izq.; fila 2: 4 perfil izq.; fila 3: 3 perfil izq. + 1 espalda; fila 4: 2 perfil izq. + 2 espaldas). Además el magenta sigue siendo rosado (~#e060b0, no #FF00FF exacto) y los 4 fijos conservan la sombra elíptica suave del intento 1.

## Problemas y pendientes

- Z-Image-Turbo local no es capaz de generar una hoja 4×4 con cuatro filas de direcciones distintas y orden down/left/right/up; se entrega la mejor aproximación (`ceo-mover-i2-e`). Alternativas: (a) usar Qwen-Image-Edit 2511 con imagen de referencia si se instala `qwen_image_edit_2511_fp8mixed.safetensors` en `diffusion_models` (o se habilita un workflow GGUF), (b) componer/montar la hoja a partir de frames generados por separado o recortando los fijos (requiere script, fuera de agente-comfy), (c) adaptar T005/T006 a las direcciones realmente presentes.
- Fondo magenta no exacto #FF00FF (rosado); recortar por umbral al integrar en Phaser.
- Sombra suave en los 4 fijos (la hoja elegida no tiene sombra); recortar por umbral si se exige sin sombra.
- El proceso MCP se reinició durante la espera de H/I por un trabajo ajeno en la cola; ambos terminaron correctamente, sin relanzar.
