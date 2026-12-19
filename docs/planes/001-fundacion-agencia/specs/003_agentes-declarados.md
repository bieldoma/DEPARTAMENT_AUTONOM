# T003 — Agentes declarados: CEO, 6 jefes, ejecutor y seed

- Plan: 001-fundacion-agencia
- Tarea: T003
- Subagente: implementador

## Objetivo

Declarar la organización en OpenCode y en la base de datos.

## Archivos

- `.opencode/agents/ceo.md`, `jefe-analisis.md`, `jefe-creativo.md`, `jefe-desarrollo.md`, `jefe-calidad.md`, `jefe-entregas.md`, `jefe-diseno-3d.md`, `ejecutor.md`
- `src/server/modules/agents/agent.model.js`, `agents.repository.js`, `agents.service.js`, `agents.controller.js`, `agents.routes.js`, `agents.seed.js`, `utils/agent.mapper.js`

## Pasos

1. Cada `.md` con frontmatter `description`, `mode: primary` (CEO y jefes) o `subagent` (ejecutor) y modelo `opencode-go/deepseek-v4.1-flash#high`.
2. Permisos en formato OpenCode (`permissions: [{action, resource, effect}]`): los jefes y el CEO no tocan archivos del proyecto; el ejecutor solo escribe dentro del proyecto del encargo (carpeta `storage/projects/<id>/`).
3. Cuerpo breve de cada rol según `docs/informacion_proyecto/proyecto.md` (sección Niveles y Departamentos). Sin inventar herramientas.
4. `seed.js`: inserta los 6 departamentos, el CEO y los 6 jefes con especialidad y responsabilidades; idempotente.
5. `service.js`: listar agentes, obtener por id, cambiar estado (dispara `agent.updated`).
6. `GET /api/agents`, `GET /api/agents/:id`, `GET /api/departments`.

## Criterio de aceptación

- Los 8 `.md` existen con frontmatter válido.
- `GET /api/agents` devuelve CEO + 6 jefes tras el seed; repetir el seed no duplica.

## Límites

- No configurar MCP nuevos. No escribir tests.
