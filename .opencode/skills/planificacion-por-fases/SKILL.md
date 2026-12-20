---
name: planificacion-por-fases
description: Descompone un plan de cambio en tareas T001… con spec propia, dependencias y riesgos, recorriendo las fases refinado, bootstrap, checkpoint, ejecución, escalado y cierre; úsala al crear o revisar un plan en docs/planes/NNN-nombre/.
---

# Planificación por fases

## Objetivo

Convertir un alcance aprobado en un plan ejecutable: tareas numeradas, cada una con su spec, su subagente y su criterio de aceptación, respetando las fases del flujo del proyecto y la regla de un solo plan en curso.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/fases-tareas.md](references/fases-tareas.md) | Para ver qué hace cada fase, cómo trocear el alcance en tareas y qué esqueleto tiene `plan.md`. |
| [references/dependencias-riesgos.md](references/dependencias-riesgos.md) | Para ordenar tareas por dependencias, detectar paralelismos reales y registrar riesgos con mitigación. |

## Reglas generales

1. **Un solo plan en curso a la vez.** Antes de abrir uno nuevo, el anterior debe estar `completado` o no haber sido aprobado aún.
2. **Fases en orden:** refinado (opcional) → bootstrap → checkpoint (aprobación del usuario) → ejecución → escalado (si hace falta) → cierre. No se ejecuta nada antes del checkpoint.
3. **Tareas con identificador estable:** `T001`, `T002`… correlativos, sin huecos ni reutilización. La spec de la tarea `T001` es `specs/001_<nombre>.md`.
4. **Una tarea = una spec = un subagente responsable** con un criterio de aceptación verificable.
5. **Nada fuera del alcance aprobado.** Si al planificar aparece una necesidad nueva, se pregunta al usuario; no se amplía en silencio.
6. **El bootstrap escribe, el orquestador ejecuta:** el bootstrap crea la documentación y el plan; el orquestador no escribe código, delega y verifica.
7. **Cada tarea deja log** en la carpeta `logs_<rol>/` del plan; el bootstrap crea las carpetas `logs_orquestador`, `logs_implementador`, `logs_tester`, `logs_revisor` y `logs_analista` con su `.gitkeep`.
8. **Un plan `completado` es inmutable.** Cualquier cambio posterior se planifica en un plan nuevo que lo referencia.

## Errores típicos

- Meter varias funcionalidades independientes en una sola tarea "para no crear muchas specs".
- Crear tareas sin spec o specs que no se corresponden con el número de tarea.
- Escribir criterios de aceptación que dependen de otra tarea sin declarar la dependencia.
- Empezar la ejecución con el plan aún en `pendiente de aprobación`.
- Abrir un segundo plan mientras el primero sigue `en curso`.
- Dejar tareas de tests para el final sin cubrir los criterios de cada tarea durante la ejecución.

## Criterios de calidad

- Cada `T00X` tiene fila en `plan.md` con tarea, subagente, enlace a spec y criterio de aceptación.
- Cada fila de la tabla de tareas apunta a una spec existente y a un archivo con nombre correlativo.
- Las dependencias entre tareas están declaradas y el orden no tiene ciclos.
- Los riesgos relevantes tienen mitigación o tarea de validación asociada.
- El plan cabe en ~150 líneas; si crece, se divide en planes.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
