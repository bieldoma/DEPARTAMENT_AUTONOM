---
name: especificaciones-tecnicas
description: Redacta specs de tarea autocontenidas y verificables con la estructura fijada, contratos de API/eventos/BD y criterios comprobables; úsala al crear o revisar archivos en docs/planes/NNN-nombre/specs/.
---

# Especificaciones técnicas

## Objetivo

Escribir la spec de una tarea (`docs/planes/NNN-nombre/specs/NNN_nombre.md`) de forma que un subagente que **no lee las specs de otras tareas** pueda implementarla o probarla sin ambigüedad, y que el revisor pueda decidir si cumple o no.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/estructura-spec.md](references/estructura-spec.md) | Para usar la cabecera, el orden de secciones y la plantilla exacta de una spec. |
| [references/contratos-verificacion.md](references/contratos-verificacion.md) | Cuando la tarea toque API, eventos WebSocket, esquema PostgreSQL o haya que convertir un criterio en algo comprobable. |

## Reglas generales

1. **Una spec = una tarea.** El número de archivo coincide con la tarea (`T001` → `001_<nombre>.md`), en minúsculas con guiones.
2. **Autocontenida:** incluye lo que el subagente necesita saber; enlaza la documentación base (`docs/informacion_proyecto/`, `docs/plan.md`) en vez de copiarla.
3. **Sin ampliar alcance:** la spec concreta lo aprobado en `plan.md`; una necesidad nueva se comunica al orquestador/usuario, no se cuela en la spec.
4. **Idioma:** documento en español; nombres de código, rutas y campos en inglés; textos visibles de la interfaz y errores visibles en catalán.
5. **Criterios verificables:** cada criterio de aceptación debe poder comprobarse por test o por observación concreta; nada de "correctamente" o "adecuadamente".
6. **Contratos explícitos:** si la tarea expone o consume API, eventos o BD, la spec fija nombres, formas, errores y validación. Lo que no se fija, el implementador lo improvisa.
7. **Límites claros:** di qué no debe hacer el subagente (p. ej. "No escribir tests" cuando la tarea es solo de código; "No modificar código de la aplicación" en tareas de tester o revisor).
8. **Extensión:** lo normal es 60–150 líneas. Si crece, probablemente la tarea está mal troceada.
9. **No se modifican specs de un plan aprobado** sin el ok del usuario; si el analista detecta que la spec es incorrecta o imposible, se comunica al usuario.

## Errores típicos

- Spec que dice "implementar el módulo de proyectos" sin objetivo, archivos ni contratos.
- Criterios de aceptación copiados del plan sin detalle o con adjetivos no comprobables.
- Cabecera sin tarea, plan o subagente.
- Mezclar dos tareas en una spec o dejar una tarea sin spec.
- Que la spec dependa de otra spec que el subagente no va a leer.
- Omitir la respuesta de error en un endpoint o el caso inválido de un formulario.
- Incluir el código completo de la solución en lugar de contratos y reglas.

## Criterios de calidad

- La cabecera identifica plan, tarea y subagente.
- Están todas las secciones de la estructura; las que no aplican se justifican o se omiten de forma explícita.
- Cada criterio de aceptación es observable y no deja margen a interpretación.
- Si hay API/eventos/BD, los contratos indican entrada, salida, errores y validación.
- Un implementador sin contexto adicional podría ejecutar la tarea y un revisor podría verificar el resultado con la spec en la mano.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
