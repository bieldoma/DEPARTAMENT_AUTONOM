// Modelo de autorizaciones: constantes, validación en el borde y normalización snake_case → camelCase.

export const APPROVAL_TYPES = [
  'expense',
  'credentials',
  'publish',
  'deploy',
  'irreversible_delete',
  'client_risk',
];

export const APPROVAL_STATUSES = ['pending', 'approved', 'rejected'];

function containsValue(values, value) {
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === value) {
      return true;
    }
  }
  return false;
}

function readOptionalId(input, key, column, fields, data) {
  if (!Object.prototype.hasOwnProperty.call(input, key)) {
    return;
  }
  const value = input[key];
  if (value === null) {
    data[column] = null;
    return;
  }
  const id = Number(value);
  if (Number.isInteger(id) && id > 0) {
    data[column] = id;
    return;
  }
  fields[key] = 'La referència no és vàlida.';
}

function readOptionalText(input, key, column, fields, data) {
  if (!Object.prototype.hasOwnProperty.call(input, key)) {
    return;
  }
  const value = input[key];
  if (value === null) {
    data[column] = null;
    return;
  }
  if (typeof value !== 'string') {
    fields[key] = 'El camp no és vàlid.';
    return;
  }
  data[column] = value.trim();
}

export function validateApprovalInput(input) {
  const fields = {};
  const data = { status: 'pending', context: '{}' };
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  readOptionalId(input, 'agentId', 'agent_id', fields, data);
  readOptionalId(input, 'projectId', 'project_id', fields, data);
  if (typeof input.type === 'string' && containsValue(APPROVAL_TYPES, input.type.trim())) {
    data.type = input.type.trim();
  } else {
    fields.type = "El tipus d'autorització no és vàlid.";
  }
  if (typeof input.action === 'string' && input.action.trim().length > 0) {
    data.action = input.action.trim();
  } else {
    fields.action = "L'acció és obligatòria.";
  }
  readOptionalText(input, 'reason', 'reason', fields, data);
  if (Object.prototype.hasOwnProperty.call(input, 'context')) {
    const context = input.context;
    if (context === null || typeof context !== 'object' || Array.isArray(context)) {
      fields.context = 'El context no és vàlid.';
    } else {
      data.context = JSON.stringify(context);
    }
  }
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function validateStatusFilter(raw) {
  if (raw === undefined || raw === null || raw === '') {
    return { valid: true, status: null };
  }
  if (typeof raw === 'string' && containsValue(APPROVAL_STATUSES, raw)) {
    return { valid: true, status: raw };
  }
  return { valid: false, fields: { status: "L'estat no és vàlid." }, status: null };
}

export function mapApproval(row) {
  return {
    id: row.id,
    agentId: row.agent_id,
    projectId: row.project_id,
    type: row.type,
    action: row.action,
    reason: row.reason,
    context: row.context,
    status: row.status,
    resolvedAt: row.resolved_at,
  };
}
