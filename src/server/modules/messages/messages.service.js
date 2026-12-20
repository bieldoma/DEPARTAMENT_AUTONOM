// Servicio de mensajes: valida, orquesta el repositorio y emite message.created por el bus.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapConversation, validateConversationInput } from './conversation.model.js';
import { mapMessage, validateMessageInput } from './message.model.js';

export function createMessagesService(repository, bus) {
  function requireId(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    return id;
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
    return message;
  }

  async function listActivity() {
    const rows = await repository.listActivity();
    const activity = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      activity.push({
        id: row.id,
        type: row.type,
        agentId: row.agent_id,
        projectId: row.project_id,
        taskId: row.task_id,
        payload: row.payload,
        createdAt: row.created_at,
      });
    }
    return activity;
  }

  return { listConversations, createConversation, listMessages, createMessage, listActivity };
}
