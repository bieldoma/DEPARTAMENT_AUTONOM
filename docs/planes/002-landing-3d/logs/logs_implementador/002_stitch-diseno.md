# 002 — Google Stitch MCP y agente de diseño

- Plan: 002-landing-3d
- Tarea: T002
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se añadió el MCP local `stitch` a la configuración global de OpenCode con el comando `cmd /c npx -y @_davideast/stitch-mcp proxy`, `enabled: true`, timeout de 60 s y `STITCH_API_KEY` referenciada como `{env:STITCH_API_KEY}` (sin clave en claro). Se creó `.opencode/agents/agente-diseno.md` como subagente con modelo `opencode-go/deepseek-v4.1-flash#high`, permisos `stitch*` permitidos y sin shell ni delegación. Se implementó el módulo `src/server/modules/design/` con service, controller y routes, y se cableó en `app.js` para exponer `POST /api/projects/:id/design`. El servicio valida el proyecto (404 si no existe), el tipo (`brand` o `design`), un nombre de archivo seguro y el contenido, y escribe el documento en `storage/projects/<id>/brand/` o `storage/projects/<id>/design/`, devolviendo `{ data: { projectId, type, fileName, path } }` con estado 201. Se añadió `storage/` a `.gitignore` y se dejó un brandbook de prueba en `storage/projects/1/brand/DESIGN.md`.

## Por qué

La spec fija tres archivos para el módulo, así que la validación y la escritura en disco viven en el service como funciones declaradas: no hay repositorio SQL porque los documentos se guardan como archivos del proyecto, no en PostgreSQL. El endpoint necesita montarse en `app.js`; sin ese cableado la ruta de la spec no existiría. `storage/` ya estaba previsto «fuera de git» en las convenciones, pero no estaba ignorado, y añadirlo permite dejar el brandbook de prueba sin commitearlo. La forma del cuerpo (`type`, `fileName`, `content`) no estaba concretada en la spec: se eligió la mínima que distingue brandbook de diseño y acepta el contenido generado por el agente, con nombre de archivo restringido para evitar escapar del directorio del proyecto.

## Archivos

- modificado: `C:\Users\bield\.config\opencode\opencode.jsonc` (fuera del repo, no se commitea)
- creado: `.opencode/agents/agente-diseno.md`
- creado: `src/server/modules/design/design.service.js`
- creado: `src/server/modules/design/design.controller.js`
- creado: `src/server/modules/design/design.routes.js`
- modificado: `src/server/app.js`
- modificado: `.gitignore`
- creado (ignorado por git): `storage/projects/1/brand/DESIGN.md`
- leídos: spec T002, `workflow.md`, `convenciones.md`, referencias de `codigo-biel`, `arquitectura-express-modular` y `git-flow-plan`, `docs/informacion_proyecto/modulos/design.md` y `projects.md`, módulo `projects`, `app.js`, `shared/` y `agente-comfy.md`

## Resultado

Criterio de aceptación: cumplido salvo la autenticación, que depende del propietario. Comprobado: `node --check` en los cuatro archivos JS tocados; el JSONC global sigue parseando y contiene `stitch` con `enabled: true`, timeout y `{env:STITCH_API_KEY}`; smoke HTTP del endpoint con un servicio de proyectos doble devolvió `201` y la ruta `storage/projects/99/design/SMOKE.md` (archivo de prueba eliminado); un nombre `../escape.md` se rechaza con `400 VALIDATION_ERROR`. No se escribieron tests (son de T008). No se cometió ningún secreto: la única referencia a la clave es el placeholder de entorno.

## Problemas y pendientes

- El propietario debe autenticar Stitch con `npx @_davideast/stitch-mcp init` (gcloud/OAuth) o definir `STITCH_API_KEY`; sin eso el MCP no responderá en la sesión. No se ejecutó el wizard ni se intentó iniciar sesión.
- No se verificó el arranque real del proceso `stitch-mcp` (evita descargas y requeriría credenciales).
- Queda para el tester (T008) cubrir validaciones y persistencia del endpoint, y para cierre actualizar el estado del módulo `design`.
- No se incluyeron en el commit los cambios ajenos sin commitear presentes en el árbol.
