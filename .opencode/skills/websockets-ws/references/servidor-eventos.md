# Servidor de eventos

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Catálogo compartido

`src/shared/events.js` define los nombres de eventos. Los payloads son pequeños y sin secretos; documenta cada evento con su forma.

```js
export const SERVER_EVENTS = {
  NOTE_CREATED: 'note.created', // { id, projectId, title }
  TASK_UPDATED: 'task.updated', // { id, projectId, status }
};

export const CLIENT_EVENTS = {
  SUBSCRIBE: 'room.subscribe',   // { room: 'project:12' }
  UNSUBSCRIBE: 'room.unsubscribe',
};
```
## Montaje y autenticación

`src/server/realtime/ws.js` exporta `createRealtimeServer(httpServer, options)` y devuelve `{ wss, broadcastToRoom, close }`. Usa `new WebSocketServer({ server: httpServer, path: '/ws', maxPayload: 64 * 1024 })` y un único `wss.on('connection', onConnection)`.

- Autentica en el primer mensaje `auth` (o mediante cookie de sesión en el handshake); si no llega un token válido en unos 5 s, `socket.close(1008, 'No autoritzat')` y no lo añadas a salas. No aceptes el token en la URL para no filtrarlo en logs.
- Cada cliente guarda `{ socket, rooms: [], isAlive: true, authenticated: false }` en un `Set`; el estado de negocio no vive en el socket.

## Validación de mensajes entrantes

```js
function parseMessage(raw) {
  let message = null;
  try { message = JSON.parse(raw.toString()); } catch (parseError) { return null; }
  if (!message || typeof message !== 'object' || typeof message.type !== 'string') { return null; }
  return message;
}

function onMessage(meta, raw, authTimer) {
  const message = parseMessage(raw);
  if (!message) { return; }
  if (!meta.authenticated) {
    if (message.type !== 'auth' || !isValidToken(message.token)) {
      meta.socket.close(1008, 'No autoritzat');
      return;
    }
    meta.authenticated = true;
    clearTimeout(authTimer);
    return;
  }
  if (message.type === CLIENT_EVENTS.SUBSCRIBE) {
    handleSubscribe(meta, message.payload);
  }
}

function onConnection(socket) {
  const meta = { socket, rooms: [], isAlive: true, authenticated: false };
  clients.add(meta);
  const authTimer = setTimeout(function closeUnauthenticated() {
    if (!meta.authenticated) { socket.close(1008, 'No autoritzat'); }
  }, 5000);
  function onRaw(raw) { onMessage(meta, raw, authTimer); }
  socket.on('message', onRaw);
}
```
No uses arrow en `socket.on`: pasa una función declarada (o declárala dentro y pásala por referencia).
## Salas y broadcast

- `room.subscribe` recibe `{ room }`; valida formato (`project:12`, `user:3`) y permisos antes de añadir la sala a `meta.rooms`.
- `broadcastToRoom(room, event)` recorre `clients` con `for`, comprueba que `meta.rooms` contiene `room` y `socket.readyState === WebSocket.OPEN`, y envía `JSON.stringify({ type: event.type, payload: event.payload })`.
- Al cerrar (`close`/`error`), elimina el cliente del `Set` y de sus salas; no dejes referencias ni temporizadores.

## Latido ping/pong

```js
const heartbeat = setInterval(function runHeartbeat() {
  const entries = Array.from(clients);
  for (let i = 0; i < entries.length; i += 1) {
    const meta = entries[i];
    if (meta.isAlive === false) { meta.socket.terminate(); continue; }
    meta.isAlive = false;
    meta.socket.ping();
  }
}, 30000);
```

- Marca `isAlive = true` al conectar y en `pong`; en `wss.on('close', onClose)` ejecuta `clearInterval(heartbeat)`.
- En apagado, cierra sockets con `1001` y espera un límite breve antes de `terminate`.
## Errores típicos

- Payload con datos sensibles o filas SQL completas; validar solo `type` y confiar en el resto de campos.
- Emitir antes de autenticar o suscribir; difundir a todos cuando el evento pertenece a una sala; `forEach` con arrow sobre `wss.clients`.
