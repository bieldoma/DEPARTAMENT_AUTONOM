// Controlador de mensajes: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createMessagesController(service) {
  async function listConversationsHandler(req, res) {
    res.status(200).json({ data: await service.listConversations() });
  }

  async function createConversationHandler(req, res) {
    res.status(201).json({ data: await service.createConversation(req.body) });
  }

  async function listMessagesHandler(req, res) {
    res.status(200).json({ data: await service.listMessages(req.params.id) });
  }

  async function createMessageHandler(req, res) {
    res.status(201).json({ data: await service.createMessage(req.params.id, req.body) });
  }

  async function listActivityHandler(req, res) {
    res.status(200).json({
      data: await service.listActivity(req.query.projectId, req.query.agentId),
    });
  }

  return {
    listConversations: asyncHandler(listConversationsHandler),
    createConversation: asyncHandler(createConversationHandler),
    listMessages: asyncHandler(listMessagesHandler),
    createMessage: asyncHandler(createMessageHandler),
    listActivity: asyncHandler(listActivityHandler),
  };
}
