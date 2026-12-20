import { WebSocketServer, WebSocket } from 'ws';

// Servidor de eventos solo-lectura: en connectar envía `hello` y difunde lo que emite el bus.

export function createRealtimeServer(httpServer, bus) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws', maxPayload: 64 * 1024 });
  const clients = new Set();

  function send(socket, message) {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message));
    }
  }

  function onConnection(socket) {
    function onClose() {
      clients.delete(socket);
    }
    function onError() {
      clients.delete(socket);
    }
    clients.add(socket);
    send(socket, { type: 'hello' });
    socket.on('close', onClose);
    socket.on('error', onError);
  }

  function broadcast(message) {
    const entries = Array.from(clients);
    for (let i = 0; i < entries.length; i += 1) {
      send(entries[i], message);
    }
  }

  const unsubscribe = bus.subscribe(broadcast);
  wss.on('connection', onConnection);

  function close() {
    unsubscribe();
    wss.close();
  }

  return { wss, close };
}
