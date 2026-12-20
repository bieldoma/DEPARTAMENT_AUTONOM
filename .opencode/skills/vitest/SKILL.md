---
name: vitest
description: Escribe y ejecuta pruebas backend con Vitest 4 contra PostgreSQL real, aisladas y con mocks solo en servicios externos; úsala al crear, revisar o diagnosticar tests de tareas e integración.
---

# Vitest

## Objetivo

Validar el comportamiento del backend Node.js 24 con Vitest 4 en JavaScript ESM, sin TypeScript, manteniendo PostgreSQL 17 como persistencia real y los tests rápidos, deterministas y legibles.

## Cuándo usar

- Al implementar una tarea de backend que requiera tests `TXXX-`.
- Al cubrir un flujo entre módulos o capas con tests `INT-NNN-`.
- Al revisar por qué falla `npm run test:backend` o al añadir cobertura para un bug corregido.

## Referencias

- [estructura-tests.md](references/estructura-tests.md) — organización en `tests/backend`, nombres, datos y limpieza en PostgreSQL, aserciones y ejemplo base. Consultar antes de crear un archivo de test.
- [mocks-ejecucion.md](references/mocks-ejecucion.md) — mocks de servicios externos, temporizadores, ejecución y diagnóstico de fallos. Consultar al simular dependencias o interpretar un fallo.

## Reglas generales

- JavaScript ESM con `import`; los módulos de Node llevan prefijo `node:`.
- Prohibidos `.find`, spread (`...`), `forEach` y funciones flecha. Usar `function` y bucles `for` clásicos, también en callbacks de Vitest.
- Cada test lleva al inicio de su título el prefijo `TXXX-` (tarea) o `INT-NNN-` (integración); no duplicar el prefijo en `describe` e `it` a la vez.
- Un test comprueba una conducta observable y falla por una sola razón; incluye el camino feliz, validaciones y errores relevantes de la spec.
- No mockear la lógica bajo prueba ni simular PostgreSQL en tests de integración: los datos reales se preparan y se limpian por test.
- Los mocks se reservan para servicios externos, relojes y fallos de red; se restauran tras cada test.
- Cada test deja la base como la encontró, usa datos únicos y no depende del orden ni de otro test.
- Ejecutar `npm run test:backend` desde la raíz. La CI debe quedar verde antes de dar la tarea por terminada.
- Si un test falla por un bug de aplicación, no modificar el código de aplicación desde el rol tester: reportar archivo, función, pasos y evidencia.

## Flujo de trabajo

1. Leer la spec, los criterios de aceptación y la implementación tocada.
2. Listar conductas observables y casos límite; descartar los que no pertenezcan a la tarea.
3. Elegir test unitario o de integración y crear el archivo según la convención del proyecto.
4. Preparar datos únicos, ejecutar la acción y afirmar resultados concretos.
5. Limpiar datos en `afterEach` aunque la aserción falle.
6. Ejecutar `npm run test:backend` y revisar los primeros fallos, no solo el resumen final.
7. Si el fallo es del test, corregir el test; si es del producto, documentar evidencia y devolverlo.

## Errores típicos

- Escribir callbacks con flecha, `forEach` o spread en los datos de prueba; rompe las reglas obligatorias del proyecto.
- Tests que comparten filas, cookies o estado global y pasan solo en orden.
- Truncar tablas compartidas durante tests paralelos y borrar datos de otros tests.
- Mockear el repositorio o la consulta SQL que se quiere validar.
- Aserciones vagas como `expect(result).toBeTruthy()` cuando se puede comprobar el valor y el estado.
- Ocultar fallos con tests omitidos, `try/catch` que traga errores o esperas fijas.
- Añadir tests de funcionalidades no pedidas para "mejorar cobertura".

## Criterios de calidad

- Todos los títulos de test siguen el prefijo `TXXX-` o `INT-NNN-`.
- Cada criterio de aceptación relevante tiene al menos un test que fallaría si se rompe.
- Los datos y su limpieza son explícitos, únicos y tolerantes a fallos previos.
- Los mocks son mínimos y la lógica bajo prueba se ejecuta de verdad.
- `npm run test:backend` pasa completo y cualquier fallo se reporta con evidencia reproducible.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
