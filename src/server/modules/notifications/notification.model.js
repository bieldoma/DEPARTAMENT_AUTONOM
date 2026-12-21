// Modelo de notificaciones: decide qué eventos requieren atención y normaliza las filas.

export const NOTIFICATION_KINDS = [
  'approval_pending',
  'task_blocked',
  'project_finished',
  'revision_pending',
];

function readId(payload, key) {
  if (payload === null || typeof payload !== 'object') {
    return null;
  }
  const id = Number(payload[key]);
  if (Number.isInteger(id) && id > 0) {
    return id;
  }
  return null;
}

function readText(payload, key) {
  if (payload !== null && typeof payload === 'object' && typeof payload[key] === 'string') {
    return payload[key];
  }
  return '';
}

// El bus ya persiste el evento en `events`; aquí solo se decide si además avisa al propietario.
export function notificationForEvent(message) {
  if (message === null || typeof message !== 'object' || typeof message.type !== 'string') {
    return null;
  }
  const payload = message.payload;
  if (message.type === 'approval.created') {
    let detail = "Hi ha una autorització pendent d'aprovació.";
    const action = readText(payload, 'action');
    if (action.length > 0) {
      detail = action;
    }
    return {
      kind: 'approval_pending',
      title: 'Autorització pendent',
      detail: detail,
      projectId: readId(payload, 'projectId'),
      agentId: readId(payload, 'agentId'),
      taskId: readId(payload, 'taskId'),
    };
  }
  if (message.type === 'task.updated' && readText(payload, 'status') === 'blocked') {
    let detail = 'Una tasca està bloquejada.';
    const title = readText(payload, 'title');
    if (title.length > 0) {
      detail = title;
    }
    return {
      kind: 'task_blocked',
      title: 'Tasca bloquejada',
      detail: detail,
      projectId: readId(payload, 'projectId'),
      agentId: readId(payload, 'assigneeId'),
      taskId: readId(payload, 'id'),
    };
  }
  if (message.type === 'project.updated'
    && (readText(payload, 'status') === 'delivered' || readText(payload, 'status') === 'done')) {
    let detail = 'Un projecte s\'ha acabat.';
    const name = readText(payload, 'name');
    if (name.length > 0) {
      detail = name;
    }
    return {
      kind: 'project_finished',
      title: 'Projecte acabat',
      detail: detail,
      projectId: readId(payload, 'id'),
      agentId: null,
      taskId: null,
    };
  }
  if (message.type === 'revision.created') {
    let detail = 'Hi ha una revisió pendent.';
    const reason = readText(payload, 'reason');
    if (reason.length > 0) {
      detail = reason;
    }
    return {
      kind: 'revision_pending',
      title: 'Revisió pendent',
      detail: detail,
      projectId: readId(payload, 'projectId'),
      agentId: readId(payload, 'agentId'),
      taskId: readId(payload, 'taskId'),
    };
  }
  return null;
}

export function validateUnreadFilter(raw) {
  if (raw === undefined || raw === null || raw === '' || raw === 'false' || raw === '0') {
    return { valid: true, unread: false };
  }
  if (raw === 'true' || raw === '1') {
    return { valid: true, unread: true };
  }
  return { valid: false, fields: { unread: 'El filtre no és vàlid.' }, unread: false };
}

export function mapNotification(row) {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    detail: row.detail,
    projectId: row.project_id,
    agentId: row.agent_id,
    taskId: row.task_id,
    isRead: row.is_read,
    readAt: row.read_at,
    createdAt: row.created_at,
  };
}
