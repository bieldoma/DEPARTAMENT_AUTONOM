// Modelo de conversaciones: constantes, validación en el borde y mapeo de filas.

export const CONVERSATION_KINDS = ['ceo', 'agent', 'meeting'];

function containsValue(values, value) {
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === value) {
      return true;
    }
  }
  return false;
}

export function validateConversationInput(input) {
  const fields = {};
  const data = { kind: 'ceo', project_id: null, title: null };
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  let kind = 'ceo';
  if (Object.prototype.hasOwnProperty.call(input, 'type')) {
    if (typeof input.type === 'string') {
      kind = input.type.trim();
    } else {
      fields.type = 'El tipus de conversa no és vàlid.';
    }
  }
  if (!containsValue(CONVERSATION_KINDS, kind)) {
    fields.type = 'El tipus de conversa no és vàlid.';
  }
  data.kind = kind;
  if (Object.prototype.hasOwnProperty.call(input, 'projectId') && input.projectId !== null) {
    const projectId = Number(input.projectId);
    if (Number.isInteger(projectId) && projectId > 0) {
      data.project_id = projectId;
    } else {
      fields.projectId = 'El projecte no és vàlid.';
    }
  }
  if (Object.prototype.hasOwnProperty.call(input, 'title') && input.title !== null) {
    if (typeof input.title === 'string') {
      data.title = input.title.trim();
    } else {
      fields.title = 'El títol no és vàlid.';
    }
  }
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function mapConversation(row) {
  return {
    id: row.id,
    type: row.kind,
    projectId: row.project_id,
    title: row.title,
    createdAt: row.created_at,
  };
}
