---
name: playwright-e2e
description: Diseña y ejecuta pruebas E2E con Playwright 1.5x en tests/e2e sobre la interfaz real en catalán, con localizadores accesibles, esperas automáticas y uso de Playwright MCP solo por el tester; úsala al validar flujos de usuario.
---

# Playwright E2E

## Objetivo

Validar flujos completos en un navegador real con Playwright 1.5x, JavaScript ESM, interfaz en catalán y pruebas estables, repetibles e independientes de la implementación visual.

## Cuándo usar

- Al escribir o revisar pruebas en `tests/e2e`.
- Al convertir una verificación manual con Playwright MCP en una prueba versionada.
- Al diagnosticar un E2E inestable o preparar evidencia de un flujo de aceptación.

## Referencias

- [tests-e2e.md](references/tests-e2e.md) — estructura de archivos, localizadores, esperas, autenticación, datos y ejecución. Consultar al crear o corregir una prueba E2E.
- [playwright-mcp.md](references/playwright-mcp.md) — uso interactivo por el tester, pasos, evidencias y reporte de fallos. Consultar antes de navegar o dejar constancia de una verificación.

## Reglas generales

- JavaScript ESM; respetar las reglas de `codigo-biel`: callbacks con `function`, bucles `for`, sin funciones flecha, spread, `forEach` ni `.find`.
- Las pruebas viven en `tests/e2e`; cada título empieza por `TXXX-` (tarea) o `INT-NNN-` (integración).
- El tester no modifica código de la aplicación para hacer pasar una prueba: reporta el fallo con pasos, valores esperados/observados y evidencia.
- Localizar por rol, etiqueta o texto visible en catalán (`getByRole`, `getByLabel`, `getByText`). Evitar CSS, XPath, índices y clases; usar atributos de prueba solo si ya existen y no hay alternativa accesible.
- Usar acciones y aserciones autoesperadas de Playwright (`await expect(...)`). Prohibidas las esperas fijas como `waitForTimeout` y los sondeos manuales.
- Cada test es independiente: crea datos únicos, los limpia al acabar y no depende del orden ni de otro test.
- La autenticación se prepara con el mecanismo del proyecto (`storageState`, proyecto de setup o fixture); no se versionan cookies, tokens ni credenciales reales.
- Afirmar el texto y los errores visibles en catalán, no solo el estado interno o una URL.
- Playwright MCP es exclusivo del rol tester. Toda verificación con MCP deja URL, pasos y resultado comprobado en el log.
- Ejecutar `npm run test:e2e` desde la raíz; la CI debe quedar verde. Un fallo intermitente se investiga, no se silencia.

## Flujo de trabajo

1. Leer la spec, los criterios de aceptación y el flujo visible que se debe demostrar.
2. Identificar localizadores accesibles estables y datos de prueba necesarios.
3. Preparar autenticación y estado inicial sin compartir sesión mutable entre tests.
4. Escribir la prueba y sus aserciones web-first; incluir estados de error y carga relevantes.
5. Ejecutar `npm run test:e2e` y revisar el primer fallo con su traza o captura.
6. Clasificar el fallo como prueba, producto o entorno y reportarlo con evidencia.
7. Si se usó Playwright MCP para explorar, registrar la comprobación y después reflejarla en la prueba si corresponde.

## Errores típicos

- Depender de selectores CSS, textos traducidos inestables o posiciones de lista.
- Dormir el test con `waitForTimeout` en vez de esperar el estado visible final.
- Reutilizar el mismo usuario o registro entre tests y provocar colisiones en paralelo.
- Iniciar sesión con cuentas reales o guardar cookies en git.
- Comprobar solo que no hay error de consola y no el resultado visible para el usuario.
- Corregir la aplicación desde el test o marcar como omitido un flujo que falla. Poner evidencia en el log, no solo "pasa".

## Criterios de calidad

- Cada criterio de aceptación de interfaz tiene una prueba con prefijo válido.
- Los localizadores se basan en cómo el usuario entiende la pantalla.
- No hay esperas arbitrarias ni estado compartido entre tests.
- La ejecución es estable en local y CI, con datos limpios al terminar.
- Toda verificación con Playwright MCP queda documentada con URL, pasos y resultado real.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
