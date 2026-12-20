---
name: gestion-estado-logs
description: Mantiene los logs por rol con el formato exacto de workflow.md (numeración, cabecera, secciones y ~150 líneas) y actualiza los estados de plan y tarea hasta el cierre; úsala al terminar cualquier tarea o al hacer seguimiento de un plan.
---

# Gestión de estado y logs

## Objetivo

Dejar constancia fiable de lo que hizo cada rol y mantener el estado del plan y de sus tareas al día, de modo que el orquestador pueda decidir sin releer código y que el cierre sea auditable.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/formato-log.md](references/formato-log.md) | Antes de escribir o revisar cualquier log de rol: cabecera, secciones, numeración y ejemplo. |
| [references/estados-y-cierre.md](references/estados-y-cierre.md) | Al cambiar el estado de una tarea o del plan, al reabrir o bloquear, y en la lista de cierre. |

## Reglas generales

1. **Cada rol escribe su propio log al terminar** su tarea o fase; nunca reescribes el log de otro rol.
2. **Un log por intervención:** si el mismo rol vuelve a intervenir sobre la misma tarea (otro intento, otra revisión), va en un archivo nuevo con el número siguiente.
3. **Carpetas y numeración las fija el bootstrap:** `docs/planes/NNN-nombre/logs/logs_<rol>/`, secuencia por rol dentro del plan empezando en `001`. No reutilices ni renumeres logs existentes.
4. **Formato idéntico para todos los roles** (ver referencia): cabecera y cinco secciones, con `Resultado` expresado como criterio de aceptación cumplido o no cumplido y su motivo.
5. **Log breve:** máximo ~150 líneas; sin volcar diffs, salidas completas ni código. La evidencia se resume y, si hace falta, se dice cómo reproducirla.
6. **Idioma:** logs en español (según `docs/informacion_proyecto/proyecto.md`).
7. **Solo el orquestador cambia estados** de plan y tareas (salvo la anotación inicial de un plan en bootstrap). Los subagentes informan en su log, no editan `plan.md`.
8. **Un plan `completado` no se modifica:** ni `plan.md`, ni specs, ni logs. Los cambios posteriores van en un plan nuevo que lo referencia.
9. **Los estados reflejan evidencia**, no deseos: una tarea no está `hecha` hasta que su criterio se cumple y la revisión, si aplica, es favorable.

## Errores típicos

- Log sin la cabecera completa (falta intento, tarea o fecha) o con secciones renombradas.
- Logs de 400 líneas con salidas de consola pegadas.
- Escribir "Resultado: OK" sin decir si el criterio se cumple y por qué.
- Marcar `hecha` una tarea cuyo test no pasa o cuya revisión está pendiente.
- Dos planes `en curso` a la vez o plan editado después de `completado`.
- Cambiar el estado sin dejar log del orquestador que lo justifique.

## Criterios de calidad

- Existe un log del rol correspondiente por cada intervención, con nombre correlativo correcto.
- Cada log tiene cabecera y las cinco secciones obligatorias; `Archivos` usa `creado | modificado | leído: ruta`.
- Los estados en `plan.md` coinciden con lo que dicen los logs.
- El cierre sigue la lista de verificación y la CI estaba en verde antes de completar el plan.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
