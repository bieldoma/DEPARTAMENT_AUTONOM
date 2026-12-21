// Modelo de entregables: estados compartidos, validación en el borde y normalización de filas.

export const DELIVERABLE_STATUSES = ['draft', 'in_review', 'validated', 'delivered'];

function readRequiredText(input, key, fields, data, message) {
  let value = '';
  if (typeof input[key] === 'string') {
    value = input[key].trim();
  }
  if (value.length === 0) {
    fields[key] = message;
    return;
  }
  data[key] = value;
}

function readOptionalText(input, key, fields, data, message) {
  if (!Object.prototype.hasOwnProperty.call(input, key)) {
    return;
  }
  if (input[key] === null) {
    data[key] = null;
    return;
  }
  if (typeof input[key] !== 'string') {
    fields[key] = message;
    return;
  }
  data[key] = input[key].trim();
}

function readStatus(input, fields, data, partial) {
  if (!Object.prototype.hasOwnProperty.call(input, 'status')) {
    if (!partial) {
      data.status = 'draft';
    }
    return;
  }
  const value = input.status;
  let valid = false;
  for (let i = 0; i < DELIVERABLE_STATUSES.length; i += 1) {
    if (DELIVERABLE_STATUSES[i] === value) {
      valid = true;
      break;
    }
  }
  if (!valid) {
    fields.status = "L'estat no és vàlid.";
    return;
  }
  data.status = value;
}

export function validateDeliverableInput(input, partial) {
  const fields = {};
  const data = {};
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  if (!partial || Object.prototype.hasOwnProperty.call(input, 'title')) {
    readRequiredText(input, 'title', fields, data, 'El títol és obligatori.');
  }
  readOptionalText(input, 'path', fields, data, 'La ruta no és vàlida.');
  readOptionalText(input, 'description', fields, data, 'La descripció no és vàlida.');
  readStatus(input, fields, data, partial);
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function mapDeliverable(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    path: row.path,
    status: row.status,
    createdAt: row.created_at,
  };
}
