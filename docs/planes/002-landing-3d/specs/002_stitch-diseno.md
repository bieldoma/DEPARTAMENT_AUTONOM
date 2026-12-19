# T002 — Google Stitch MCP y agente de diseño

- Plan: 002-landing-3d
- Tarea: T002
- Subagente: implementador

## Objetivo

Configurar el MCP `davideast/stitch-mcp` (https://github.com/davideast/stitch-mcp.git) y crear el agente de diseño que lo usa.

## Archivos

- `C:\Users\bield\.config\opencode\opencode.jsonc` (añadir MCP `stitch`)
- `.opencode/agents/agente-diseno.md`
- `src/server/modules/design/design.service.js`, `design.controller.js`, `design.routes.js`

## Pasos

1. Añadir al `opencode.jsonc` global el MCP local `stitch`: comando `npx @_davideast/stitch-mcp proxy` (en Windows `cmd /c npx ...`), `enabled: true`, timeout. Si existe, la clave con `{env:STITCH_API_KEY}` (nunca en claro).
2. Autenticación: el propietario ejecuta `npx @_davideast/stitch-mcp init` (wizard de gcloud/OAuth) o define `STITCH_API_KEY`. Sin credenciales válidas, el agente no puede usar el MCP.
3. Crear `agente-diseno.md` (mode: subagent, `opencode-go/deepseek-v4.1-flash#high`) con permisos `stitch*` allow y, como el resto de subagentes, sin shell y sin delegación.
4. `design/service.js`: guardar brandbook y diseños como documentos del proyecto en `storage/projects/<id>/brand/` y `storage/projects/<id>/design/`.
5. `POST /api/projects/:id/design` registra las rutas devueltas por el agente.

## Criterio de aceptación

- El MCP `stitch` aparece en la configuración y responde.
- Un brandbook de prueba (p. ej. `DESIGN.md`) queda guardado en `storage/projects/<id>/brand/`.

## Límites

- Sin secretos en el repo. Si el propietario debe autenticarse, se deja anotado en el log. No escribir tests.
