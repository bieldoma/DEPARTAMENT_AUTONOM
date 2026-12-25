# 003 — Tests del plan (intento 3)

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-25
- Intento: analista

## Qué se hizo

- Consultados los logs de la CI del run `51842616503` (commit `f1c1c12`) con `gh run view 51842616503 --log-failed`: `npm ci` pasó; `npm run test:backend` falló con 1 failed / 56 passed en `tests/backend/agents.test.js:55` (`countByType(agents, 'head')` esperaba 6 y recibió 7); `office-progress.test.js` y el resto de archivos pasaron.
- Aplicada la propuesta del analista en `tests/backend/office-progress.test.js` (`createAgent`, línea 74): el agente de prueba pasa de tipo `'head'` a `'subagent'`. El cálculo de `progress` no depende del tipo y las aserciones buscan el id en `state.agents` (y comprueban el rango en `agents` y `subagents`).
- Aplicada la propuesta en `tests/backend/office.test.js` (línea 194): el agente de prueba del test de cambio de estado pasa de `'head'` a `'subagent'`. Sus aserciones van por nombre e id en `state.agents`; sin tareas no entra en `state.subagents`.
- Revisados los lectores de `/api/agents` pendientes: `messages.test.js:29` y `deliverables.test.js:62` buscan por nombre (`'CEO'` y `'Jefe de Calidad'`) y no por tipo ni posición; no les afecta el cambio y no se han tocado. `agents.test.js` no cuenta subagentes ni el total, solo `ceo` (1) y `head` (6); ya no hay fixtures `'head'` de otros archivos.
- Verificado en local (5 pasadas completas y 10 repeticiones de los archivos implicados) y en Linux CI-like (contenedor `mcr.microsoft.com/playwright:v1.66.1-noble`, `CI=true`, PostgreSQL 17 limpio, `--cpus 2`: 5 pasadas completas y E2E completo).

## Por qué

- La causa real era la colisión de fixtures `type='head'` entre archivos de Vitest en paralelo sobre la misma base `agency_test`: `agents.test.js` exige 6 `head` en la tabla completa y veía 7 mientras vivía un fixture de `office-progress.test.js` o de `office.test.js`. Cambiar el tipo de esos dos fixtures elimina la colisión sin tocar la aserción global ni código de aplicación.
- No se ha aplicado la "defensa" opcional sobre `agents.test.js` (contar solo los nombres de `HEAD_NAMES`) porque el encargo aceptado solo incluye los puntos 1, 2 y la revisión de lectores; la aserción original se mantiene intacta.
- El fallo observado en el primer intento E2E con CPU limitada (`base.spec.js`, mensaje del CEO no visible en 5 s) fue un timeout aislado no relacionado; repetido el archivo solo y la suite E2E completa volvió a pasar.

## Archivos

- modificado: `tests/backend/office-progress.test.js`
- modificado: `tests/backend/office.test.js`
- leído: `docs/planes/011-oficina-hexagonal/logs/logs_analista/002_diagnostico-t007-tests-backend.md`, `tests/backend/agents.test.js`, `tests/backend/messages.test.js`, `tests/backend/deliverables.test.js`, `tests/backend/office-subagents.test.js`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_tester/003_tests-plan-intento-3.md`

## Resultado

Criterio de aceptación: cumplido — causa de CI confirmada con el log de Actions, fixtures corregidos en `tests/`, suite backend en verde de forma repetida en Windows y Linux CI-like, y E2E completo en verde en Linux CI-like.

### Comandos y resultados

- `gh run view 51842616503 --log-failed` → confirma `tests/backend/agents.test.js:55` `expected 7 to be 6`, 1 failed / 56 passed; el resto de archivos backend OK.
- `node --check tests/backend/office-progress.test.js` y `tests/backend/office.test.js` → OK.
- Windows, `npx vitest run tests/backend` × 5 → `Test Files 17 passed (17)`, `Tests 57 passed (57)` en las 5.
- Windows, `npx vitest run tests/backend/agents.test.js tests/backend/office-progress.test.js tests/backend/office.test.js` × 10 → 10 OK, 0 fallos.
- Linux CI-like (contenedor Playwright, `CI=true`, PostgreSQL 17 limpio, `--cpus 2`):
  - `npx vitest run tests/backend` × 5 → `17 passed (17)` en las 5; en una de ellas `Tests 57 passed (57)`.
  - `npm run test:e2e` → primer intento con timeout aislado en `base.spec.js` (mensaje no visible en 5 s); `base.spec.js` solo pasó y la suite completa repetida → `9 passed (1.2m)`.

## Problemas y pendientes

- Pendiente del implementador: commit y push de los dos archivos de test en `plan/011-oficina-hexagonal` y nueva CI en verde; después, nueva revisión T008.
- Riesgo residual anotado por el analista: no se aplicó la defensa opcional de `agents.test.js`; cualquier fixture futuro de tipo `head` en otro archivo de backend podría volver a colisionar con `countByType(agents, 'head') === 6`. Si se quiere blindar, requiere decisión del orquestador (contar por `HEAD_NAMES` o desactivar paralelismo de archivos fuera de `tests/`).
