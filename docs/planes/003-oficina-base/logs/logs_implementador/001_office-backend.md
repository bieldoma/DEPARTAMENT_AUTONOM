# 001 — Backend: estado de la oficina

- Plan: 003-oficina-base
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Módulo `office` con repository, service, controller y routes, y ruta `GET /api/office/state` montada en `createApp`. La respuesta devuelve 8 salas (despacho del CEO, 6 departamentos leídos de PostgreSQL y sala de reuniones), los puestos de los 7 agentes sembrados y cada agente con `id`, nombre, departamento, estado real de la base de datos, posición asignada, sala y sprite. La posición y el sprite son decoración fija declarada en el service; el estado no se calcula nunca en la oficina.

No se añadió emisión de `agent.updated`: `agents.service.changeStatus` ya emite ese evento en cada cambio de estado y el módulo office solo lee.

## Por qué

- Se sigue el patrón de capas del proyecto: el repository ejecuta SQL parametrizado con el `pool` inyectado, el service compone salas/puestos/agentes, el controller traduce HTTP y las rutas solo declaran el endpoint.
- La spec y el plan nombran `src/server/index.js` para montar `/api/office`, pero en el código real todas las rutas `/api` se montan dentro de `createApp` en `src/server/app.js` (donde está disponible `database`). Montar en `index.js` situaría el router después de `notFoundHandler` y la petición devolvería 404. Se montó en `app.js`, que es el único punto que cumple el criterio de aceptación; `index.js` queda sin cambios.
- Se reutiliza `asyncHandler` y el formato `{ data }` de los módulos existentes en lugar de crear errores o validaciones nuevas: el endpoint es de solo lectura y no recibe entradas del usuario.

## Archivos

- creado: `src/server/modules/office/office.repository.js`
- creado: `src/server/modules/office/office.service.js`
- creado: `src/server/modules/office/office.controller.js`
- creado: `src/server/modules/office/office.routes.js`
- modificado: `src/server/app.js` (imports y `app.use('/api/office', ...)`)
- leído: `docs/planes/003-oficina-base/specs/003_office-backend.md`, `docs/planes/003-oficina-base/plan.md`, `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/modulos/office.md`, `agents.md`, `realtime.md`, `src/server/index.js`, `src/server/app.js`, `src/server/realtime/bus.js`, `src/server/realtime/ws.js`, `src/server/db/migrations/001_init.sql`, módulo `agents` completo y specs T001/T002
- consultado: `arquitectura-express-modular` (estructura-capas, errores-validacion, ejemplo-modulo), `codigo-biel` (modulos-imports, bucles-funciones, prohibiciones-ejemplos), `websockets-ws` (servidor-eventos, cliente-reconexion)

## Resultado

Criterio de aceptación: **cumplido**. `GET /api/office/state` devuelve las 8 salas y los 6 jefes (más el CEO) con su `status` leído de `agents.status`, junto a puesto, posición y sprite.

Verificación sin tests escritos: `node --check` limpio en los 5 archivos tocados; comprobación con un `pool` doble (8 salas, 7 puestos, 7 agentes, estado `working` propagado desde la fila) y petición HTTP real a `createApp` con `pool` y `bus` dobles: `200` con `{ data: { rooms, desks, agents } }`. Búsqueda de sintaxis prohibida (`=>`, `...`, `.find(`, `.forEach(`, `require(`, ternarios) sin coincidencias en el módulo nuevo.

`agent.updated` ya se emite desde `agents.service.changeStatus` (confirmado en código), por lo que no se duplicó esa emisión.

## Problemas y pendientes

- Los sprites referenciados (`/assets/sprites/heads/jefe-*.png`) los entregan T001 y T002; ahora solo son rutas declaradas, no archivos comprobados. La ruta del CEO es `null` porque no hay sprite de CEO previsto en el plan.
- Las posiciones son provisionales hasta que T004 fije el mapa real de `src/game/`; están declaradas en un único objeto para ajustarlas en un solo sitio.
- No se tocaron `src/game/`, tests ni documentación de módulos (fuera del alcance de T003).
