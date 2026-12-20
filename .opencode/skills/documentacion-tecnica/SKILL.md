---
name: documentacion-tecnica
description: Escribe y mantiene documentación técnica del proyecto en español (guías de instalación, uso y API en menos de 150 líneas, con índice, enlaces relativos y ejemplos); úsala al crear o actualizar documentos de docs/.
---

# Documentación técnica

## Objetivo

Redactar y mantener documentos claros, breves y verificables para AI Agency Office: guías de instalación, uso y API, documentación de módulos y notas técnicas, sin duplicar lo que ya está en otros archivos.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/estructura-guias.md](references/estructura-guias.md) | Antes de escribir una guía nueva: estructura, índice, enlaces relativos, ejemplos, uso de capturas o diagramas. |
| [references/mantenimiento.md](references/mantenimiento.md) | Al cambiar código, rutas, comandos o endpoints: qué actualizar, cómo evitar duplicados y cómo separar documentación de usuario y técnica. |

## Reglas generales

- Idioma: español. Nombres de interfaz, mensajes de error visibles y textos de ejemplo de la UI se citan tal cual en catalán; identificadores y código en inglés.
- Extensión máxima: menos de 150 líneas por documento. Si crece, se divide en archivos enlazados desde un índice.
- Cada documento empieza por un título claro y un párrafo de objetivo; después el contenido. Sin relleno ni introducciones genéricas.
- Enlaces relativos entre documentos (`[texto](ruta/archivo.md)`); nunca rutas absolutas de la máquina ni `localhost` salvo en ejemplos de comando marcados como tales.
- Ejemplos copiables y reales: comandos, peticiones y respuestas verificados contra el código; sin secretos, tokens ni valores reales de `.env`.
- Datos volátiles o extensos (stack, convenciones, permisos) se enlazan al documento que es fuente de verdad, no se copian.
- Documentación de usuario (qué hace y cómo se usa) separada de la técnica (arquitectura, API, base de datos); se enlazan entre sí.
- Al cambiar el código se actualiza su documentación en el mismo cambio.
- Estructura del proyecto: `AGENTS.md` (índice), `docs/informacion_proyecto/` (base y módulos), `docs/planes/NNN-nombre/` (plan, specs, logs).

## Errores típicos

- Copiar bloques enteros de `AGENTS.md`, `stack.md` o de una spec en una guía nueva.
- Dejar documentos que crecen sin límite hasta convertirse en manuales de 400 líneas.
- Enlaces a rutas locales, a `http://localhost:...` como enlace clicable o a archivos renombrados.
- Mezclar en el mismo archivo pasos para el usuario final con detalles de implementación.
- Capturas desactualizadas o decorativas sin texto alternativo.
- Actualizar la doc "cuando haya tiempo" y dejarla en desacuerdo con el código.

## Criterios de calidad

- [ ] Cada documento tiene menos de 150 líneas, título y objetivo explícito.
- [ ] Los enlaces relativos resuelven a archivos existentes y el índice está completo.
- [ ] Los ejemplos se pueden copiar y ejecutar; no exponen secretos ni datos personales.
- [ ] No duplica contenido de otros documentos; enlaza a la fuente.
- [ ] Usuario y técnica están separados y la doc coincide con el código actual.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
