# 001 — Tests del plan 010

- Plan: 010-landing-estudio
- Tarea: T002
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Tests de backend nuevos en `tests/backend/encargo-prompts-deliver.test.js` con un runner inyectado que captura cada prompt (`agentName`, `stage`, `projectId`, `taskId`, `prompt`) y, cuando el test lo pide, escribe `storage/projects/<id>/landing/index.html` durante la etapa `execute` de `jefe-desarrollo`.

Casos (prefijo `T001-`):

1. `T001-el CEO rep les etapes i la ruta del projecte, i cada etapa del execute rep el seu departament i les rutes`:
   - `plan` (CEO `ceo`): contiene el encargo original, `Projecte: <storage/projects/<id>>`, `Etapes del flux:` y las 6 líneas `- <departamento>: <título> (<agente>)`.
   - `execute` (6 agentes): cada uno recibe `Encàrrec original: …`, `Departament: …`, `Tasca: …`, la ruta del proyecto y la orden de no tocar otros proyectos; Creativo recibe `brand/DESIGN.md` y `brand/brandbook.html`; Desarrollo recibe `landing/index.html`, `landing/styles.css`, `landing/scene.js`; Diseño 3D recibe `3d/model.glb` y `Departament: Diseño 3D`.
   - `validate`: el prompt incluye `Revisa la landing a <storage/projects/<id>/landing/index.html>.` (Comprobado en `jefe-desarrollo`, y que `agente-3d`/`agente-diseno` también se validan).
   - Sin landing de agente, `landing` devuelto es la plantilla (respaldo).
2. `T001-deliver conserva storage/projects/<id>/landing/index.html si ya existe i apunta a la carpeta landing`:
   - El runner escribe la landing de agente en `execute`; tras el encargo el archivo conserva exactamente ese contenido (no se sobrescribe con la plantilla).
   - `data.landing` = `{ path: 'storage/projects/<id>/landing', files: ['index.html'], version: 1, model: '../3d/model.glb' }`; `status: delivered`, `progress: 100`.
   - El evento `flow.deliver` lleva `landing: 'storage/projects/<id>/landing'`.
   - No existen `styles.css` ni `scene.js` de plantilla en `landing/`.
3. `T001-deliver escriu la plantilla com a respall si el projecte no té landing dels agents`: sin archivo previo se escribe `landing/index.html` de plantilla con el título del encargo y sin marcadores `{{`, y copia `styles.css`/`scene.js` de `templates/landing/`.

Limpieza: `afterEach` borra eventos, proyecto, directorio `storage/projects/<id>` del proyecto creado y restaura el estado de los agentes seed; `afterAll` cierra el servidor de prueba y restaura `ORCHESTRATION_RUNNER`. No se tocaron tests existentes ni código de la aplicación.

## Por qué

El runner inyectado con `startTestServer({ runner })` permite inspeccionar los prompts reales de `runEncargo` sin LLM; escribir la landing desde el propio runner durante `execute` reproduce el caso real de los agentes que escriben en `storage/projects/<id>/` antes de `deliver`. Se corrigió una aserción del propio test (el prompt de `plan` lleva la ruta del proyecto sin barra final; se comprueba `storage/projects/<id>` en `plan` y con barra en `execute`).

## Archivos

- creado: `tests/backend/encargo-prompts-deliver.test.js`
- creado: `docs/planes/010-landing-estudio/logs/logs_tester/001_tests.md`
- leído: `workflow.md`, `docs/planes/010-landing-estudio/plan.md`, `docs/planes/010-landing-estudio/logs/logs_implementador/002_prompts-y-deliver.md`, `src/server/modules/orchestration/orchestration.service.js`, `orchestration.controller.js`, `flow.js`, `runner.js`, `utils/landing.js`, `utils/trace.js`, `tests/backend/flow-landing.test.js`, `tests/backend/encargo-runner-real.test.js`, `tests/backend/helpers/db.js`, `playwright.config.js`, `package.json`, skills de vitest/codigo-biel.

## Resultado

Comandos y resultados (raíz del repo, rama `plan/010-landing-estudio`, commit `60dec79`):

- `node --check tests/backend/encargo-prompts-deliver.test.js` → OK.
- `npx vitest run tests/backend/encargo-prompts-deliver.test.js` → 3 passed (0 failed) tras corregir la aserción propia del `plan`.
- `npm run test:backend` → 11 archivos, **41/41 tests passed** (38 previos + 3 nuevos).
- `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; $env:CI='1'; npm run test:e2e` → **3/3 passed** (13,0 s). Puerto 3000 libre antes de ejecutar; servidores en :3010 y :8080 intactos; BD `agency` no tocada.
- Sin fallos de la aplicación. Al terminar no quedan directorios nuevos en `storage/projects/` de los tests (`19`, `cafe-ona` y anteriores ya existían).

Criterio de aceptación: cumplido. Tests de prompts por etapa y de conservación/respaldo de la landing en verde; E2E en verde.

## Problemas y pendientes

- Ninguno para T003. No se ha ejecutado con `ORCHESTRATION_RUNNER=opencode` real (queda como pendiente declarado en el log del implementador).
