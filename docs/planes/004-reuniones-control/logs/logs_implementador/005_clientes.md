# 005 — Clientes y servicios

- Plan: 004-reuniones-control
- Tarea: T005
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

- Ampliada la migración `002_meetings_clients_deliverables.sql` con `clients` (nombre único, contacto y notas), `services` (nombre único y descripción), el catálogo inicial de diez servicios y la columna `projects.client_id` con índice y `ON DELETE SET NULL`. Todo con `CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS` e `INSERT ... ON CONFLICT DO NOTHING` para que la migración siga siendo idempotente.
- Creado el módulo `clients` con las cinco capas: validación y mapeo en `client.model.js`, SQL parametrizado en `clients.repository.js`, lógica y eventos en `clients.service.js`, controlador y rutas. Cableado en `app.js` tras `meetings`.
- Añadido `clientId` a projects como campo de referencia opcional en `project.model.js` y `projects.repository.js`; se envía y se devuelve por `PATCH/GET /projects` sin cambiar las rutas existentes.
- Creada `ClientsView.vue` con alta y edición de clientes, listado de los proyectos de cada cliente, formulario para asignar un proyecto a un cliente y edición del catálogo de servicios. Integrada en `App.vue` y en el router con la ruta `/clients` y textos en catalán.
- Añadidas las funciones de API y las acciones de Pinia correspondientes, siguiendo el patrón de `meetings` y `approvals` (una sola API y un solo store).
- Incluidos en el primer commit los archivos pendientes del orquestador: `plan.md` (T004 `hecha`) y el log `logs_orquestador/006_verificacion-t004-y-encargo-t005.md`.

## Por qué

- La spec nombra `Clients.vue` pero el plan `ClientsView.vue`: se sigue el nombre del plan, como indicó el orquestador.
- La spec fija `GET/POST/PATCH /api/clients` pero no define cómo editar servicios ni cómo vincular proyectos. Se definieron los endpoints mínimos que faltaban y se reutilizó `PATCH /api/projects/:id` con `{ clientId }` en vez de crear una ruta nueva: el campo ya forma parte del contrato de projects y así no se duplica lógica.
- El listado de clientes trae sus proyectos con un único `LEFT JOIN` en el repositorio, evitando una consulta por cliente (N+1).
- Los nombres del catálogo se sembraron en catalán (`Llocs web corporatius`, `Landing pages`, `Frontend`, `Backend`, `Formularis`, `Integracions`, `Automatitzacions`, `Identitat creativa`, `Recursos`, `Experiències 3D`) porque son textos visibles en la interfaz.
- El cliente solo guarda nombre, contacto y notas: suficiente para dar de alta y editar sin ampliar el alcance de la spec.
- La carga de clientes y servicios se hace al montar la vista, igual que `MeetingsView`, en vez de añadirla a `loadAll`.
- Se priorizó el nombre único con restricción `UNIQUE` y se tradujo la violación (código `23505`) a un `HttpError` 409 con mensaje en catalán, en lugar de dejar escapar un error de PostgreSQL.

## Archivos

- creado: `src/server/modules/clients/client.model.js`
- creado: `src/server/modules/clients/clients.repository.js`
- creado: `src/server/modules/clients/clients.service.js`
- creado: `src/server/modules/clients/clients.controller.js`
- creado: `src/server/modules/clients/clients.routes.js`
- creado: `src/client/views/ClientsView.vue`
- modificado: `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- modificado: `src/server/app.js`
- modificado: `src/server/modules/projects/project.model.js`
- modificado: `src/server/modules/projects/projects.repository.js`
- modificado: `src/client/services/api.js`
- modificado: `src/client/stores/agency.store.js`
- modificado: `src/client/router/index.js`
- modificado: `src/client/App.vue`
- modificado | creado: archivos de documentación del plan y logs del orquestador indicados arriba

## Resultado

Criterio de aceptación: **cumplido**. Un cliente se crea y muestra sus proyectos (la API devuelve `projects` por cliente y la vista los lista tras asignarlos), y el catálogo de servicios se edita por API e interfaz.

Verificaciones ejecutadas:

- `node --check` en los ocho archivos backend tocados: todos OK; búsqueda de `=>`, `...`, `forEach(`, `.find(` y ternarios en código nuevo: sin coincidencias.
- `npm run build`: OK, 50 módulos transformados (antes 49).
- Smoke HTTP real en BD nueva `agency_t005_verify` (migraciones aplicadas desde cero), servidor en `:3100`: 22 comprobaciones OK. Incluye alta, edición y listado de clientes; catálogo inicial de 10 servicios; alta y edición de un servicio; creación de proyecto; asignación por `PATCH /projects/:id` con `clientId`; el cliente muestra el proyecto asignado; validación de nombre obligatorio (400 con `fields`), nombre duplicado (409) y referencia inválida (400).
- `npm run test:backend`: 12 archivos y 43 pruebas pasadas, sin regresiones en projects ni en los demás módulos.
- `GET /clients` de la SPA responde 200 con el fallback de `index.html`.

Endpoints añadidos (además de `GET/POST /clients` y `PATCH /clients/:id`):

- `GET /services`, `POST /services`, `PATCH /services/:id`
- `PATCH /projects/:id` existente acepta ahora `clientId` (sin nueva ruta)

## Problemas y pendientes

- No se escribieron tests: están reservados para T008, según los límites de la spec.
- La migración 002 ya estaba aplicada en algunas BD del entorno de desarrollo sin las tablas nuevas; allí no se re-ejecutará. En BD nueva (CI y esta verificación) aplica entera, tal como previó el orquestador. `agency_test` la aplicó por primera vez al ejecutar el suite y las 43 pruebas pasaron.
- El orquestador debe marcar T005 como `hecha` en `plan.md` tras la revisión.
- No se añadieron altas/bajas de clientes ni de servicios fuera de alta y edición: no estaban en la spec.
