# T001 — Spritesheets de reposo de los 6 jefes

- Plan: 003-oficina-base
- Tarea: T001
- Subagente: agente-comfy

## Objetivo

Generar con ComfyUI local (`comfy-mcp`) la hoja de sprites de reposo de cada jefe.

## Archivos

- 6 spritesheets (uno por departamento) en la salida de ComfyUI; devuelve sus rutas.

## Pasos

1. `server_info` primero para confirmar que ComfyUI local está arriba.
2. Hoja de referencia: 4 direcciones × 4 frames por animación; en esta tarea solo el grupo de **reposo** (idle).
3. Paleta y perspectiva pixel-art coherentes entre los 6 jefes; fondo transparente.
4. Un jefe por departamento: Análisis, Creativo, Desarrollo, Calidad, Entregas, Diseño 3D.
5. Devuelve las rutas de los 6 archivos generated. No uses nodos de pago.

## Criterio de aceptación

- 6 spritesheets de reposo generados (4 direcciones × 4 frames) y sus rutas devueltas.

## Límites

- No editar archivos del proyecto.
