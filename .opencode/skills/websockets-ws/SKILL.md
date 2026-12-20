---
name: websockets-ws
description: Servidor y cliente WebSocket con la librería ws en src/server/realtime y src/client: autenticación, catálogo de eventos, salas, latido y reconexión con backoff; úsala al tocar eventos en tiempo real.
---

# WebSockets con ws

## Objetivo

Implementar comunicación en tiempo real entre backend y frontend con `ws` en Node.js y `WebSocket` nativo en el navegador, sin estado de negocio dentro del socket, validando cada mensaje y con reconexión limpia.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/servidor-eventos.md](references/servidor-eventos.md) | Al definir eventos, autenticar conexiones, validar mensajes, hacer broadcast por salas o configurar ping/pong. |
| [references/cliente-reconexion.md](references/cliente-reconexion.md) | Al implementar el cliente en `src/client/services/ws.js`, el composable o la reconexión. |

## Reglas generales

- Servidor en `src/server/realtime/`: `bus.js` (EventEmitter interno) y `ws.js` (servidor WebSocket sobre el mismo HTTP server).
- El bus solo transporta eventos; el backend emite en el service y `ws.js` traduce a mensajes del catálogo.
- Catálogo único de nombres y forma de payload en `src/shared/events.js`; backend y frontend importan de ahí. No inventes strings sueltos.
- Autentica en el handshake mediante cookie de sesión o en el primer mensaje `auth`; rechaza con código 1008 si falta o no es válido.
- Valida todo mensaje entrante: JSON parseado en `try/catch`, tipo permitido por el catálogo, tamaño máximo y campos esperados. Un mensaje inválido se ignora o cierra con 1008; nunca rompe el proceso.
- Salas por recurso (`project:<id>`, `user:<id>`): suscribe solo tras comprobar permisos y haz broadcast solo a la sala.
- Latido ping/pong cada 30 s; termina conexiones muertas.
- No guardes estado de negocio en el socket: la fuente de verdad es PostgreSQL y las tiendas Pinia.
- Cumple `codigo-biel` también aquí: imports con `node:` cuando aplique, `function nombre() {}`, bucles `for`, sin arrows, sin spread, sin `forEach`, sin `.find`.

## Errores típicos

- Recorrer `wss.clients` con `forEach` y flecha.
- Hacer `JSON.parse` sin `try/catch` en `onmessage`.
- Emitir el objeto de fila completo de SQL con datos internos en el payload.
- Difundir a todos los clientes cuando el evento es de un solo proyecto o usuario.
- Crear un `WebSocketServer` nuevo por cada módulo.
- No limpiar el `setInterval` del latido al cerrar.

## Criterios de calidad

- El catálogo de eventos está documentado con nombre, dirección y payload; los tests de realtime cubren conexión, mensaje válido, mensaje inválido y cierre.
- Autenticación rechazada no deja la conexión abierta ni registra al cliente en salas.
- El cliente reconecta con backoff y jitter, y deja de hacerlo tras un cierre intencional.
- Al desconectar un cliente, el servidor lo elimina de las salas y libera temporizadores.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
