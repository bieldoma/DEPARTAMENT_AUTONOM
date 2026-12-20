# Cliente WebSocket con reconexión

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Objetivo del cliente

`src/client/services/ws.js` expone un cliente reutilizable que conecta, despacha eventos al manejador registrado, reconecta con backoff exponencial y se cierra limpiamente. El estado de la aplicación vive en Pinia, nunca en el socket. Un solo cliente por pestaña.

## Ejemplo base

```js
export function createRealtimeClient(url, getToken) {
  let socket = null;
  let attempt = 0;
  let reconnectTimer = null;
  let closedByUser = false;
  const handlers = {};

  function parseMessage(raw) {
    let message = null;
    try { message = JSON.parse(raw); } catch (parseError) { return null; }
    if (!message || typeof message.type !== 'string') { return null; }
    return message;
  }
  function open() {
    socket = new WebSocket(url);
    socket.onopen = onOpen;
    socket.onmessage = onRawMessage;
    socket.onclose = onClose;
  }
  function onOpen() {
    attempt = 0;
    const token = getToken();
    if (token) {
      // El token va en el primer mensaje, no en la URL, para que no quede en logs.
      socket.send(JSON.stringify({ type: 'auth', token }));
    }
  }
  function onRawMessage(event) {
    const message = parseMessage(event.data);
    if (!message) { return; }
    const handler = handlers[message.type];
    if (typeof handler === 'function') { handler(message.payload); }
  }
  function onClose() {
    socket = null;
    if (closedByUser) { return; }
    const base = Math.min(1000 * Math.pow(2, attempt), 30000);
    const jitter = Math.floor(Math.random() * 500);
    attempt += 1;
    reconnectTimer = setTimeout(onReconnectTimer, base + jitter);
  }
  function onReconnectTimer() { reconnectTimer = null; open(); }
  function on(type, handler) { handlers[type] = handler; }
  function close() {
    closedByUser = true;
    if (reconnectTimer !== null) { clearTimeout(reconnectTimer); reconnectTimer = null; }
    if (socket) { socket.close(1000, 'Tancament net'); socket = null; }
  }
  open();
  return { on, close };
}
```

Los manejadores del socket (`onopen`, `onmessage`, `onclose`) son funciones declaradas pasadas por referencia, sin arrows.

## Reconexión y latido

- Backoff exponencial con tope de 30 s y jitter; reinicia `attempt` al abrir.
- El navegador responde `pong` automáticamente; si esperas mensajes periódicos, programa un temporizador de inactividad y `socket.close()` para forzar reconexión.
- No reintentes tras un cierre intencional (`1000`) ni tras error de autenticación (`1008`); informa al usuario en catalán desde el store.
- Si el servidor exige cookie de sesión, `getToken` devuelve `''` y no se envía el mensaje `auth`.

## Uso en Vue

```js
import { onMounted, onBeforeUnmount } from 'vue';
import { createRealtimeClient } from '../services/ws.js';
let client = null;
function connectRealtime() {
  client = createRealtimeClient(getWsUrl(), getToken);
  client.on(SERVER_EVENTS.NOTE_CREATED, onNoteCreated);
}
function disconnectRealtime() {
  if (client) { client.close(); client = null; }
}
onMounted(connectRealtime);
onBeforeUnmount(disconnectRealtime);
```

Errores típicos: crear el socket en un componente sin cerrarlo al desmontar, guardar datos en el socket en vez de en el store, reconectar en bucle sin backoff, `JSON.parse` sin `try/catch`, confiar en mensajes sin validar, usar arrows en callbacks o poner el token en la URL.
