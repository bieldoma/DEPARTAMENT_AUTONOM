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

  function traceValue(payload, key) {
    if (payload && typeof payload === 'object' && typeof payload[key] === 'string') {
      return payload[key];
    }
    return null;
  }

  function persist(message) {
    if (!database || typeof database.query !== 'function') {
      // shortcut: sin base de datos el evento solo se difunde; útil en pruebas aisladas del WS
      return Promise.resolve();
    }
    return database.query(
      'INSERT INTO events (type, payload, requested_by, executed_by, validated_by) VALUES ($1, $2, $3, $4, $5)',
      [
        message.type,
        message.payload,
        traceValue(message.payload, 'requestedBy'),
        traceValue(message.payload, 'executedBy'),
        traceValue(message.payload, 'validatedBy'),
      ]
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
