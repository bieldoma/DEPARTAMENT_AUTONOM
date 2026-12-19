# T003 — Blender MCP, agente 3D y modelo glTF

- Plan: 002-landing-3d
- Tarea: T003
- Subagente: implementador

## Objetivo

Usar el MCP `blender` (ya configurado, puerto 9876) para el departamento de Diseño 3D.

## Archivos

- `.opencode/agents/agente-3d.md`
- `src/server/modules/design-3d/design-3d.service.js`, `design-3d.controller.js`, `design-3d.routes.js`

## Pasos

1. Crear `agente-3d.md` (mode: subagent, `opencode-go/deepseek-v4.1-flash#high`) con permisos `blender*` allow, sin shell y sin delegación.
2. `design-3d/service.js`: guardar modelos y escenas en `storage/projects/<id>/3d/`.
3. Generar con el MCP un modelo sencillo y exportarlo como `.glb`. Blender debe estar abierto con el add-on MCP activo; si no responde, se registra en el log y no se inventan resultados.
4. Documentar en el log las herramientas MCP usadas.

## Criterio de aceptación

- `agente-3d.md` existe con permiso `blender*`.
- Hay un `.glb` de prueba en `storage/projects/<id>/3d/`.

## Límites

- Si Blender no está abierto, pedirlo al propietario. No escribir tests.
