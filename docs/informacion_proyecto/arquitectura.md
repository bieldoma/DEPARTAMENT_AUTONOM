# Arquitectura

Capas, reglas y módulos. El árbol completo de archivos está en [estructura.md](estructura.md) y lo que crea cada sprint en [estructura-sprints.md](estructura-sprints.md).

## Capas

| Capa | Tecnología | Hace | No hace |
| --- | --- | --- | --- |
| Interfaz de gestión | Vue 3 + Pinia + vue-router (`src/client/`) | Vistas, estado, chat con el CEO | Ejecutar agentes |
| Oficina virtual | Phaser 3 (`src/game/`) | Render de la oficina y sus personajes a partir de eventos | Ejecutar agentes ni controlar procesos |
| API y negocio | Node.js + Express (`src/server/`) | Intermediario entre interfaz, OpenCode y PostgreSQL | Render |
| Tiempo real | WebSocket (`src/server/realtime/`) | Sincronizar estado y eventos con la interfaz y la oficina | Guardar estado |
| Persistencia | PostgreSQL (`src/server/db/`) | Datos de proyectos, agentes, reuniones, mensajes, autorizaciones | Lógica |
| Ejecución de agentes | OpenCode + MCP (`src/server/modules/orchestration/`) | Lanzar y coordinar agentes (CEO → jefes → subagentes) | Interfaz |

Regla: la interfaz y la oficina solo hablan con el backend; solo el backend habla con OpenCode y con la base de datos.

## Carpetas

- `src/shared/` — estados, eventos y constantes compartidos.
- `src/server/` — backend; cada módulo en `src/server/modules/<modulo>/` con capas `model → repository → service → controller → routes` y `utils/` (ver convención en `estructura.md`).
- `src/client/` — interfaz de gestión: `views/`, `components/`, `stores/`, `services/`, `composables/`, `utils/`, `router/`.
- `src/game/` — oficina virtual (Phaser 3): `scenes/`, `entities/`, `systems/`, `utils/`. Solo `agente-phaser`.
- `tests/` — `backend/` (Vitest) y `e2e/` (Playwright).
- `public/assets/` — assets de la oficina; `templates/landing/` — plantilla de landing; `storage/projects/<id>/` — artefactos generados (fuera de git).

## Módulos

| Módulo | Responsabilidad |
| --- | --- |
| [core](modulos/core.md) | Servidor Express, configuración, PostgreSQL, migraciones y errores |
| [realtime](modulos/realtime.md) | WebSocket y eventos en tiempo real |
| [orchestration](modulos/orchestration.md) | Puente con OpenCode; delegación y trazabilidad |
| [agents](modulos/agents.md) | Registro de departamentos, jefes y subagentes; estados e historial |
| [projects](modulos/projects.md) | Encargos y proyectos; tareas, subtareas, dependencias y progreso |
| [meetings](modulos/meetings.md) | Reuniones, conversaciones, decisiones y conclusiones |
| [messages](modulos/messages.md) | Chat CEO, mensajes entre agentes, notificaciones e historial |
| [approvals](modulos/approvals.md) | Acciones sensibles pendientes de autorización |
| [clients](modulos/clients.md) | Clientes, servicios y entregas |
| [design](modulos/design.md) | Departamento Creativo: brandbook y diseño web con Google Stitch |
| [design-3d](modulos/design-3d.md) | Departamento de Diseño 3D: Blender y Three.js |
| [media](modulos/media.md) | Recursos visuales con ComfyUI (sprites, tilesets, escenarios) |
| [deliverables](modulos/deliverables.md) | Documentación, archivos y entregables |
| [frontend](modulos/frontend.md) | Interfaz de gestión Vue 3 + Pinia |
| [office](modulos/office.md) | Oficina virtual Phaser 3 |
