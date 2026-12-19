# Arquitectura

Capas y módulos del proyecto. El detalle de cada módulo está en `modulos/`.

## Capas

| Capa | Tecnología | Hace | No hace |
| --- | --- | --- | --- |
| Interfaz de gestión | Vue 3 + Pinia (`src/client/`) | Vistas, estado, chat con el CEO | Ejecutar agentes |
| Oficina virtual | Phaser 3 (`src/game/`) | Render de la oficina y sus personajes a partir de eventos | Ejecutar agentes ni controlar procesos |
| API y negocio | Node.js + Express (`src/server/`) | Intermediario entre interfaz, OpenCode y PostgreSQL | Render |
| Tiempo real | WebSocket | Sincronizar estado y eventos con la interfaz y la oficina | Guardar estado |
| Persistencia | PostgreSQL | Datos de proyectos, agentes, reuniones, mensajes, autorizaciones | Lógica |
| Ejecución de agentes | OpenCode + MCP | Lanzar y coordinar agentes (CEO → jefes → subagentes) | Interfaz |

Regla: la interfaz y la oficina solo hablan con el backend; solo el backend habla con OpenCode y con la base de datos.

## Estructura de carpetas (prevista)

```
src/server/   Express: API REST, WebSocket y acceso a datos
src/server/migrations/   Migraciones SQL
src/client/   Vue 3 + Pinia: interfaz de gestión (sin la oficina)
src/game/     Phaser 3: oficina virtual (solo agente-phaser)
tests/        Vitest (backend) y Playwright (interfaz)
docs/         Documentación y planes
```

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
