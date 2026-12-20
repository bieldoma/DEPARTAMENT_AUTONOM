# 001 — Estructura del proyecto y scripts

- Plan: 001-fundacion-agencia
- Tarea: T001
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó el esqueleto ejecutable: `package.json` ESM con las dependencias y los scripts de CI, las tres configuraciones (Vite, Vitest y Playwright), `.env.example` y las carpetas `src/server`, `src/client`, `src/game`, `tests/backend` y `tests/e2e`. Para que el criterio de arranque sea verificable se añadió un `src/server/index.js` mínimo (Express en el puerto 3000 con una ruta raíz) y un `src/client/index.html` mínimo, que las tareas T002 y T009 sustituirán por sus versiones reales.

## Por qué

Las versiones se fijaron sin caret según `stack.md`, consultando el registro npm: dentro de los mayor requeridos se eligió el parche más reciente (vite 7.3.8, vitest 4.1.12, pinia 3.0.4, express 5.3.0, pg 8.23.1, ws 8.23.4, vue 3.5.48, @vitejs/plugin-vue 6.1.2, @playwright/test 1.66.1). `concurrently` se añadió como dependencia de desarrollo porque `dev` debe arrancar servidor y Vite a la vez y el proyecto corre en Windows, donde el backgrounding por shell no es fiable; es la única dependencia fuera de la lista de la spec y está justificada por el paso 2. El `build.outDir` es `../../dist/client` porque Vite resuelve `outDir` relativo a `root` (`src/client`), no a la raíz del repo.

La spec enumera solo archivos de configuración, pero su criterio de aceptación exige que Express y Vite arranquen: sin punto de entrada de Express ni `index.html` eso no se puede comprobar. Se creó lo mínimo, sin lógica de negocio ni tests. Se dejó constancia del puerto fijo con un comentario `shortcut:` hasta que T002 conecte `config/env.js`.

`.env.example` queda fuera del patrón `.gitignore` (`.env.*` lo ignora), así que se incorporó al índice con `git add -f`; no se modificó `.gitignore` por estar fuera del alcance de la tarea.

## Archivos

- creado: `package.json`
- creado: `package-lock.json`
- creado: `vite.config.js`
- creado: `vitest.config.js`
- creado: `playwright.config.js`
- creado: `.env.example`
- creado: `src/server/index.js`
- creado: `src/client/index.html`
- creado: `src/game/.gitkeep`
- creado: `tests/backend/.gitkeep`
- creado: `tests/e2e/.gitkeep`
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/001_estructura-proyecto.md`
- leído: `docs/planes/001-fundacion-agencia/specs/001_estructura-proyecto.md`, `docs/planes/001-fundacion-agencia/plan.md`, `docs/informacion_proyecto/estructura.md`, `docs/informacion_proyecto/stack.md`, `docs/informacion_proyecto/workflow.md`, `.github/workflows/ci.yml`, `.gitignore`, referencias de `codigo-biel` y `git-flow-plan`

## Resultado

Criterio de aceptación: cumplido. `npm install` terminó sin errores (182 paquetes, 0 vulnerabilidades; solo el aviso de `allowScripts` de esbuild, propio de npm 11). Los scripts `dev`, `build`, `test:backend` y `test:e2e` están definidos. `node --check` pasó en los cuatro archivos JavaScript nuevos. `npm run build` generó `dist/client/index.html`. `npm run dev` arrancó ambos servicios: HTTP 200 en `http://localhost:3000/` (Express) y en `http://localhost:5173/` (Vite). El proceso de desarrollo se detuvo después de la comprobación.

## Problemas y pendientes

Los scripts `test:backend` y `test:e2e` están definidos pero todavía no hay tests: los directorios solo contienen `.gitkeep` porque la spec prohíbe escribir tests en T001. Al ejecutarlos ahora informarán de que no se encontraron tests; se resolverá en T010. El `plan.md` del plan tenía un cambio sin commitear del orquestador (columna `Estado`, T001 en curso): no se tocó ni se incluyó en el commit. T002 debe sustituir el servidor mínimo por `app.js`, `config/env.js` y la conexión PostgreSQL; T009 debe sustituir el `index.html` mínimo por la aplicación Vue.
