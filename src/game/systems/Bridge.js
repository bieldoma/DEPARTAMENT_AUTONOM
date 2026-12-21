// Puente entre Vue/backend y la escena: guarda el estado de la oficina, aplica eventos
// ya procesados (agent.updated) y emite la selección de agentes.
export const OFFICE_EVENTS = {
  state: 'office:state',
  event: 'office:event',
  agentSelected: 'office:agent-selected',
};

export const OFFICE_REGISTRY_KEYS = {
  pendingState: 'office-pending-state',
};

function copyState(rawState) {
  const state = { rooms: [], desks: [], agents: [], subagents: [] };
  if (!rawState) {
    return state;
  }
  if (Array.isArray(rawState.rooms)) {
    state.rooms = rawState.rooms.slice();
  }
  if (Array.isArray(rawState.desks)) {
    state.desks = rawState.desks.slice();
  }
  if (Array.isArray(rawState.agents)) {
    state.agents = rawState.agents.slice();
  }
  if (Array.isArray(rawState.subagents)) {
    state.subagents = rawState.subagents.slice();
  }
  return state;
}

// Los ids llegan como string desde PostgreSQL y como número en algunos eventos: se comparan como texto.
function findAgentIndex(agents, agentId) {
  for (let i = 0; i < agents.length; i += 1) {
    if (String(agents[i].id) === String(agentId)) {
      return i;
    }
  }
  return -1;
}

export function createOfficeBridge(scene) {
  const game = scene.game;
  let state = copyState(null);

  function setState(rawState) {
    state = copyState(rawState);
  }

  // Actualiza el subagente ya listado; si es nuevo y el evento trae tipo y departamento, lo añade.
  function applySubagentUpdate(payload) {
    const index = findAgentIndex(state.subagents, payload.id);
    if (index !== -1) {
      const updated = Object.assign({}, state.subagents[index], payload);
      updated.id = state.subagents[index].id;
      state.subagents[index] = updated;
      return;
    }
    if (payload.type !== 'subagent') {
      return;
    }
    let department = null;
    if (typeof payload.department === 'string') {
      department = payload.department;
    } else if (typeof payload.departmentName === 'string') {
      department = payload.departmentName;
    }
    let roomId = null;
    if (typeof payload.roomId === 'string') {
      roomId = payload.roomId;
    }
    if (department === null && roomId === null) {
      return;
    }
    let status = 'available';
    if (typeof payload.status === 'string') {
      status = payload.status;
    }
    let name = '';
    if (typeof payload.name === 'string') {
      name = payload.name;
    }
    state.subagents.push({
      id: String(payload.id),
      name: name,
      department: department,
      status: status,
      roomId: roomId,
      position: null,
      sprite: null,
    });
  }

  function applyEvent(event) {
    if (!event || typeof event.type !== 'string' || !event.payload) {
      return;
    }
    if (event.type !== 'agent.updated') {
      return;
    }
    const index = findAgentIndex(state.agents, event.payload.id);
    if (index !== -1) {
      const updated = Object.assign({}, state.agents[index], event.payload);
      // Conserva el id del estado para no cambiar su tipo (string) con el del evento.
      updated.id = state.agents[index].id;
      state.agents[index] = updated;
    }
    applySubagentUpdate(event.payload);
  }

  function onStateEvent(nextState) {
    game.registry.remove(OFFICE_REGISTRY_KEYS.pendingState);
    setState(nextState);
  }

  function onOfficeEvent(event) {
    applyEvent(event);
  }

  function onAgentSelected(callback) {
    function unsubscribe() {
      game.events.off(OFFICE_EVENTS.agentSelected, callback);
    }
    game.events.on(OFFICE_EVENTS.agentSelected, callback);
    return unsubscribe;
  }

  function selectAgent(agentId) {
    game.events.emit(OFFICE_EVENTS.agentSelected, agentId);
  }

  function getState() {
    return state;
  }

  function destroy() {
    game.events.off(OFFICE_EVENTS.state, onStateEvent);
    game.events.off(OFFICE_EVENTS.event, onOfficeEvent);
  }

  // Si Vue envió el estado antes de que la escena arrancara, se recoge del registry.
  const pendingState = game.registry.get(OFFICE_REGISTRY_KEYS.pendingState);
  if (pendingState) {
    game.registry.remove(OFFICE_REGISTRY_KEYS.pendingState);
    setState(pendingState);
  }
  game.events.on(OFFICE_EVENTS.state, onStateEvent);
  game.events.on(OFFICE_EVENTS.event, onOfficeEvent);

  return { getState, selectAgent, onAgentSelected, destroy };
}
