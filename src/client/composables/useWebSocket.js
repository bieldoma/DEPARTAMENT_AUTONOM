import { onBeforeUnmount, onMounted } from 'vue';
import { createRealtimeClient } from '../services/ws.js';
import { useAgencyStore } from '../stores/agency.store.js';

function getWsUrl() {
  let protocol = 'ws:';
  if (window.location.protocol === 'https:') {
    protocol = 'wss:';
  }
  return protocol + '//' + window.location.host + '/ws';
}

export function useWebSocket() {
  const store = useAgencyStore();
  let client = null;

  function onConnection(status) {
    store.setConnected(status.connected);
  }

  function onServerMessage(message) {
    store.handleEvent(message.type, message.payload);
  }

  function connectRealtime() {
    client = createRealtimeClient(getWsUrl());
    client.on('connection', onConnection);
    client.on('message', onServerMessage);
  }

  function disconnectRealtime() {
    if (client) {
      client.close();
      client = null;
    }
  }

  onMounted(connectRealtime);
  onBeforeUnmount(disconnectRealtime);
  return { connectRealtime, disconnectRealtime };
}
