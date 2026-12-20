// Modelo de mensajes: constantes, validación en el borde y mapeo de filas.

export const SENDER_TYPES = ['owner', 'agent'];

function containsValue(values, value) {
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === value) {
      return true;
    }
  }
  return false;
}

export function validateMessageInput(input) {
  const fields = {};
  const data = { sender_agent_id: null, content: '' };
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  if (typeof input.body === 'string' && input.body.trim().length > 0) {
    data.content = input.body.trim();
  } else {
    fields.body = 'El missatge és obligatori.';
  }
  let senderType = 'owner';
  if (Object.prototype.hasOwnProperty.call(input, 'senderType')) {
    if (typeof input.senderType === 'string') {
      senderType = input.senderType.trim();
    } else {
      fields.senderType = 'El remitent no és vàlid.';
    }
  }
  if (!containsValue(SENDER_TYPES, senderType)) {
    fields.senderType = 'El remitent no és vàlid.';
  }
  if (senderType === 'agent') {
    const senderId = Number(input.senderId);
    if (Number.isInteger(senderId) && senderId > 0) {
      data.sender_agent_id = senderId;
    } else {
      fields.senderId = "L'agent remitent és obligatori.";
    }
  }
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function mapMessage(row) {
  let senderId = null;
  let senderType = 'owner';
  if (row.sender_agent_id !== null) {
    senderId = row.sender_agent_id;
    senderType = 'agent';
  }
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId,
    senderType,
    body: row.content,
    createdAt: row.created_at,
  };
}
