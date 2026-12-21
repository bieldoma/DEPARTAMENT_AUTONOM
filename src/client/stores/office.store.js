import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../services/api.js';
import { useAgencyStore } from './agency.store.js';

export const useOfficeStore = defineStore('office', function createOfficeStore() {
  const agencyStore = useAgencyStore();
  const rooms = ref([]);
  const desks = ref([]);
  const agents = ref([]);
  const subagents = ref([]);
  const selectedAgentId = ref(null);
  const detail = ref(null);
  const detailsLoading = ref(false);
  const detailsError = ref('');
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

  function sameId(left, right) {
    if (left === null || left === undefined || right === null || right === undefined) {
      return false;
    }
    return String(left) === String(right);
  }

  // Las trazas de eventos y tareas guardan nombres de agente, no siempre su id.
  function isAgentTrace(value, agent) {
    if (value === null || value === undefined) {
      return false;
    }
    return sameId(value, agent.id) || String(value) === String(agent.name);
  }

  async function loadState(silent) {
    if (!silent) {
      loading.value = true;
    }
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
      if (Array.isArray(state.subagents)) {
        subagents.value = state.subagents.slice();
      }
    } catch (err) {
      setError(err);
    } finally {
      if (!silent) {
        loading.value = false;
      }
    }
    return {
      rooms: rooms.value,
      desks: desks.value,
      agents: agents.value,
      subagents: subagents.value,
    };
  }

  function findTaskProject(tasks, projects, agent) {
    for (let i = 0; i < tasks.length; i += 1) {
      for (let j = 0; j < projects.length; j += 1) {
        if (sameId(tasks[i].projectId, projects[j].id)) {
          return projects[j];
        }
      }
    }
    for (let j = 0; j < projects.length; j += 1) {
      if (sameId(projects[j].departmentId, agent.departmentId)) {
        return projects[j];
      }
    }
    return null;
  }

  function isCurrentTask(task) {
    const active = ['doing', 'in_progress', 'reabierta', 'review'];
    for (let i = 0; i < active.length; i += 1) {
      if (active[i] === task.status) {
        return true;
      }
    }
    return false;
  }

  function buildDetail(agent) {
    const tasks = [];
    for (let i = 0; i < agencyStore.tasks.length; i += 1) {
      const task = agencyStore.tasks[i];
      if (sameId(task.assigneeId, agent.id) || isAgentTrace(task.executedBy, agent)
        || isAgentTrace(task.requestedBy, agent) || isAgentTrace(task.validatedBy, agent)) {
        tasks.push(task);
      }
    }

    const history = [];
    const communications = [];
    let lastMessage = null;
    for (let i = 0; i < agencyStore.activity.length; i += 1) {
      const event = agencyStore.activity[i];
      const payload = event.payload || {};
      if (isAgentTrace(event.agentId, agent) || isAgentTrace(payload.requestedBy, agent)
        || isAgentTrace(payload.executedBy, agent) || isAgentTrace(payload.validatedBy, agent)) {
        history.push(event);
      }
      if (event.type === 'message.created' && sameId(payload.senderId, agent.id)) {
        communications.push(event);
        if (lastMessage === null) {
          lastMessage = event;
        }
      }
    }

    const results = [];
    let done = 0;
    for (let i = 0; i < tasks.length; i += 1) {
      if (typeof tasks[i].result === 'string' && tasks[i].result.length > 0) {
        results.push(tasks[i]);
      }
      if (tasks[i].status === 'hecha' || tasks[i].status === 'done') {
        done += 1;
      }
    }
    let progress = 0;
    if (tasks.length > 0) {
      progress = Math.round(100 * done / tasks.length);
    }

    let currentTask = null;
    for (let i = 0; i < tasks.length; i += 1) {
      if (isCurrentTask(tasks[i])) {
        currentTask = tasks[i];
        break;
      }
    }
    if (currentTask === null && tasks.length > 0) {
      currentTask = tasks[tasks.length - 1];
    }

    let department = 'Sense departament';
    if (typeof agent.departmentName === 'string' && agent.departmentName.length > 0) {
      department = agent.departmentName;
    }

    return {
      agent,
      department,
      project: findTaskProject(tasks, agencyStore.projects, agent),
      currentTask,
      progress,
      tasks,
      history,
      results,
      communications,
      lastMessage,
    };
  }

  async function loadAgentDetails(rawId) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return;
    }
    detailsLoading.value = true;
    detailsError.value = '';
    try {
      detail.value = buildDetail(await api.getAgent(id));
    } catch (err) {
      detail.value = null;
      if (err && typeof err.message === 'string' && err.message.length > 0) {
        detailsError.value = err.message;
      } else {
        detailsError.value = 'S\'ha produït un error inesperat.';
      }
    } finally {
      detailsLoading.value = false;
    }
  }

  function applyAgentUpdate(payload) {
    for (let i = 0; i < agents.value.length; i += 1) {
      if (sameId(agents.value[i].id, payload.id)) {
        Object.assign(agents.value[i], payload);
      }
    }
    if (detail.value && sameId(detail.value.agent.id, payload.id)) {
      Object.assign(detail.value.agent, payload);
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

  async function selectAgent(agentId) {
    if (agentId === null || agentId === undefined) {
      selectedAgentId.value = null;
      detail.value = null;
      return;
    }
    selectedAgentId.value = agentId;
    await loadAgentDetails(agentId);
  }

  return {
    rooms,
    desks,
    agents,
    subagents,
    selectedAgentId,
    detail,
    detailsLoading,
    detailsError,
    loading,
    error,
    loadState,
    loadAgentDetails,
    onEvent,
    handleEvent,
    selectAgent,
  };
});
