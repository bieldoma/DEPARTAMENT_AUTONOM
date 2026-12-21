# 002 — Sprites por dirección (6 agentes × 4 posiciones)

- Plan: ajuste directo oficina (sprites por dirección)
- Tarea: ajuste directo (sustituye la hoja 4×4 de T001)
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1

## Qué se hizo
Generé 24 imágenes pixel-art con ComfyUI local (plantilla `image_z_image_turbo`, Z-Image-Turbo, 1024×1024, 8 steps, cfg 1.0, seed 1002; reintentos seed 1003): una figura de cuerpo entero por agente y dirección (`down`, `left`, `right`, `up`), centrada, fondo magenta plano, sin rejilla ni texto, misma descripción de personaje por agente y ancla de estilo Nord común. Salidas reales en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\`:
analisis-down_00001_.png, analisis-left_00002_.png, analisis-right_00001_.png, analisis-up_00001_.png,
creativo-down_00001_.png, creativo-left_00001_.png, creativo-right_00001_.png, creativo-up_00002_.png,
desarrollo-down_00001_.png, desarrollo-left_00001_.png, desarrollo-right_00001_.png, desarrollo-up_00001_.png,
calidad-down_00001_.png, calidad-left_00002_.png, calidad-right_00001_.png, calidad-up_00001_.png,
entregas-down_00001_.png, entregas-left_00001_.png, entregas-right_00001_.png, entregas-up_00001_.png,
diseno-3d-down_00001_.png, diseno-3d-left_00002_.png, diseno-3d-right_00001_.png, diseno-3d-up_00001_.png.

## Por qué
El usuario detectó «gif raro» con 4 frames casi idénticos; se sustituye la hoja 4×4 por una imagen fija por dirección. Mismo método y modelo que T001 (único local válido para pixel-art sin nodos de pago). Reintentos (máx. 1 por imagen, seed 1003) solo con frase de dirección reforzada («strict side view… full side profile facing left» / «strict back view… face not visible») en: analisis-left, creativo-left, creativo-up, calidad-left, diseno-3d-left; 4 de 5 mejoraron. Descarté pedir perfil con más reintentos (límite 1) y descargar modelos.

## Archivos
- leído: docs/planes/003-oficina-base/specs/001_sprites-jefes.md, plan.md, docs/informacion_proyecto/workflow.md, skills comfyui-pixel-art
- creado: 24 PNG (más 5 variantes descartadas) en C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\

## Resultado
Criterio de aceptación: 24 imágenes por agente/dirección generadas y rutas devueltas (sufijo `_00001_`/`_00002_` de ComfyUI; renombrado a `<agente>-<posicion>.png` pendiente para el implementador). Fondo magenta plano sin alfa; `creativo-left` queda en 3/4 frontal (perfil izquierdo débil), `*_up` suelen mostrar una porción mínima de mejilla.

## Problemas y pendientes
- Renombrar/copiar a `<agente>-<posicion>.png` (5 archivos válidos son `_00002_`).
- Chroma-key del magenta y recorte de la sombra ovalada bajo los pies.
- Si se exige perfil izquierdo estricto en creativo, regenerar con otro seed (límite de intentos de este encargo ya usado).
- Log no escrito en disco por el rol (sin herramienta de escritura); el orquestador debe guardar este contenido.
