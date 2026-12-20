---
name: arquitectura-express-modular
description: Estructura y reglas de los módulos backend de Express 5 con capas model, repository, service, controller y routes, más validación y errores centralizados; úsala al crear o modificar cualquier módulo de src/server/modules.
---

# Arquitectura Express modular

## Objetivo

Mantener cada módulo backend en `src/server/modules/<modulo>/` con cinco capas de responsabilidad única, JavaScript ESM (sin TypeScript) y sintaxis `codigo-biel`. La interfaz solo habla con el backend y el backend valida toda entrada.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/estructura-capas.md](references/estructura-capas.md) | Al repartir responsabilidades, inyectar dependencias o decidir dónde va un cambio. |
| [references/errores-validacion.md](references/errores-validacion.md) | Al lanzar errores HTTP, validar `req.body`/`req.params` o tocar el middleware de errores. |
| [references/ejemplo-modulo.md](references/ejemplo-modulo.md) | Al crear un módulo nuevo desde cero o comparar la estructura completa. |

## Reglas generales

- Flujo fijo: `routes` → `controller` → `service` → `repository` → `model`. Nunca saltar capas ni invertir el sentido.
- Dependencias por parámetro: `repository(pool)`, `service(repository, bus)`, `controller(service)`, `routes(controller)`. Sin imports directos del pool dentro de repository/service.
- Un módulo expone su cableado en una función (por ejemplo `createNotesModule(pool, bus)`); `app.js` solo monta routers.
- `model`: constantes, estados y validación pura. Sin SQL ni `req`/`res`.
- `repository`: solo SQL parametrizado (`$1`, `$2`). Sin reglas de negocio.
- `service`: lógica de negocio, lanza `HttpError`, emite eventos a través del `bus` inyectado.
- `controller`: lee `req`, llama al service y responde JSON. Sin SQL ni decisiones de negocio.
- `routes`: solo rutas y middleware de Express. Sin lógica.
- Errores controlados con `HttpError` y capturados por el middleware central; mensajes visibles en catalán, identificadores y nombres en inglés, comentarios en español.
- Secretos y configuración salen de variables de entorno mediante `config/env.js`.
- Todo el código cumple `codigo-biel`: `function nombre()`, bucles `for`, sin `.find`, sin spread, sin `forEach`, sin arrow functions.

## Errores típicos

- Escribir SQL en el controller o en el service.
- Instanciar el pool dentro de un repository (impide inyectar un `client` de transacción en tests).
- Devolver `res.status(500)` a mano en cada controller en lugar de lanzar `HttpError`.
- Validar solo en el frontend o confiar en campos no comprobados.
- Usar `res.send(error.stack)` o devolver el mensaje de PostgreSQL al cliente.
- Importar `pool.js` desde varios módulos y crear dependencias circulares.

## Criterios de calidad

- Cada archivo tiene una sola responsabilidad y se puede testear el service con un repository falso pasado por parámetro.
- Toda entrada externa (`body`, `params`, `query`) se valida antes de llegar al repository.
- Las respuestas de error tienen forma uniforme `{ error: { code, message, fields? } }` y mensajes en catalán.
- El middleware de errores es el único que formatea fallos; los controllers no contienen `try/catch`.
- Los archivos nuevos respetan los nombres de la estructura del proyecto y no introducen abstracciones no pedidas.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
