# 003 — Blender MCP, agente 3D y modelo glTF

- Plan: 002-landing-3d
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó `.opencode/agents/agente-3d.md` como subagente con modelo `opencode-go/deepseek-v4.1-flash#high`, permiso `blender*` en `allow` y denegación de `shell`, `subagent`, `edit` y `playwright*`, siguiendo el patrón de `agente-comfy.md`. Se implementó `src/server/modules/design-3d/` con service, controller y routes, y se cableó en `src/server/app.js` tras el módulo `design` para exponer `POST /api/projects/:id/design-3d`. El servicio valida el proyecto, el tipo (`model` o `scene`), un nombre de archivo seguro y el contenido, crea `storage/projects/<id>/3d/` y escribe el recurso, devolviendo `{ data: { projectId, type, fileName, path } }` con estado 201. Se sondeó el MCP `blender` con herramientas de solo lectura; todas fallaron por conexión, así que no se generó ningún `.glb` y no se inventó un resultado sustituto.

## Por qué

La spec fija tres archivos para el módulo, sin repositorio SQL: los recursos 3D se guardan como archivos del proyecto, igual que hace `design`, así que la validación y la escritura viven en el service con funciones declaradas. La forma del cuerpo no estaba concretada en la spec: se reutilizó la mínima ya usada por `design` (`type`, `fileName`, `content`), con `model.glb`/`scene.glb` por defecto y el nombre restringido para evitar escapar del directorio. La ruta `design-3d` es el complemento natural de `/projects/:id/design`. El contenido se escribe como texto porque los `.glb` binarios los exporta Blender directamente por MCP; esa limitación queda marcada con un comentario `shortcut:` en el service. El agente no recibe `edit` ni `shell`: exporta por MCP y devuelve rutas al orquestador, como `agente-comfy`.

## Archivos

- creado: `.opencode/agents/agente-3d.md`
- creado: `src/server/modules/design-3d/design-3d.service.js`
- creado: `src/server/modules/design-3d/design-3d.controller.js`
- creado: `src/server/modules/design-3d/design-3d.routes.js`
- modificado: `src/server/app.js`
- creado: `docs/planes/002-landing-3d/logs/logs_implementador/003_blender-3d.md`
- leídos: spec T003, `AGENTS.md`, `workflow.md`, `convenciones.md`, `docs/planes/002-landing-3d/plan.md`, referencias de `codigo-biel`, `arquitectura-express-modular` y `git-flow-plan`, referencias de `blender`, módulos `design-3d` y `agents`, `app.js`, módulo `design`, `shared/`, `agente-comfy.md`, `agente-phaser.md`, `jefe-diseno-3d.md` y log de T002

## Resultado

Criterio de aceptación: parcialmente cumplido. Comprobado: `node --check` en los cuatro archivos JS tocados (sin errores); revisión de `codigo-biel` sin coincidencias de arrow, spread, `forEach`, `find`, `require` ni ternario; smoke puntual sin archivos de test: el servicio devolvió `{ projectId: 1, type: 'scene', fileName: 'smoke-scene.txt', path: 'storage/projects/1/3d/smoke-scene.txt' }`, rechazó `../escape.txt` con `400 VALIDATION_ERROR`, el controlador respondió `201` con `{ data: ... }` y el router registró `post /projects/:id/design-3d` (archivos de humo eliminados después). `agente-3d.md` tiene `blender*` en allow, `mode: subagent`, el modelo pedido y `shell`/`subagent` denegados. Falta el `.glb` de prueba: no se generó porque el MCP no responde.

## Problemas y pendientes

- El propietario debe abrir Blender con el add-on MCP activo y el servidor iniciado en `localhost:9876`; al no haber ni listener en ese puerto, no se pudo exportar el modelo. Pedirlo al orquestador.
- Herramientas MCP `blender` invocadas (todas con el mismo error `Cannot connect to Blender at localhost:9876`): `get_blendfile_summary_path_info`, `get_objects_summary` y `get_blendfile_summary_datablocks`. No se usó `execute_blender_code`: sin conexión no puede modelar ni exportar.
- Queda para el propietario, una vez arranque Blender, generar el `.glb` de prueba en `storage/projects/1/3d/` (por ejemplo `model.glb`) y verificarlo contra las referencias antes de exportar; para T004, cargar ese `.glb` en la plantilla Three.js.
- No se escribieron tests (son de T008); no se cambiaron permisos de otros agentes ni la configuración global de OpenCode; no se cometió ningún secreto.
- No se incluyeron en el commit los cambios ajenos sin commitear presentes en el árbol (`plan.md` y logs de otros roles).
