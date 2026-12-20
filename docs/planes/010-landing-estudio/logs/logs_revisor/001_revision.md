# 001 — Revisión del plan 010

- Plan: 010-landing-estudio
- Tarea: T003
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2
- Veredicto: APROBADA CON NOTAS

## Qué se hizo

Revisión de T001, T002 y T004 contra `docs/planes/010-landing-estudio/plan.md` y el encargo de T003. El plan no contiene carpeta `specs/`, así que el criterio de aceptación se tomó de `plan.md` (tareas T001/T002/T004 y sección «Archivos») y del propio encargo. Se leyeron íntegramente los cuatro archivos implicados y sus referencias (`flow.js`, `projects.repository.js`, logs de implementador, tester y orquestador). No se modificó código ni se fusionó rama.

## Criterios verificados

### T001 — prompts por etapa y `deliver` no destructivo

- `orchestration.service.js:112-123` `planPrompt`: incluye el encargo original (`Encàrrec original`), la ruta (`Projecte: <projectRoot>`), `Etapes del flux:` con las 6 líneas `<departamento>: <título> (<agente>)` y la prohibición de tocar otros proyectos. Llamado por `runEncargo` en la etapa `plan` (`:381`).
- `orchestration.service.js:97-110` `stagePrompt`: encargo original, `Departament`, `Tasca` (título), `Has de fer:` y las rutas concretas bajo `path.join(projectRoot, …)`; termina con la prohibición de tocar otros proyectos. `STAGE_WORK` (`:24-49`) cubre Análisis (`docs/…`), Creativo (`brand/DESIGN.md`, `brand/brandbook.html`), Desarrollo (`landing/index.html`, `styles.css`, `scene.js`), Calidad (`qa/informe-qa.md`), Entregas (`README.md`) y Diseño 3D (`3d/model.glb`). Llamado en `execute` (`:427`).
- `orchestration.service.js:125-128` `validatePrompt`: `stagePrompt` + `Revisa la landing a <projectRoot>/landing/index.html.`. Llamado en `validate` (`:473`). Los departamentos, agentes y títulos coinciden con `flow.js:24-32`.
- `orchestration.service.js:489-500` `deliver`: si `landingExists(project.id)` es cierto conserva el archivo del equipo y devuelve `landing.path = storage/projects/<id>/landing` con `files: ['index.html']` (sin escribir la plantilla); si no, llama a `writeLanding`. El evento `flow.deliver` (`:513-522`) y el resultado (`:524-533`) llevan esa misma ruta. `blocked`/`delivered`, eventos `flow.*` y progreso derivado (`projects.repository.js:6-13`) quedan intactos.
- `utils/landing.js:74-76` `projectPath(projectId)` añadido; `:78-86` `landingExists` con `access` y `try/catch` que devuelve `false` si no existe. Sin secretos. `runFlow` (plan/alias, `:215-339`) sigue pasando el prompt crudo al runner `test`, sin cambios: contrato preservado.

### T002 — tests nuevos

- `tests/backend/encargo-prompts-deliver.test.js`: 3 tests con prefijo `T001-` (`:159`, `:226`, `:263`). Las aserciones replican las cadenas y rutas reales del código (`planPrompt`, `stagePrompt`, `validatePrompt`, `landingExists`/`writeLanding`), incluidos `files`, `version` y `model`; el caso de conservación (`:226-261`) verifica que no se escriben `styles.css`/`scene.js` de plantilla y que el evento `flow.deliver` lleva la ruta. Las rutas absolutas del test (`path.resolve(testsDir, '../../storage/projects')`) coinciden con las de `landing.js:9`.
- Limpieza: `afterEach` (`:124-147`) borra eventos, proyecto y directorio `storage/projects/<id>` y restaura el estado de los agentes seed; `afterAll` (`:108-115`) cierra el servidor y restaura `ORCHESTRATION_RUNNER`. `beforeEach` reinicia `calls` y `runnerConfig`. No se debilitaron aserciones ni se tocaron tests existentes (según el log del tester y la lectura del archivo).

### T004 — fix de la carga de mensajes

- `src/client/stores/agency.store.js:127-153` `loadMessages`: en lugar de asignar `messages.value = list`, copia la lista con `list.slice()` y fusiona por `id` los mensajes locales ausentes, conservando el recién enviado (POST/WS) ante una carga anterior que llegue tarde. Sin tocar `tests/e2e/base.spec.js` (afirmado en los logs de implementador y orquestador). Textos visibles del store en catalán (`:29`, `:196`, `:216`, `:235-236`, `:275`, `:290`), sin cambios de idioma en este fix.

### Alcance y reglas

- Los cuatro archivos están dentro de la sección «Archivos» del plan (`:26-31`). No se detectaron cambios en planes cerrados.
- `codigo-biel`: búsqueda de `=>`, `.forEach(`, `.find(`, `...` y ternarios en los cuatro archivos → sin coincidencias; imports de Node con prefijo `node:`, importaciones locales con `.js`, funciones declaradas y bucles `for`. Sin credenciales ni secretos en los archivos revisados.

## Resultado

Veredicto: **APROBADA CON NOTAS**. Sin bloqueantes. Los criterios de aceptación de T001, T002 y T004 están cumplidos y verificados por lectura directa del código y por la evidencia de ejecución de los logs; no requiere nueva revisión.

Notas no bloqueantes:

1. `src/client/stores/agency.store.js:140` — `loadMessages()` compara ids con `===` en lugar de reutilizar el helper `sameId` (`:37`, que convierte a texto y tolera nulos). Ambas fuentes (`api.listMessages` y `api.createMessage`/WS) entregan el mismo tipo de id, así que no hay discrepancia hoy; solo sería relevante si el WS emitiera ids con otro tipo.
2. `tests/backend/encargo-prompts-deliver.test.js:61,159,226,263` — los callbacks de `describe`/`it` son `function ()` anónimas; la checklist exige «callbacks con `function`» (cumplido), aunque el ejemplo de `bucles-funciones.md` los nombra. No afecta a la ejecución ni a la spec.
3. Proceso: el plan 010 no tiene carpeta `specs/`; la revisión se apoyó en `plan.md` y en el encargo de T003. No es un incumplimiento del código de las tareas.
4. Verificación con git: en esta sesión la herramienta `shell` está denegada (`Permission denied: shell`) incluso para `git status`/`git diff` (aunque `revisor.md` los permite), por lo que no pude obtener el diff ni confirmar por git que `base.spec.js` está intacto o que la CI está verde. El alcance y la procedencia se contrastaron con los logs de los tres roles y con el contenido actual de los archivos, todos dentro del plan.

Comprobaciones (no ejecutadas por el revisor, según su rol; evidencia de los logs):

- `npm run test:backend`: 11 archivos, 41/41 (log del tester `logs_tester/001_tests.md`), tras 38/38 del implementador.
- `npm run test:e2e`: 3/3 con `CI=1` y BD `agency_test` (tester); 60/60 con `--repeat-each=20` para T004 (implementador).
- `node --check`: OK en los cuatro JS tocados, según los logs de implementador y tester.
- CI: merges del plan con CI verde `50676523659` (T004) y `50677084645` (T001), según el log del orquestador.

## Problemas y pendientes

- Sigue pendiente la validación real con `ORCHESTRATION_RUNNER=opencode` (los agentes escribiendo en `storage/projects/<id>/`), declarada por implementador y orquestador; no bloquea la revisión del código.
- Para el cierre del plan el orquestador debe confirmar la CI verde de la rama y completar logs/módulos; el revisor no fusiona en esta tarea.
