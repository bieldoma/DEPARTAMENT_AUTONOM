import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../services/api.js';

export const useOfficeStore = defineStore('office', function createOfficeStore() {
  const rooms = ref([]);
  const desks = ref([]);
  const agents = ref([]);
  const selectedAgentId = ref(null);
  const loading = ref(false);
  const error = ref('');
  const eventListeners = [];

  function setError(err) {
    if (err && typeof err.message === 'string' && err.message.length > 0) {
      error.value = err.message;
      return;
    }
    error.value = 'S\'ha produït un error inesperat.';
  }

  async function loadState() {
    loading.value = true;
    error.value = '';
    try {
      const state = (await api.getOfficeState()) || {};
      if (Array.isArray(state.rooms)) {
        rooms.value = state.rooms.slice();
      }
      if (Array.isArray(state.desks)) {
        desks.value = state.desks.slice();
      }
      if (Array.isArray(state.agents)) {
        agents.value = state.agents.slice();
      }
    } catch (err) {
      setError(err);
    } finally {
      loading.value = false;
    }
    return { rooms: rooms.value, desks: desks.value, agents: agents.value };
  }

  function applyAgentUpdate(payload) {
    for (let i = 0; i < agents.value.length; i += 1) {
      if (String(agents.value[i].id) === String(payload.id)) {
        Object.assign(agents.value[i], payload);
        return;
      }
    }
  }

  // El composable WS publica aquí cada evento; la vista lo reenvía al juego sin abrir otro socket.
  function onEvent(listener) {
    eventListeners.push(listener);
    return function unsubscribe() {
      const index = eventListeners.indexOf(listener);
      if (index !== -1) {
        eventListeners.splice(index, 1);
      }
    };
  }

  function handleEvent(message) {
    if (!message || typeof message.type !== 'string') {
      return;
    }
    if (message.type === 'agent.updated' && message.payload) {
      applyAgentUpdate(message.payload);
    }
    for (let i = 0; i < eventListeners.length; i += 1) {
      eventListeners[i](message);
    }
  }

  function selectAgent(agentId) {
    if (agentId === null || agentId === undefined) {
      selectedAgentId.value = null;
      return;
    }
    selectedAgentId.value = agentId;
  }

  return {
    rooms,
    desks,
    agents,
    selectedAgentId,
    loading,
    error,
    loadState,
    onEvent,
    handleEvent,
    selectAgent,
  };
});
