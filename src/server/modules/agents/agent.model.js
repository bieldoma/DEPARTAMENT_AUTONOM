export const AGENT_TYPES = ['ceo', 'head', 'subagent'];

export const AGENT_STATUSES = [
  'available',
  'working',
  'researching',
  'coding',
  'designing',
  'reviewing',
  'in_meeting',
  'waiting',
  'waiting_instructions',
  'blocked',
  'finished',
  'error',
];

export function isAllowedStatus(status) {
  for (let i = 0; i < AGENT_STATUSES.length; i += 1) {
    if (AGENT_STATUSES[i] === status) {
      return true;
    }
  }
  return false;
}

export function validateStatusChange(input) {
  const fields = {};
  let status = '';
  if (typeof input === 'object' && input !== null && typeof input.status === 'string') {
    status = input.status.trim();
  }
  if (!isAllowedStatus(status)) {
    fields.status = "L'estat de l'agent no és vàlid.";
  }
  return { valid: Object.keys(fields).length === 0, fields, data: { status } };
}
