// Rutas de reuniones; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createMeetingsRoutes(controller) {
  const router = Router();
  router.get('/meetings', controller.list);
  router.post('/meetings', controller.create);
  router.get('/meetings/:id', controller.getById);
  router.post('/meetings/:id/messages', controller.addMessage);
  router.post('/meetings/:id/close', controller.close);
  return router;
}
