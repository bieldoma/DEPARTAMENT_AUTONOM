// Etiquetes visibles en català per als estats que arriben de l'API.

const AGENT_STATUSES = {
  available: 'Disponible',
  working: 'Treballant',
  researching: 'Investigant',
  coding: 'Programant',
  designing: 'Dissenyant',
  reviewing: 'Revisant',
  in_meeting: 'En reunió',
  waiting: 'Esperant',
  waiting_instructions: 'Esperant instruccions',
  blocked: 'Bloquejat',
  finished: 'Acabat',
  error: 'Error',
};

const TASK_STATUSES = {
  todo: 'Pendent',
  pending: 'Pendent',
  hecha: 'Feta',
  done: 'Feta',
  doing: 'En curs',
  reabierta: 'Reoberta',
  in_progress: 'En curs',
  blocked: 'Bloquejada',
  review: 'En revisió',
  cancelled: 'Cancel·lada',
};

const PROJECT_STATUSES = {
  planned: 'Planificat',
  active: 'Actiu',
  in_progress: 'En curs',
  delivered: 'Lliurat',
  done: 'Acabat',
  blocked: 'Bloquejat',
};

const MEETING_STATUSES = {
  open: 'Oberta',
  closed: 'Tancada',
};

const DELIVERABLE_STATUSES = {
  draft: 'Esborrany',
  in_review: 'En revisió',
  validated: 'Validat',
  delivered: 'Lliurat',
};

const APPROVAL_STATUSES = {
  pending: 'Pendent',
  approved: 'Aprovada',
  rejected: 'Rebutjada',
};

const APPROVAL_TYPES = {
  expense: 'Despesa',
  credentials: 'Credencials',
  publish: 'Publicació',
  deploy: 'Desplegament',
  irreversible_delete: 'Eliminació irreversible',
  client_risk: 'Risc de client',
};

const NOTIFICATION_KINDS = {
  approval_pending: 'Autorització',
  task_blocked: 'Tasca bloquejada',
  project_finished: 'Projecte acabat',
  revision_pending: 'Revisió',
};

const EVENT_TYPES = {
  'approval.created': 'Autorització creada',
  'approval.resolved': 'Autorització resolta',
  'task.updated': 'Tasca actualitzada',
  'project.updated': 'Projecte actualitzat',
  'revision.created': 'Revisió creada',
  'revision.updated': 'Revisió actualitzada',
  'meeting.created': 'Reunió creada',
  'meeting.closed': 'Reunió tancada',
  'message.created': 'Missatge enviat',
  'agent.updated': 'Agent actualitzat',
  'flow.revision': 'Revisió de l\'encàrrec',
  'flow.deliver': 'Encàrrec lliurat',
};

const AGENT_TYPES = { ceo: 'CEO', head: 'Cap de departament', subagent: 'Subagent' };
const PRIORITIES = { low: 'Baixa', medium: 'Mitjana', high: 'Alta' };
const SENDERS = { owner: 'Propietari', agent: 'Agent' };
const REVISION_STATUSES = {
  pending: 'Pendent',
  in_progress: 'En curs',
  done: 'Feta',
  blocked: 'Bloquejada',
};
const FLOW_STAGES = {
  intake: 'Recepció de l\'encàrrec',
  plan: 'Pla de treball',
  delegate: 'Delegació',
  execute: 'Execució',
  validate: 'Validació',
  deliver: 'Lliurament',
  revision: 'Revisió',
};

function lookup(labels, value, fallback) {
  if (typeof value === 'string' && Object.prototype.hasOwnProperty.call(labels, value)) {
    return labels[value];
  }
  return fallback;
}

export function agentStatusLabel(status) {
  return lookup(AGENT_STATUSES, status, 'Estat desconegut');
}

export function taskStatusLabel(status) {
  return lookup(TASK_STATUSES, status, 'Estat desconegut');
}

export function projectStatusLabel(status) {
  return lookup(PROJECT_STATUSES, status, 'Estat desconegut');
}

export function meetingStatusLabel(status) {
  return lookup(MEETING_STATUSES, status, 'Estat desconegut');
}

export function documentStatusLabel(status) {
  return lookup(DELIVERABLE_STATUSES, status, 'Estat desconegut');
}

export function deliverableStatusLabel(status) {
  return lookup(DELIVERABLE_STATUSES, status, 'Estat desconegut');
}

export function approvalStatusLabel(status) {
  return lookup(APPROVAL_STATUSES, status, 'Estat desconegut');
}

export function approvalTypeLabel(type) {
  return lookup(APPROVAL_TYPES, type, 'Tipus desconegut');
}

export function agentTypeLabel(type) {
  return lookup(AGENT_TYPES, type, 'Tipus desconegut');
}

export function notificationKindLabel(kind) {
  return lookup(NOTIFICATION_KINDS, kind, 'Avis');
}

export function eventTypeLabel(type) {
  return lookup(EVENT_TYPES, type, 'Esdeveniment');
}

export function priorityLabel(priority) {
  return lookup(PRIORITIES, priority, 'Prioritat desconeguda');
}

export function senderLabel(senderType) {
  return lookup(SENDERS, senderType, 'Remitent desconegut');
}

export function revisionStatusLabel(status) {
  return lookup(REVISION_STATUSES, status, 'Estat desconegut');
}

export function flowStageLabel(stage) {
  return lookup(FLOW_STAGES, stage, 'En curs');
}

export function departmentName(departments, departmentId) {
  for (let i = 0; i < departments.length; i += 1) {
    if (departments[i].id === departmentId) {
      return departments[i].name;
    }
  }
  return 'Sense departament';
}
