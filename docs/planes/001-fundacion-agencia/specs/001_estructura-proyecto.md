# T001 — Estructura del proyecto y scripts

- Plan: 001-fundacion-agencia
- Tarea: T001
- Subagente: implementador

## Objetivo

Dejar el esqueleto ejecutable del proyecto: `package.json`, Vite, configuración de tests y scripts que usa la CI.

## Archivos

- `package.json`, `vite.config.js`, `vitest.config.js`, `playwright.config.js`, `.env.example`
- Carpetas `src/server`, `src/client`, `src/game`, `tests/backend`, `tests/e2e`

## Pasos

1. `package.json` con `"type": "module"` y dependencias: `express`, `pg`, `ws`; dev: `vite`, `@vitejs/plugin-vue`, `vue`, `pinia`, `vitest`, `@playwright/test`.
2. Scripts: `dev` (servidor + vite), `build`, `test:backend` (`vitest run tests/backend`), `test:e2e` (`playwright test tests/e2e`).
3. `vite.config.js`: raíz `src/client`, build a `dist/client`.
4. `vitest.config.js`: entorno node, `tests/backend`.
5. `playwright.config.js`: `webServer` que arranca la app, `baseURL` `http://localhost:3000`, chromium.
6. `.env.example` con `PORT=3000` y `DATABASE_URL=postgres://agency:agency@localhost:5432/agency`.

## Criterio de aceptación

- `npm install` sin errores; los scripts de la CI existen en `package.json`.
- Express y Vite arrancan.

## Límites

- Sin lógica de negocio. No escribir tests.
