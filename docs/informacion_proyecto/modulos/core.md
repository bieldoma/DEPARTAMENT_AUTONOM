# Módulo core

## Responsabilidad

Base del servidor: configuración, conexión a PostgreSQL, migraciones, errores HTTP y arranque de Express.

## Especificación

- Un único proceso Node sirve la API REST (`/api/...`), el WebSocket y los archivos estáticos de la interfaz.
- Configuración por variables de entorno (`.env`), nunca en código.
- PostgreSQL obligatorio desde el sprint 1; migraciones SQL versionadas en `src/server/migrations/`.
- Errores HTTP con mensaje visible en catalán y código estable en inglés.
- Sin login: uso local, un solo usuario.

## Flujo

1. Arranque: lee configuración.
2. Conecta a PostgreSQL y aplica migraciones.
3. Levanta HTTP y WebSocket.

## Permisos

- Propietario: nada directo (solo a través de la API).
- Agentes: sin acceso al servidor.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T002): servidor Express en `src/server/app.js` con JSON, rutas `/api`, archivos estáticos de `dist/client` con fallback SPA y manejo de errores centralizado (código en inglés, mensaje en catalán). Configuración por entorno en `config/env.js` (`PORT`, `DATABASE_URL`), pool de `pg` en `config/database.js`/`db/pool.js`, migraciones idempotentes en `db/migrate.js` con `schema_migrations` y migraciones `001`–`004`. `GET /api/health` responde `{ ok: true, db: "up" }` (o 503 con `db: "down"`). Sin login. Pendiente: límite de cuerpo y endurecimiento HTTP (nota de T011).

2026-12-21 — plan 006-integracion-final (T002): build de producción y arranque verificados sin cambios de código: `npm run build` genera `dist/client` (Vite empaqueta la oficina importada por `OfficeView.vue` y copia `public/assets`); `npm start` sirve API, interfaz y oficina desde `dist/` (estático antes del fallback SPA, que excluye `/api` y `/ws`); CI ejecuta `npm run test:backend` y `npm run test:e2e` en verde.
