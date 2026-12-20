---
name: revision-codigo
description: Revisa una tarea frente a su spec y criterios de aceptación verificando reglas JavaScript, seguridad, errores, accesibilidad y pruebas sin modificar código; úsala al actuar como revisor y emitir un veredicto con evidencia.
---

# Revisión de código

## Objetivo

Decidir con evidencia si el código de una tarea cumple su spec y está listo para integrarse, sin corregirlo ni ampliar su alcance. El revisor es independiente del implementador.

## Cuándo usar

- Al recibir una tarea implementada en su rama, commit o diff.
- Al volver a revisar tras una corrección solicitada.
- Antes de fusionar cambios de un plan o cerrar su revisión.

## Referencias

- [checklist-revision.md](references/checklist-revision.md) — comprobaciones concretas de alcance, reglas JavaScript, backend, frontend, tests y evidencia. Recorrerla en cada revisión.
- [veredicto-log.md](references/veredicto-log.md) — criterios de veredicto, formato de respuesta y entrada en el log del plan. Consultar antes de redactar el resultado.

## Reglas generales

- Leer primero la spec de la tarea, sus criterios de aceptación, el plan y las reglas del repositorio; después el diff completo y los archivos afectados.
- Revisar contra la spec, no contra preferencias personales. Un cambio de alcance no autorizado, una funcionalidad extra o un requisito incumplido es bloqueante.
- No editar código, tests, configuración ni estilos; no aplicar formateos ni commits. Solo se permite añadir la entrada de revisión al log indicado por el plan.
- Verificar `codigo-biel` en todo el JavaScript tocado, incluidos tests: ESM, imports `node:`, `function`, bucles `for`, sin flechas, spread, `forEach` ni `.find`, e identificadores en inglés con comentarios en español.
- Comprobar el comportamiento, no solo la presencia de código: validación de entradas, consultas parametrizadas, autorización, errores en catalán sin fugas, estados de interfaz y accesibilidad cuando aplique.
- Revisar seguridad en cada frontera de confianza: secretos fuera de código/git, sin XSS, sin inyección, sin datos internos en respuestas o logs.
- Exigir pruebas con prefijo `TXXX-` o `INT-NNN-`, aisladas, que cubran la aceptación y no mockear la lógica bajo prueba.
- Ejecutar o verificar la evidencia de `npm run test:backend`, `npm run test:e2e` si hay interfaz y la CI. Un fallo, test omitido sin justificación o CI roja es bloqueante.
- Cada hallazgo debe indicar archivo y línea, función o símbolo, comportamiento esperado y observado. Sin evidencia no hay bloqueante.
- Emitir solo uno de los tres veredictos definidos: `APROBADA`, `APROBADA CON NOTAS` o `RECHAZADA`.
- No copiar secretos, tokens, contraseñas ni datos personales en el veredicto o en el log.

## Flujo de trabajo

1. Identificar plan, tarea, spec, rama y commit; comprobar que el diff revisado es el correcto.
2. Contrastar cada criterio de aceptación con el código y los tests; detectar extras de alcance.
3. Recorrer la checklist en backend, frontend, seguridad y reglas JavaScript.
4. Ejecutar las pruebas o revisar la ejecución y la CI; leer los fallos reales, no asumir por el resumen.
5. Clasificar hallazgos en bloqueantes y notas no bloqueantes; descartar meras preferencias.
6. Redactar el veredicto con evidencia y registrarlo en el log del plan.
7. Si se rechaza, devolver cada bloqueante al implementador con la corrección esperada; no corregirlo el revisor.

## Errores típicos

- Aprobar con la CI en rojo o sin ejecutar/verificar los tests exigidos.
- Rechazar por estilo o preferencia no recogida en la spec o en las reglas del proyecto.
- Revisar solo el resumen del implementador o solo los tests, sin leer el diff completo.
- Aceptar infracciones de `codigo-biel` porque "funciona" o porque el archivo es antiguo.
- Pedir nuevas funcionalidades fuera del alcance de la tarea.
- Corregir directamente el código o hacer commit durante la revisión.
- Escribir "revisar validación" sin archivo, función, caso y resultado esperado.
- Dar por bueno un criterio no verificable sin dejar constancia del bloqueo.

## Criterios de calidad

- Cada criterio de aceptación queda verificado o señalado como bloqueante.
- Todo bloqueante es reproducible y apunta a archivo y función concretos.
- Las notas no bloqueantes están separadas de lo que impide aprobar.
- El veredicto es coherente con los hallazgos y con el estado real de tests y CI.
- El registro permite a otra persona entender qué se revisó y por qué se decidió así.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
