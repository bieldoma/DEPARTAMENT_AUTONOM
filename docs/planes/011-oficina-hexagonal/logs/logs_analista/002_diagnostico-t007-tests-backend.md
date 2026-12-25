# 002 — Diagnóstico T007 (suite backend inestable en CI)

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: analista (claude-haiku-5-5 high)
- Fecha: 2026-12-25
- Intento: analista

## Qué se hizo

1. Lectura de `specs/007_tests.md`, `plan.md`, de los logs del tester (001, 002) y del revisor (001, 002) y del encargo del orquestador.
2. Lectura de código directamente implicado: `tests/backend/agents.test.js`, `office-progress.test.js`, `office.test.js` (líneas 100-215), `office-subagents.test.js` (líneas 25-156), `helpers/db.js`, `vitest.config.js`, `.github/workflows/ci.yml`, `office.service.js` y `office.repository.js` (cómo se reparten agentes y subagentes en el estado).
3. Búsqueda de todos los `'head'` en tests y `src/server`, y de aserciones de conteo globales en `tests/backend`.
4. No pude ejecutar `gh run view 51842616503 --log-failed`: el shell está denegado en esta sesión. La evidencia de CI viene del encargo y de la anotación de la aserción que cita el revisor (logs_revisor/002).
5. No se modificó ningún archivo salvo este log.

## Fallo observable

- CI run `51842616503` (commit `f1c1c12`, job `test`): `npm ci` OK; `npm run test:backend` falla en `tests/backend/agents.test.js:55` (`T003-el seed crea el CEO, sis jefes i sis departaments`) con `AssertionError: expected 7 to be 6` sobre `countByType(agents, 'head')`. Playwright y `npm run test:e2e` se omiten.
- Es intermitente. El run `2992531` no llegó a fallar en backend (fallo E2E, ya corregido con `cf7335c`). Localmente, el tester registró un "choque de datos entre tests backend en paralelo" que desapareció al repetir (`logs_tester/002`, línea 44).

## Evidencia

- **E1.** `agents.test.js:46-55` lee `GET /api/agents` sin parámetros y exige exactamente 6 agentes `type='head'` en toda la respuesta. Un 7 solo puede salir si la respuesta incluye una fila de prueba de tipo `head`.
- **E2.** `office-progress.test.js:74` inserta un agente `type='head'` en la misma BD `agency_test` dentro de cada test. Lo borra en `afterEach`, así que existe durante todas las peticiones HTTP del test (tres a `/api/office/state`).
- **E3.** `office.test.js:194` inserta también un `type='head'` en la misma BD, con ventana más corta (insert y `afterEach`). Es el mismo patrón y está en la misma suite.
- **E4.** `vitest.config.js` no fija `fileParallelism: false`. `package.json` usa `vitest` 4.1.12 y `test:backend` = `vitest run tests/backend`. Los archivos corren en paralelo sobre la misma base de datos.
- **E5.** `helpers/db.js` usa un pool de una conexión por archivo. `pg_advisory_lock` solo serializa migración y seed, no los tests.
- **E6.** El valor 7 equivale a 6 semilla más una fila de prueba. Un seed duplicado daría 12 o más, y CI usa un servicio PostgreSQL nuevo en cada run, así que no hay residuos de runs anteriores.
- **E7.** `office.test.js:106-109` hace `SELECT ... FOR SHARE` sobre CEO y jefes para evitar cambios concurrentes de estado. Bloquea `UPDATE` de filas existentes, no `INSERT` de filas nuevas, así que no protege de este choque.
- **E8.** Los fallos E2E de los intentos 1 y 2 (`office-anim` `/agent` frente a `/office`) no tienen relación con el conteo de heads.

## Por qué

### Hipótesis

| Hipótesis | Predicción | Evidencia | Estado |
| --- | --- | --- | --- |
| H1: el fixture `head` de `office-progress` es visible mientras corre `agents.test` | Conteo 7, intermitente, mismo patrón de inserción | E1, E2, E4, E5; choque local en `logs_tester/002` | **Confirmada** (causa raíz) |
| H2: el fixture `head` de `office.test` es visible mientras corre `agents.test` | Igual que H1, con ventana más corta | E1, E3 | Contribuyente probable; el log de CI no permite distinguirla de H1 |
| H3: seed no idempotente o ejecutado dos veces | Conteo 12 o más, no 7 | E6 | Descartada |
| H4: residuos de un run anterior en la BD | Conteo alto y persistente | E6 (servicio nuevo en CI) | Descartada en CI; posible en local |
| H5: E2E deja filas antes de backend | Fallo en backend tras E2E | `ci.yml`: backend y E2E son pasos secuenciales | Descartada |

### Causa raíz

`agents.test.js` comprueba una invariante global: exactamente 6 `head` en toda la tabla compartida. Dos archivos de backend insertan fixtures `type='head'` en esa misma tabla, y Vitest ejecuta archivos en paralelo. Si un fixture está vivo durante la petición de `agents.test`, la invariante ve 7.

### Causas contribuyentes

- La base de datos compartida no está aislada entre archivos y no hay serialización. Cualquier aserción global sobre `agents` o `subagents` puede romperse con un fixture de otro archivo.
- `office-progress.test.js` es nuevo en T007 y tiene una ventana de vida más larga que los fixtures anteriores. Eso aumentó la probabilidad de colisión.

### ¿La spec es correcta?

Sí. La spec 007 pide que la suite backend siga en verde y que los datos se limpien. El límite "solo tests/" permite la solución A. No es imposible ni contradictoria.

## Propuesta

Solo cambia `tests/`. No se toca código de aplicación.

**Opción A (recomendada, dentro de `tests/`):**

