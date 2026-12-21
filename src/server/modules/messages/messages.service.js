// Servicio de mensajes: valida, orquesta el repositorio y emite message.created por el bus.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapConversation, validateConversationInput } from './conversation.model.js';
import { mapMessage, validateMessageInput } from './message.model.js';

export function createMessagesService(repository, bus, changeHandler) {
  function requireId(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    return id;
  }

  function readProjectId(input) {
    if (input && Object.prototype.hasOwnProperty.call(input, 'projectId')) {
      const id = Number(input.projectId);
      if (Number.isInteger(id) && id > 0) {
        return id;
      }
    }
    return null;
  }

  function emit(type, payload) {
    if (bus) {
      bus.emit(type, payload);
    }
  }

  async function listConversations() {
    const rows = await repository.listConversations();
    const conversations = [];
    for (let i = 0; i < rows.length; i += 1) {
      conversations.push(mapConversation(rows[i]));
    }
    return conversations;
  }

  async function createConversation(input) {
    const result = validateConversationInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    return mapConversation(await repository.createConversation(result.data));
  }

  async function requireConversation(rawId) {
    const id = requireId(rawId);
    if ((await repository.findConversationById(id)) === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La conversa no existeix.');
    }
    return id;
  }

  async function listMessages(rawId) {
    const id = await requireConversation(rawId);
    const rows = await repository.listMessages(id);
    const messages = [];
    for (let i = 0; i < rows.length; i += 1) {
      messages.push(mapMessage(rows[i]));
    }
    return messages;
  }

  async function createMessage(rawId, input) {
    const id = await requireConversation(rawId);
    const result = validateMessageInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const message = mapMessage(await repository.createMessage(id, result.data));
    emit('message.created', message);
    // Solo un mensaje del propietario puede pedir un cambio; las respuestas del CEO no.
    if (changeHandler && message.senderType === 'owner' && typeof repository.findConversationById === 'function') {
      const conversation = await repository.findConversationById(id);
      let projectId = null;
      if (conversation && conversation.project_id !== null) {
        projectId = conversation.project_id;
      }
      const explicitProjectId = readProjectId(input);
      if (explicitProjectId !== null) {
        projectId = explicitProjectId;
      }
      if (projectId !== null) {
        const change = { prompt: message.body };
        if (typeof input.reason === 'string') {
          change.reason = input.reason;
        }
        // La revisió és un efecte secundari: un fall no pot descartar un missatge ja desat.
        try {
          await changeHandler(projectId, change);
        } catch (error) {
          console.error('No s\'ha pogut generar la revisió del missatge:', error.message);
        }
      }
    }
    return message;
  }

  function parseFilter(raw) {
    if (raw === undefined || raw === null || raw === '') {
      return null;
    }
    const id = Number(raw);
    if (Number.isInteger(id) && id > 0) {
      return id;
    }
    throw new HttpError(400, 'VALIDATION_ERROR', 'El filtre no és vàlid.');
  }

  function payloadId(payload, key) {
    if (payload === null || typeof payload !== 'object') {
      return null;
    }
    const id = Number(payload[key]);
    if (Number.isInteger(id) && id > 0) {
      return id;
    }
    return null;
  }

  function eventId(columnValue, payload, key) {
    if (columnValue !== null && columnValue !== undefined) {
      return columnValue;
    }
    return payloadId(payload, key);
  }

  async function listActivity(rawProjectId, rawAgentId) {
    const projectId = parseFilter(rawProjectId);
    const agentId = parseFilter(rawAgentId);
    const rows = await repository.listActivity(projectId, agentId);
    const activity = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      activity.push({
        id: row.id,
        type: row.type,
        agentId: eventId(row.agent_id, row.payload, 'agentId'),
        projectId: eventId(row.project_id, row.payload, 'projectId'),
        taskId: eventId(row.task_id, row.payload, 'taskId'),
        payload: row.payload,
        createdAt: row.created_at,
      });
    }
    return activity;
  }

  return { listConversations, createConversation, listMessages, createMessage, listActivity };
}
