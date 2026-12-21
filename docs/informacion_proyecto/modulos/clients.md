# Módulo clients

## Responsabilidad

Clientes, servicios y entregas.

## Especificación

- Cliente: datos, encargos, requisitos, proyectos y entregas.
- Servicios: webs corporativas, landing pages, frontend, backend, formularios, integraciones, automatizaciones sencillas, identidad y propuestas creativas, recursos y experiencias 3D.
- Extensible a nuevos servicios sin reconstruir.

## Flujo

1. El propietario registra o menciona al cliente en el encargo.
2. El CEO asocia el proyecto al cliente.
3. El cliente queda relacionado con sus proyectos y entregas.

## Permisos

- Escritura: backend.
- Lectura: interfaz de gestión.

## Estado actual

2026-12-21 — plan 004-reuniones-control (T005): módulo `src/server/modules/clients/` con tablas `clients`, `services` (catálogo editable con los 10 servicios sembrados en catalán) y columna `projects.client_id` en `002_meetings_clients_deliverables.sql`; endpoints `GET/POST/PATCH /api/clients`, `GET/POST/PATCH /api/services` y `clientId` en `PATCH /api/projects/:id`; `GET /api/clients` devuelve los proyectos de cada cliente. Vista `ClientsView.vue` (ruta `/clients`) con alta/edición de clientes, asignación de proyectos y edición del catálogo, en catalán. Probado por `tests/backend/clients.test.js`.
