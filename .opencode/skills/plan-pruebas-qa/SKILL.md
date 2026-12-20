---
name: plan-pruebas-qa
description: Planifica y registra las pruebas por niveles con matriz de cobertura requisito/caso, datos desde PostgreSQL, criterios de entrada/salida, evidencias y CI en verde; úsala al preparar la estrategia de pruebas o cerrar un plan.
---

# Plan de pruebas y QA

## Objetivo

Asegurar que cada criterio de aceptación aprobado tiene al menos una prueba o comprobación fiable, que las pruebas se ejecutan en las condiciones del proyecto (Vitest backend con PostgreSQL real, Playwright cliente) y que ningún plan se cierra con la CI en rojo.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/plan-matriz.md](references/plan-matriz.md) | Al definir niveles de prueba, construir la matriz requisito/caso y preparar datos de prueba desde PostgreSQL. |
| [references/criterios-salida.md](references/criterios-salida.md) | Al decidir si se puede pasar a cerrar un plan, qué evidencia registrar y qué hacer si algo falla. |

## Reglas generales

1. **Trazabilidad requisito → caso → evidencia:** cada requisito/criterio Must y Should tiene al menos un caso de prueba o verificación manual justificada.
2. **Prefijo obligatorio en los tests:** `TXXX-` cuando verifica una tarea y `INT-NNN-` cuando es integración; un test existente puede cubrir una tarea nueva solo si se añade el prefijo correspondiente al caso nuevo.
3. **Backend con Vitest contra PostgreSQL real** (no mocks de BD); Playwright para la interfaz. Playwright MCP es herramienta exclusiva del tester.
4. **Cada bug corregido deja su test** en la suite; no se arregla un bug "a mano" sin test de regresión.
5. **El tester no corrige código de la aplicación**; documenta fallo y pasos para reproducirlo en su log.
6. **No se cierra un plan con la CI en rojo.** La CI (`.github/workflows/ci.yml`) ejecuta backend y cliente en cada push y pull request.
7. **Criterios de entrada y salida explícitos** antes de ejecutar y antes de cerrar.
8. **Evidencia breve y reproducible:** comando o URL, pasos, resultado esperado vs obtenido y enlace/archivo de log; no volcar salidas kilométricas.
9. **Idioma:** nombres de test en español (o inglés si es código reutilizable, según convención del repo: código en inglés, comentarios en español); lo importante es el prefijo y que se entienda qué criterio verifica. Para este proyecto, código e identificadores en inglés y mensajes visibles comprobados en catalán.

## Errores típicos

- Plan con "ejecutar los tests existentes" y nada nuevo para los criterios de la tarea.
- Tests de backend que mockean la base de datos y no prueban SQL real.
- Tests que dependen de datos de otro test o del orden de ejecución.
- Cerrar con un fallo conocido "pendiente para después".
- Tester corrigiendo código en vez de reportar.
- CI sin revisar o en rojo y plan marcado `completado`.
- Evidencia en el log reducida a "todo verde" sin comando ni resultado.

## Criterios de calidad

- Matriz completa: todo requisito Must/Should tiene caso o verificación; todo caso verifica algo.
- Datos de prueba creados y limpiados por el propio test desde PostgreSQL.
- Criterios de entrada y salida marcados antes de pasar a cierre.
- Evidencias registradas en el log del tester/revisor y CI en verde.
- Cualquier fallo tiene pasos de reproducción y su test de regresión cuando se corrige.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
