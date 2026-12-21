// Modelo de clientes y servicios: validación en el borde y normalización de filas (BD snake_case, API camelCase).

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

export function validateClientInput(input, partial) {
  const fields = {};
  const data = {};
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  if (!partial || Object.prototype.hasOwnProperty.call(input, 'name')) {
    readRequiredText(input, 'name', fields, data, 'El nom és obligatori.');
  }
  readOptionalText(input, 'contact', fields, data, 'El contacte no és vàlid.');
  readOptionalText(input, 'notes', fields, data, 'Les notes no són vàlides.');
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function validateServiceInput(input, partial) {
  const fields = {};
  const data = {};
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  if (!partial || Object.prototype.hasOwnProperty.call(input, 'name')) {
    readRequiredText(input, 'name', fields, data, 'El nom és obligatori.');
  }
  readOptionalText(input, 'description', fields, data, 'La descripció no és vàlida.');
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function mapClient(row, projects) {
  const client = {
    id: row.id,
    name: row.name,
    contact: row.contact,
    notes: row.notes,
    createdAt: row.created_at,
  };
  client.projects = projects || [];
  return client;
}

export function mapClientProject(row) {
  return { id: row.project_id, name: row.project_name, status: row.project_status };
}

export function mapService(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
  };
}
