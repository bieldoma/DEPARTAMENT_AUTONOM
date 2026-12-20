// Cliente WebSocket: una conexión por pestaña, eventos tipados y reconexión con backoff.

export function createRealtimeClient(url) {
  let socket = null;
  let attempt = 0;
  let reconnectTimer = null;
  let closedByUser = false;
  const handlers = {};

  function parseMessage(raw) {
    let message = null;
    try {
      message = JSON.parse(raw);
    } catch (parseError) {
      return null;
    }
    if (!message || typeof message.type !== 'string') {
      return null;
    }
    return message;
  }

  function dispatch(type, payload) {
    const handler = handlers[type];
    if (typeof handler === 'function') {
      handler(payload);
    }
  }

  function open() {
    socket = new WebSocket(url);
    socket.onopen = onOpen;
    socket.onmessage = onRawMessage;
    socket.onclose = onClose;
    socket.onerror = onError;
  }

  function onOpen() {
    attempt = 0;
    dispatch('connection', { connected: true });
  }

  function onRawMessage(event) {
    const message = parseMessage(event.data);
    if (!message) {
      return;
    }
    dispatch('message', message);
    dispatch(message.type, message.payload);
  }

  function onClose() {
    socket = null;
    dispatch('connection', { connected: false });
    if (closedByUser) {
      return;
    }
    const base = Math.min(1000 * Math.pow(2, attempt), 30000);
    attempt += 1;
    const jitter = Math.floor(Math.random() * 500);
    reconnectTimer = setTimeout(onReconnectTimer, base + jitter);
  }

  function onError() {
    // onClose ya programa la reconexión; no duplicamos el aviso.
  }

  function onReconnectTimer() {
    reconnectTimer = null;
    open();
  }

  function on(type, handler) {
    handlers[type] = handler;
  }

  function close() {
    closedByUser = true;
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (socket) {
      socket.close(1000, 'Tancament net');
      socket = null;
    }
  }

  open();
  return { on, close };
}
