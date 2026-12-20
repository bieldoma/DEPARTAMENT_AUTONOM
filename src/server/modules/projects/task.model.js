// Modelo de tareas: validación en el borde y normalización de filas (BD snake_case, API camelCase).

const TEXT_FIELDS = [
  { key: 'title', column: 'title', required: true, message: 'El títol és obligatori.' },
  { key: 'description', column: 'description', required: false, message: 'La descripció no és vàlida.' },
  { key: 'priority', column: 'priority', required: false, message: 'La prioritat no és vàlida.' },
  { key: 'status', column: 'status', required: false, message: "L'estat no és vàlid." },
  { key: 'requestedBy', column: 'requested_by', required: false, message: 'El sol·licitant no és vàlid.' },
  { key: 'executedBy', column: 'executed_by', required: false, message: "L'executor no és vàlid." },
  { key: 'validatedBy', column: 'validated_by_name', required: false, message: 'El validador no és vàlid.' },
  { key: 'result', column: 'result', required: false, message: 'El resultat no és vàlid.' },
];

const REFERENCE_FIELDS = [
  { key: 'parentId', column: 'parent_task_id' },
  { key: 'assigneeId', column: 'assignee_id' },
  { key: 'departmentId', column: 'department_id' },
];

function isPositiveId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0;
}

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
  if (isPositiveId(value)) {
    data[field.column] = Number(value);
    return;
  }
  fields[field.key] = 'La referència no és vàlida.';
}

function readDependsOn(input, fields, data) {
  if (!Object.prototype.hasOwnProperty.call(input, 'dependsOn')) {
    return;
  }
  const value = input.dependsOn;
  if (value === null) {
    data.depends_on = [];
    return;
  }
  if (Array.isArray(value) === false) {
    fields.dependsOn = 'Les dependències no són vàlides.';
    return;
  }
  const ids = [];
  for (let i = 0; i < value.length; i += 1) {
    if (!isPositiveId(value[i])) {
      fields.dependsOn = 'Les dependències no són vàlides.';
      return;
    }
    ids.push(Number(value[i]));
  }
  data.depends_on = ids;
}

function collectTask(input, partial) {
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
  readDependsOn(input, fields, data);
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function validateTaskInput(input) {
  return collectTask(input, false);
}

export function validateTaskUpdate(input) {
  return collectTask(input, true);
}

export function mapTask(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    parentId: row.parent_task_id,
    dependsOn: row.depends_on,
    title: row.title,
    description: row.description,
    priority: row.priority,
    status: row.status,
    assigneeId: row.assignee_id,
    departmentId: row.department_id,
    requestedBy: row.requested_by,
    executedBy: row.executed_by,
    validatedBy: row.validated_by_name,
    result: row.result,
  };
}
