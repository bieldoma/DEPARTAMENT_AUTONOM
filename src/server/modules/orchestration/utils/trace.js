// Utilidades de trazabilidad: el mismo rastro viaja en la tarea y en el evento.

export function buildTrace(requestedBy, executedBy, validatedBy) {
  const trace = {
    requestedBy: requestedBy || null,
    executedBy: executedBy || null,
    validatedBy: validatedBy || null,
  };
  return trace;
}

export function withTrace(payload, trace) {
  return Object.assign({}, payload, trace);
}

export function findAgentByName(agents, name) {
  for (let i = 0; i < agents.length; i += 1) {
    if (agents[i].name === name) {
      return agents[i];
    }
  }
  return null;
}

export function findAgentIdByName(agents, name) {
  const agent = findAgentByName(agents, name);
  if (agent !== null) {
    return agent.id;
  }
  return null;
}
