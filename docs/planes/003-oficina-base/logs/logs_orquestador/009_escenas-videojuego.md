# Log orquestador — Escenas de videojuego top-down (IA) para la oficina

- Plan: 003-oficina-base (ajuste directo de assets de la oficina, rama `ajuste/oficina-sprites`; sin plan nuevo)
- Tarea: Generación de escenas nuevas top-down con IA (oficina completa + 8 salas) y copia al repositorio
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-21
- Intento: 1

## Qué se hizo

1. El usuario rechazó los mockups `public/assets/rooms-final/*.png` (composiciones de sprites recortados y estirados) y pidió imágenes tipo videojuego vistas desde arriba, con los personajes dentro, puertas, pasillos y proporciones coherentes, generadas a partir de sus referencias (no montajes).
2. Se delegó la generación en agente-comfy (sesión `ses_d685ba8a3ffe736qJwteYC0QiX`, completada). Resultado: 20 PNG nuevos en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\escenas\` (2 por lote, 10 lotes), Z-Image-Turbo local vía plantilla gratuita `image_z_image_turbo`, sin nodos de pago ni vídeo.
   - Oficina completa 1536×1024: lotes seeds 5101 y 5110; recomendada `oficina-completa_00003_.png`.
   - 8 salas 1280×768: CEO, sala de reuniones y 6 departamentos; recomendaciones: ceo `_00001_`, reuniones `_00001_`, análisis `_00002_`, creativo `_00001_`, desarrollo `_00001_`, calidad `_00001_`, entregas `_00002_`, diseño 3D `_00002_`.
3. Se guardó el log completo del agente en `docs/planes/003-oficina-base/logs/logs_comfy/006_escenas-videojuego.md` (modelos disponibles, imposibilidad de img2img/ControlNet, prompts exactos, tabla de lotes y prompt_id, revisión visual, descartes).
4. Se delegó en implementador (sesión `ses_d6abbfddfffedB5K0rCYme3mmD`) la copia de las 9 imágenes recomendadas a `public/assets/escenas/` con nombres limpios, commit por ruta explícita + push a `origin/ajuste/oficina-sprites` (incluyendo los logs pendientes).

## Por qué

- El usuario quiere una oficina que se vea como un videojuego top-down (estilo SoWork con agentes), no un collage. ComfyUI local no tiene modelos de imagen-referencia instalados (falta Qwen-Image-Edit base, Z-Image Fun Union ControlNet, IP-Adapter), así que la generación es txt2img guiada por prompts redactados a partir de las referencias leídas.

## Archivos

- Creado: `docs/planes/003-oficina-base/logs/logs_comfy/006_escenas-videojuego.md`.
- Creado: `docs/planes/003-oficina-base/logs/logs_orquestador/009_escenas-videojuego.md` (este log).
- Pendiente de copiar (implementador): 9 PNG a `public/assets/escenas/`.
- Fuente: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\escenas\` (20 PNG, fuera del repo).

## Resultado

- 20 escenas generadas y revisadas visualmente por agente-comfy; 9 recomendadas.
- Pendiente de recibir confirmación del implementador (hash, push, archivos copiados).

## Problemas y pendientes

- Las escenas de oficina completa no calcan 1:1 la planta de la referencia del usuario (8 salas + pasillo en L): `_00003_` tiene dos mesas ovaladas y `_00004_` paleta más cálida. Fidelidad exacta requeriría instalar `Z-Image-Turbo-Fun-Controlnet-Union.safetensors` (modelo de edición/ControlNet) y regenerar.
- Riesgo de variantes no revisadas en detalle fuera de las recomendaciones; alternativas disponibles en la carpeta de salida de ComfyUI.
- Sigue pendiente: integrar los assets/estilos en `OfficeScene` (agente-phaser), resolver los 51 borrados de `public/assets/rooms/` en el working tree, revisión final (revisor, sin shell) y merge a main de `ajuste/oficina-sprites` con implementador.
