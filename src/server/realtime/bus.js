// Bus de eventos: reparte cada evento a los suscritos (WebSocket) y lo persiste en `events`.

export function createEventBus(database) {
  const listeners = [];

  function subscribe(listener) {
    listeners.push(listener);

    return function unsubscribe() {
      const index = listeners.indexOf(listener);
      if (index !== -1) {
        listeners.splice(index, 1);
      }
    };
  }

  function persist(message) {
    if (!database || typeof database.query !== 'function') {
      // shortcut: sin base de datos el evento solo se difunde; útil en pruebas aisladas del WS
      return Promise.resolve();
    }
    return database.query(
      'INSERT INTO events (type, payload) VALUES ($1, $2)',
      [message.type, message.payload]
    );
  }

  function onPersistError(error) {
    console.error('No s\'ha pogut desar l\'esdeveniment:', error.message);
  }

  function emit(event, payload) {
    let data = payload;
    if (data === undefined || data === null) {
      data = {};
    }
    const message = { type: event, payload: data };
    for (let i = 0; i < listeners.length; i += 1) {
      listeners[i](message);
    }
    persist(message).catch(onPersistError);
  }

  return { emit, subscribe };
}
