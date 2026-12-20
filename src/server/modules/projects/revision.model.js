// Modelo de revisiones: validación en el borde y mapeo de filas snake_case a camelCase.

export const REVISION_STATUSES = ['pending', 'in_progress', 'done', 'blocked'];

function containsValue(values, value) {
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === value) {
      return true;
    }
  }
  return false;
}

export function validateRevisionInput(input) {
  const fields = {};
  const data = { prompt: '', reason: '', department_id: null, status: 'pending' };
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  let prompt = '';
  if (typeof input.prompt === 'string') {
    prompt = input.prompt.trim();
  }
  if (prompt.length === 0 && typeof input.body === 'string') {
    prompt = input.body.trim();
  }
  if (prompt.length === 0) {
    fields.prompt = 'El canvi és obligatori.';
  }
  data.prompt = prompt;
  let reason = prompt;
  if (typeof input.reason === 'string' && input.reason.trim().length > 0) {
    reason = input.reason.trim();
  }
  data.reason = reason;
  if (Object.prototype.hasOwnProperty.call(input, 'departmentId') && input.departmentId !== null) {
    const departmentId = Number(input.departmentId);
    if (Number.isInteger(departmentId) && departmentId > 0) {
      data.department_id = departmentId;
    } else {
      fields.departmentId = 'El departament no és vàlid.';
    }
  }
  if (Object.prototype.hasOwnProperty.call(input, 'status') && typeof input.status === 'string') {
    const status = input.status.trim();
    if (containsValue(REVISION_STATUSES, status)) {
      data.status = status;
    } else {
      fields.status = "L'estat de la revisió no és vàlid.";
    }
  }
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function mapRevision(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    departmentId: row.department_id,
    taskId: row.task_id,
    prompt: row.prompt,
    reason: row.reason,
    status: row.status,
    version: row.version,
    artifactPath: row.artifact_path,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
