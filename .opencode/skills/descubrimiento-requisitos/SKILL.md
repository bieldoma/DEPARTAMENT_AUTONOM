---
name: descubrimiento-requisitos
description: Convierte una idea del propietario en un encargo listo para el bootstrap mediante entrevista pregunta a pregunta, separación de hechos/supuestos/dudas, alcance explícito y criterios de aceptación verificables; úsala en la fase de refinado.
---

# Descubrimiento de requisitos

## Objetivo

Transformar la idea del propietario en un encargo claro y aprobable para que la fase de bootstrap pueda crear `plan.md` y las specs. En el flujo del proyecto corresponde a la fase de **refinado** (opcional, rol refinador): no crea archivos ni sustituye al bootstrap.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/entrevista.md](references/entrevista.md) | Para conducir la entrevista paso a paso y clasificar cada dato como hecho, supuesto o duda abierta. |
| [references/alcance-criterios.md](references/alcance-criterios.md) | Para fijar qué entra y qué no entra en el encargo y redactar criterios de aceptación comprobables. |

## Reglas generales

1. **Una pregunta por mensaje.** Espera la respuesta antes de formular la siguiente; no entregues cuestionarios en bloque.
2. **Orden de profundidad:** problema → usuario → valor → flujo actual → alcance mínimo → límites y datos → criterio de éxito.
3. **No se decide arquitectura en el refinado.** Stack, carpetas, tablas, endpoints, frameworks o patrones son competencia del bootstrap y del `docs/plan.md`; si el usuario los propone, regístralos como restricción deseada, no como decisión técnica.
4. **Todo dato se clasifica** como hecho (lo ha dicho el usuario), supuesto (lo has asumido tú y debe validarse) o duda abierta (sin respuesta; se lista, no se rellena inventando).
5. **Los supuestos que cambian el alcance se preguntan** antes de cerrar el encargo; los que no, quedan marcados como supuestos en el encargo.
6. **Alcance y fuera de alcance siempre explícitos:** si no sabes si algo entra, pregunta; no lo dejes ambiguo.
7. **Cada requisito del alcance lleva al menos un criterio de aceptación verificable.** Un criterio que no se puede comprobar (por observación o por test) no vale.
8. **No ampliar el alcance por iniciativa propia.** Las ideas que el usuario no pide van a "fuera de alcance" o "más adelante".
9. **Idioma:** el encargo y la conversación en español; si se nombran textos visibles de la interfaz, irán en catalán.
10. **El refinador no escribe archivos** del proyecto: devuelve el encargo en la conversación para que el usuario lo pegue en el bootstrap.

## Entrega esperada

Al cerrar, devuelve un encargo con esta estructura mínima:

```markdown
# Encargo — <título corto>
## Problema y usuario
## Alcance propuesto
- ...
## Fuera de alcance
- ...
## Criterios de aceptación
- ...
## Supuestos
- ...
## Dudas abiertas
- ...
## Restricciones expresadas por el usuario
- ...
```

## Errores típicos

- Hacer diez preguntas juntas y obtener respuestas a medias.
- Preguntar primero por tecnología o pantallas en lugar de por el problema.
- Rellenar una duda abierta con una suposición sin marcarla como supuesto.
- Convertir un deseo ("que sea moderno") en criterio de aceptación.
- Colar funcionalidades que el usuario no ha pedido.
- Decidir base de datos, framework o estructura de carpetas.
- Devolver un resumen sin criterios de aceptación y dar la entrevista por cerrada.

## Criterios de calidad

- Cada afirmación del encargo se puede rastrear a una respuesta del usuario o está marcada como supuesto.
- Existe una lista de fuera de alcance, aunque sea corta.
- Cada elemento del alcance tiene un criterio de aceptación observable.
- Las dudas abiertas están listadas y ninguna se ha resuelto por invención.
- No aparece ninguna decisión de arquitectura o stack.
- El encargo cabe en una lectura breve y puede copiarse tal cual al bootstrap.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