1. `tests/backend/office-progress.test.js`, función `createAgent`, línea 74: cambiar el tipo del agente de prueba de `'head'` a `'subagent'`. `progress` no depende del tipo: `listAgents` devuelve todos los tipos y `listProgressByAgent` agrupa por `assignee_id`. Con tareas abiertas, el fixture aparecerá en `subagents`, y `allEntriesHaveProgress` solo comprueba el rango de `progress`. Otros fixtures de subagente ya conviven en la tabla (`office-subagents.test.js`, `approvals.test.js`) y se comprueban por id.
2. `tests/backend/office.test.js`, test del cambio de estado, línea 194: cambiar `'head'` por `'subagent'`. Sus aserciones usan `findByName` sobre `state.agents` y no cuentan agentes globalmente. Sin tareas abiertas, el fixture no entra en `subagents`.
3. Defensa (recomendada, misma aserción `toBe(6)`): `tests/backend/agents.test.js`, línea 55. Contar solo los `head` cuyo nombre está en `HEAD_NAMES`, en lugar de todos los `head`. Usar una función declarada con bucle `for`, según `codigo-biel`. Coste: deja de detectar un jefe extra con otro nombre; se anota en un comentario de una línea.

**Opción B (red de seguridad; requiere aprobación del orquestador porque sale de "solo tests/" en la spec 007):**

- `vitest.config.js`, objeto `test`: añadir `fileParallelism: false`. Elimina la clase entera de colisiones en la base compartida, incluidas aserciones globales futuras. Coste: el backend corre en serie (más tiempo; no medido). Alternativa equivalente: `--no-file-parallelism` en `test:backend` de `package.json`.

**Pendiente de comprobar por el tester:** `tests/backend/messages.test.js:29` y `tests/backend/deliverables.test.js:62` también leen `/api/agents`. Si toman un agente por posición o por tipo, tienen la misma fragilidad. No lo he verificado.

## Verificación propuesta

1. **Confirmar el mecanismo sin depender del timing.** Con `agency_test` arriba, insertar a mano una fila `('prueba-head', 'head', 'working')`. Ejecutar `npx vitest run tests/backend/agents.test.js`: debe fallar con `expected 7 to be 6`. Borrar la fila. Repetir con tipo `subagent`: debe pasar. Eso confirma H1.
2. **Tras la opción A.** Repetir `npm run test:backend` cinco veces seguidas y, como en el intento 2 del tester, en un contenedor Linux con PostgreSQL limpio y `--cpus 2`. También `npx vitest run tests/backend/agents.test.js tests/backend/office-progress.test.js tests/backend/office.test.js` en bucle de 10 repeticiones.
3. `node --check` en los archivos tocados. Revisión `codigo-biel`: sin `=>`, `...`, `.find(`, `.forEach(` ni ternarios en el código nuevo.
4. CI en `plan/011-oficina-hexagonal`: backend y E2E en verde.

## Riesgo

- Para la aplicación: bajo, porque solo cambia `tests/`.
- Para la estabilidad: la opción A cierra la colisión conocida, pero no la clase de problema. Cualquier aserción global futura sobre `agents` o `subagents` puede romperse. La opción B cubre eso.
- El cambio de tipo cambia el dato de prueba, no lo que se verifica (`progress`, `status` y presencia por id). Hay que confirmar que `office-subagents` y `office.test` siguen en verde.
- El paso 3 debilita la aserción (ver arriba).
- Reversión: revertir el commit del tester, que solo toca `tests/`.

## ¿Debe cambiar la spec?

- Opción A: **no**. La spec 007 sigue siendo válida.
- Opción B: sí, en el límite de la spec 007 ("solo tests/"). Lo aprueba el orquestador. No afecta al alcance funcional.
- Tras el arreglo, la revisión T008 debe repetirse, porque el intento 2 fue rechazado por CI.

## Archivos

- leído: `docs/planes/011-oficina-hexagonal/specs/007_tests.md`, `plan.md`, `logs/logs_tester/001_tests-plan.md`, `logs/logs_tester/002_tests-plan-intento-2.md`, `logs/logs_revisor/001_revision-final.md`, `logs/logs_revisor/002_revision-final-intento-2.md`
- leído: `tests/backend/agents.test.js`, `tests/backend/office-progress.test.js`, `tests/backend/office.test.js`, `tests/backend/office-subagents.test.js`, `tests/backend/projects.test.js` (fragmento), `tests/backend/helpers/db.js`, `vitest.config.js`, `package.json`, `.github/workflows/ci.yml`
- leído: `src/server/modules/office/office.service.js`, `office.repository.js`
- leído: `.opencode/skills/depuracion-sistematica/references/metodo-causa-raiz.md`, `propuesta-riesgo.md`; `.opencode/skills/codigo-biel/references/prohibiciones-ejemplos.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_analista/002_diagnostico-t007-tests-backend.md`
- no modificado: ningún otro archivo

## Resultado

Diagnóstico: causa determinada (H1 confirmada; H2 como contribuyente, no distinguible en el log de CI). La causa es una colisión entre tests de backend que comparten la base `agency_test` mientras Vitest corre archivos en paralelo. La spec no necesita cambio con la opción A.

## Problemas y pendientes

1. El log completo de CI no se pudo leer (shell denegado). El tester puede confirmarlo con `gh run view 51842616503 --log-failed`, que ya usó con éxito en el intento 2.
2. Decisión del orquestador: aplicar la opción A (recomendada) y, si lo aprueba, la opción B.
3. Pendiente del tester: revisar `messages.test.js:29` y `deliverables.test.js:62`.
4. Tras el arreglo y CI en verde, nueva revisión T008 antes de fusionar.
