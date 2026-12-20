# Veredicto y log de revisión

## Reglas de veredicto

- **APROBADA**: todos los criterios de aceptación están cumplidos y verificados, no hay bloqueantes y tests/CI están verdes.
- **APROBADA CON NOTAS**: aceptación cumplida y tests/CI verdes, sin bloqueantes, pero quedan observaciones menores no funcionales que no exigen nueva revisión. Cada nota queda listada.
- **RECHAZADA**: existe al menos un bloqueante. Ejemplos: criterio incumplido, alcance no autorizado, infracción de `codigo-biel`, fallo de seguridad o accesibilidad, test exigido ausente/fallido/omitido, CI roja o aceptación no verificable.
- No usar otros estados ni suavizar un bloqueante como "nota". Si una nota exige cambiar código para cumplir la spec, es bloqueante.
- Un fallo de entorno que impide verificar la aceptación se documenta con su causa y no permite aprobar; se refleja como bloqueo de verificación en el veredicto `RECHAZADA`.

## Formato del veredicto en la respuesta

```markdown
Veredicto: RECHAZADA
Tarea: T042 — nombre de la tarea
Plan / rama / commit: 003-nombre · plan/003-nombre · abc1234
Spec: docs/planes/003-nombre/specs/T042.md

Bloqueantes:
1. `src/server/tasks.js:84` — `createTask`: esperado validar longitud del título; observado que acepta cadena vacía. Criterio de aceptación 2.
2. `tests/e2e/tasks.spec.js:12` — test `T042-crea`: falla el localizador y no se ejecutó la suite E2E.

Notas no bloqueantes:
- `src/client/views/TasksView.vue:40`: texto alternativo mejorable, sin incumplir la spec.

Verificación ejecutada:
- `npm run test:backend`: pasa (o falla y se indica test y error).
- `npm run test:e2e`: no aplica / pasa / falla.
- CI: verde / roja / no consultada (motivo).
```

- Cada bloqueante lleva archivo, línea, función o símbolo, esperado, observado y criterio afectado.
- Si el veredicto es `APROBADA`, indicar "Sin bloqueantes" y las comprobaciones ejecutadas.
- Si es `APROBADA CON NOTAS`, listar las notas y confirmar que no requieren re-revisión.
- No incluir valores de secretos ni reproducir datos personales en el veredicto.

## Entrada en el log del plan

Añadir la entrada al archivo de log que indique el plan o la spec del plan. Es el único archivo que el revisor puede escribir; no modificar código, tests ni configuración.

```markdown
## Revisión T042 — AAAA-MM-DD

- Revisor: revisor
- Veredicto: RECHAZADA
- Referencia revisada: rama `plan/NNN-nombre`, commit `abcdef0`
- Spec: `docs/planes/NNN-nombre/specs/T042-nombre.md`
- Bloqueantes:
  1. `ruta/archivo.js:84` — `funcionAfectada`: esperado ...; observado ....
- Notas no bloqueantes:
  - `ruta/otro.js:12`: ...
- Comprobaciones: `npm run test:backend` (resultado); `npm run test:e2e` (resultado o no aplica); CI (estado).
- Decisión siguiente: corregir bloqueantes y solicitar nueva revisión / fusionar.
```

## Reglas del registro

- Añadir la entrada al final del log sin borrar ni reescribir entradas anteriores; seguir el formato del log del plan.
- Incluir fecha, tarea, veredicto, referencia revisada y evidencia de ejecución; que se pueda auditar qué se probó.
- En una re-revisión, crear una entrada nueva que cite la anterior e indique qué bloqueantes se resolvieron y cuáles no.
- Si no se pudo ejecutar una prueba, escribir el motivo concreto (entorno, comando, error) en vez de "no ejecutado" sin más.
- Mantener las notas separadas de los bloqueantes para que el implementador sepa qué debe corregir antes de volver a revisión.
