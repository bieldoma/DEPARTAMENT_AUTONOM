---
name: requisitos-funcionales-tecnicos
description: Convierte la investigación de mercado y lo acordado con el propietario en requisitos funcionales y no funcionales verificables, priorizados con MoSCoW y trazados a tareas y tests; úsala antes de redactar el plan o las specs de un encargo.
---

# Requisitos funcionales y técnicos

## Objetivo

Pasar de hallazgos y deseos a una lista cerrada de requisitos comprobables (RF y RNF), priorizados y trazables a las tareas del plan y a los tests, de modo que cada requisito se pueda verificar y nada quede sin dueño.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/funcionales-tecnicos.md](references/funcionales-tecnicos.md) | Al redactar y priorizar requisitos funcionales y no funcionales y sus criterios de aceptación. |
| [references/trazabilidad.md](references/trazabilidad.md) | Al construir y revisar la matriz requisito → tarea → test. |

## Reglas generales

1. **Cada requisito tiene un identificador estable:** `RF-001`, `RF-002`… para funcionales; `RNF-001`, `RNF-002`… para no funcionales. No se reutiliza un ID ni se renombra tras aprobado.
2. **Un requisito es atómico:** una sola capacidad o restricción. Si lleva "y" que une dos comportamientos, se parte.
3. **El requisito describe qué, no cómo.** La solución técnica (endpoints, tablas, frameworks) va en la spec; el requisito describe comportamiento observable.
4. **Todo requisito es verificable:** lleva al menos un criterio de aceptación observable y una forma de comprobarlo. Adjetivos sin umbral ("rápido", "fácil", "seguro") no son requisitos.
5. **RNF con métrica y condición:** siempre con valor medible y contexto ("en local con 50 proyectos", "con la CI en verde").
6. **Priorización MoSCoW obligatoria** (Must / Should / Could / Won't) y justificada en los extremos: todo Must es imprescindible para el objetivo; Won't queda explícitamente fuera de alcance.
7. **Trazabilidad completa:** cada requisito aprobado enlaza a una o más tareas del plan y a uno o más tests (o verificación manual justificada); cada tarea debe responder a algún requisito.
8. **Nada entra en requisitos sin respaldo:** viene del informe de mercado, del encargo del propietario o de una aprobación explícita. Lo dudoso se marca `[Hipótesis]` o `Won't`.
9. **Idioma:** requisitos y documentación en español; textos visibles de la interfaz en catalán; identificadores de código en inglés.

## Errores típicos

- Requisitos que son tareas ("crear la tabla projects") o soluciones técnicas encubiertas.
- RNF sin número ("la app debe ser rápida").
- Lista de RF sin prioridades o con todo en Must.
- Requisito sin criterio de aceptación o con criterio no observable.
- Matriz de trazabilidad con requisitos huérfanos de test o tareas sin requisito.
- Cambiar el alcance durante la redacción sin el ok del propietario.

## Criterios de calidad

- Todos los requisitos tienen ID, descripción atómica, criterio(s) de aceptación, prioridad MoSCoW y verificación.
- Los RNF incluyen métrica y condición de medida.
- La matriz requisito → tarea → test no tiene huecos en Must/Should ni tareas huérfanas.
- Lo que queda fuera aparece como Won't o como `[Hipótesis]` con qué lo validaría.
- Un tester podría escribir pruebas directamente desde los criterios de aceptación.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
