---
name: integraciones-automatizaciones
description: Integra APIs externas, webhooks y automatizaciones en el backend Node.js 24 con fetch y timeout, firma verificada, idempotencia, reintentos con backoff y procesamiento asíncrono; úsala al conectar servicios de terceros o implementar tareas programadas.
---

# Integraciones y automatizaciones

## Objetivo

Conectar el backend con servicios externos y eventos entrantes de forma segura, trazable y tolerante a fallos, sin bloquear la petición del usuario ni duplicar efectos secundarios.

## Cuándo usar

- Al llamar a una API de terceros desde el servidor (CRM, correo, pagos, almacenamiento, IA).
- Al recibir webhooks con firma o implementar tareas programadas y colas de trabajo.
- Al revisar reintentos, deduplicación, timeouts, logs de eventos o pruebas de integración.

## Referencias

- [apis-webhooks.md](references/apis-webhooks.md) — patrón de llamada saliente con `fetch`, validación de respuesta y recepción firmada de webhooks. Consultar al escribir el cliente o el endpoint entrante.
- [reintentos-idempotencia.md](references/reintentos-idempotencia.md) — política de reintentos, backoff, claves de idempotencia, worker y registro de eventos. Consultar al definir resiliencia o procesamiento asíncrono.

## Reglas generales

- Usar `fetch` nativo de Node 24 con `AbortSignal.timeout(ms)`; ninguna llamada externa queda sin timeout. No añadir otra librería HTTP sin justificación.
- La URL base y credenciales salen de variables de entorno validadas al arrancar. No construir destinos con URLs arbitrarias del usuario (SSRF).
- Tratar la respuesta del proveedor como entrada no confiable: comprobar `response.ok`, tipo de contenido y forma de los campos antes de usarla.
- Los secretos viajan en cabeceras desde `process.env`; nunca aparecen en frontend, URLs, logs, errores visibles ni tests versionados.
- Webhooks: verificar firma sobre el cuerpo crudo con comparación de tiempo constante, rechazar firma inválida y validar tamaño, formato e identificador del evento.
- Idempotencia obligatoria: registrar el `event_id` entrante con restricción única `(provider, event_id)` y usar clave de idempotencia en salidas que puedan reintentarse.
- Responder rápido al webhook (200/202) solo tras verificar y persistir el evento; el trabajo pesado se procesa en un worker o cola respaldada por PostgreSQL.
- Reintentar solo fallos transitorios (red, timeout, 408, 429, 5xx) con backoff exponencial y jitter, máximo de intentos y respeto de `Retry-After`.
- No reintentar errores de validación o autorización (400, 401, 403, 404, 409, 422). Tras agotar intentos, dejar el evento en estado fallido/dead-letter con causa saneada.
- Registrar cada evento y intento con proveedor, id, estado, intentos, próxima fecha y error saneado; sin tokens ni cargas sensibles.
- Las pruebas nunca llaman a servicios reales: simulan `fetch` y firman con secretos de prueba. Respetar `codigo-biel` y los prefijos `TXXX-`/`INT-NNN-`.

## Flujo de trabajo

1. Leer la spec y el contrato del proveedor: autenticación, límites, códigos de error, formato de firma e idempotencia.
2. Definir variables de entorno, URL permitida y validación de la configuración al arrancar.
3. Implementar el cliente saliente con timeout, validación de respuesta y clasificación de errores.
4. Implementar el webhook: cuerpo crudo, firma, validación, deduplicación y respuesta rápida.
5. Añadir el worker/outbox con reintentos, bloqueo, estados y observabilidad.
6. Escribir pruebas con mocks para éxito, error transitorio, error permanente, timeout, firma inválida y evento duplicado.
7. Ejecutar `npm run test:backend` y documentar configuración y comportamiento en la spec/log.

## Errores típicos

- Llamar a `fetch` sin timeout o dentro del manejador del webhook esperando al tercero.
- Firmar o verificar el JSON re-serializado en vez del cuerpo crudo recibido.
- Comparar firmas con `===` en lugar de comparación de tiempo constante.
- Procesar dos veces el mismo webhook porque no hay restricción única o se comprueba antes de insertar sin transacción.
- Reintentar un 400/401 indefinidamente o no poner límite de intentos.
- Generar una clave de idempotencia nueva en cada reintento.
- Guardar tokens o payloads personales completos en logs y tablas sin necesidad.

## Criterios de calidad

- Ninguna petición externa ni job queda sin timeout, límite de intentos y registro de resultado.
- Un webhook duplicado no repite efectos y uno inválido no crea registros.
- La petición principal responde rápido aunque el proveedor esté lento o caído.
- Los reintentos solo ocurren en fallos transitorios y de forma idempotente.
- Las pruebas cubren los caminos de fallo sin red real ni esperas de reloj reales.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
