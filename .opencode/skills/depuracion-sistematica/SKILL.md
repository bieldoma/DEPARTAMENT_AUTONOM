---
name: depuracion-sistematica
description: Diagnóstico de tareas bloqueadas tras dos intentos fallidos mediante evidencia, hipótesis y causa raíz, y redacción de una propuesta concreta con archivos, riesgo y posible cambio de spec; úsala como analista o al destrabar una tarea reincidente.
---

# Depuración sistemática

## Objetivo

Cuando una tarea ha fallado dos veces, encontrar la causa raíz a partir de evidencia (logs, spec, mensajes de error) y entregar al orquestador y al implementador una propuesta concreta, verificable y con riesgo explícito. El analista no escribe código ni ejecuta comandos de escritura.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/metodo-causa-raiz.md](references/metodo-causa-raiz.md) | Al recopilar evidencia, formular hipótesis y separar síntoma de causa raíz. |
| [references/propuesta-riesgo.md](references/propuesta-riesgo.md) | Al redactar la propuesta para el implementador, valorar el riesgo o decidir si la spec debe cambiar. |

## Reglas generales

- Entras solo tras dos intentos fallidos de la misma tarea o cuando el orquestador lo pide expresamente.
- Fuentes principales: spec de la tarea, logs de los intentos (implementador, tester, revisor), mensaje de error exacto, salida de tests y encargo del orquestador.
- Si tu rol es analista, no lees código de producción para diagnosticar: parte de logs, spec y mensajes de error. Si el prompt del rol permite leer solo el fragmento directamente implicado, limítate a ese fragmento y decláralo en el log.
- No inventes causas. Si la evidencia no permite determinarla, dilo, explica qué dato falta y cómo obtenerlo.
- Separa siempre síntoma (qué se observa) de causa (por qué ocurre) y de solución (qué cambiar).
- No escribes código de producción ni modificas docs fuera de tu log permitido; no haces commits.
- La propuesta no pega código completo: indica archivos, función y cambio a alto nivel, en pasos ordenados.
- La documentación y el log del analista van en español; los errores visibles de la app en catalán; identificadores en inglés.
- Si la spec es contradictoria o imposible de cumplir, se señala y decide el usuario, no el implementador ni el analista.

## Errores típicos

- Proponer un parche antes de identificar la causa.
- Asumir que el test está mal o que el implementador "se equivocó" sin evidencia.
- Leer todo el repositorio y perder el foco en el fallo concreto.
- Escribir una propuesta vaga ("revisar la validación") sin archivos ni verificación.
- Cambiar el alcance o la spec por conveniencia.
- Declarar riesgo "ninguno" en cambios de esquema, contratos de API o autenticación.

## Criterios de calidad

- Cada afirmación de la causa está respaldada por una cita de log, error o requisito de la spec.
- La propuesta permite al implementador empezar sin adivinar, con pasos numerados y archivos probables.
- Incluye cómo verificar la corrección (test con prefijo `TXXX-` o `INT-NNN-`, comando, resultado esperado).
- El log sigue el formato de `workflow.md` y el resumen al orquestador ocupa pocas líneas: causa, propuesta y si debe cambiar la spec.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
