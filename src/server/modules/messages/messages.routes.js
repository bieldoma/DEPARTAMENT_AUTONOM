// Rutas de mensajes; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createMessagesRoutes(controller) {
  const router = Router();
  router.get('/conversations', controller.listConversations);
  router.post('/conversations', controller.createConversation);
  router.get('/conversations/:id/messages', controller.listMessages);
  router.post('/conversations/:id/messages', controller.createMessage);
  router.get('/activity', controller.listActivity);
  return router;
}
