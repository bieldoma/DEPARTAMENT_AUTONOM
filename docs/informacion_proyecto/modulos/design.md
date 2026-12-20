# Módulo design

## Responsabilidad

Departamento Creativo: dirección creativa, identidad y brandbook, y diseño visual de la página web.

## Especificación

- El brandbook (identidad, paleta, tipografía, estilo) y el diseño de páginas web los generan los agentes IA del departamento de Diseño usando el MCP OpenDesign.
- El MCP OpenDesign es una herramienta de esos agentes en OpenCode, no del backend de la app: el backend no lo llama directamente. Está configurado en `opencode.jsonc` desde el plan 007 y requiere OpenDesign en marcha con el daemon en `127.0.0.1:7456`.
- Guarda propuestas, versiones y el sistema de diseño resultante (p. ej. `DESIGN.md`) como documentos del proyecto.
- El propietario ve lo que va produciendo el departamento y su estado mientras se detalla una web.
- Un cambio pedido por el propietario por prompt al CEO se registra como revisión y este departamento lo implementa.
- Colabora con Desarrollo y con Diseño 3D.

## Flujo

1. Análisis aporta requisitos.
2. El departamento propone dirección creativa y brandbook.
3. Genera el diseño de la web.
4. El propietario revisa; si pide cambios, se registran y se aplican.

## Permisos

- Escritura: backend.
- Lectura: interfaz de gestión.
- Agentes del departamento de Diseño: acceso al MCP OpenDesign mediante `agente-diseno.md` (permisos `open-design*`).

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.

2026-12-20 — plan 002-landing-3d (sprint 2): MCP local `stitch` (`@_davideast/stitch-mcp proxy`, clave solo por `{env:STITCH_API_KEY}`) en la configuración global de OpenCode y agente declarado `.opencode/agents/agente-diseno.md` (subagent, `opencode-go/deepseek-v4.1-flash#high`, permisos `stitch*`, sin shell ni delegación). Módulo `src/server/modules/design/` (`design.service.js`, `design.controller.js`, `design.routes.js`) cableado en `app.js`: `POST /api/projects/:id/design` con tipo `brand` o `design` guarda el brandbook en `storage/projects/<id>/brand/` y los diseños en `storage/projects/<id>/design/` (valida nombre de archivo, `../` devuelve 400 `VALIDATION_ERROR`, responde 201). `storage/` ignorado por git. Pendiente del propietario: autenticar Stitch (`npx @_davideast/stitch-mcp init` o `STITCH_API_KEY`).

2026-12-20 — plan 007-opendesign (T001): el MCP de diseño pasa de Google Stitch a OpenDesign. El bloque `stitch` de `opencode.jsonc` se sustituye por `open-design` (`od mcp install opencode`), `agente-diseno.md` usa permisos `open-design*` y la skill `google-stitch` se migra a `opendesign`. El párrafo anterior conserva el estado histórico del plan 002.
