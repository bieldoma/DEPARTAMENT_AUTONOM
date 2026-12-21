// Modelo de proyectos: validación en el borde y normalización de filas (BD snake_case, API camelCase).

const TEXT_FIELDS = [
  { key: 'name', column: 'name', required: true, message: 'El nom és obligatori.' },
  { key: 'description', column: 'description', required: false, message: 'La descripció no és vàlida.' },
  { key: 'clientName', column: 'client', required: false, message: 'El client no és vàlid.' },
  { key: 'goals', column: 'objectives', required: false, message: 'Els objectius no són vàlids.' },
  { key: 'requirements', column: 'requirements', required: false, message: 'Els requisits no són vàlids.' },
  { key: 'plan', column: 'plan', required: false, message: 'El pla no és vàlid.' },
  { key: 'status', column: 'status', required: false, message: "L'estat no és vàlid." },
];

const REFERENCE_FIELDS = [
  { key: 'departmentId', column: 'responsible_department_id' },
  { key: 'clientId', column: 'client_id' },
];

function readText(input, field, partial, fields, data) {
  const present = Object.prototype.hasOwnProperty.call(input, field.key);
  const required = field.required && !partial;
  if (!present) {
    if (required) {
      fields[field.key] = field.message;
    }
    return;
  }
  const value = input[field.key];
  if (value === null && !required) {
    data[field.column] = null;
    return;
  }
  if (typeof value !== 'string') {
    fields[field.key] = field.message;
    return;
  }
  const text = value.trim();
  if (text.length === 0) {
    if (required) {
      fields[field.key] = field.message;
    }
    return;
  }
  data[field.column] = text;
}

function readReference(input, field, fields, data) {
  if (!Object.prototype.hasOwnProperty.call(input, field.key)) {
    return;
  }
  const value = input[field.key];
  if (value === null) {
    data[field.column] = null;
    return;
  }
  const id = Number(value);
  if (Number.isInteger(id) && id > 0) {
    data[field.column] = id;
    return;
  }
  fields[field.key] = 'La referència no és vàlida.';
}

function collectProject(input, partial) {
  const fields = {};
  const data = {};
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  for (let i = 0; i < TEXT_FIELDS.length; i += 1) {
    readText(input, TEXT_FIELDS[i], partial, fields, data);
  }
  for (let i = 0; i < REFERENCE_FIELDS.length; i += 1) {
    readReference(input, REFERENCE_FIELDS[i], fields, data);
  }
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function validateProjectInput(input) {
  return collectProject(input, false);
}

export function validateProjectUpdate(input) {
  return collectProject(input, true);
}

export function mapProject(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    clientName: row.client,
    goals: row.objectives,
    requirements: row.requirements,
    departmentId: row.responsible_department_id,
    clientId: row.client_id,
    plan: row.plan,
    status: row.status,
    progress: row.progress,
  };
}
