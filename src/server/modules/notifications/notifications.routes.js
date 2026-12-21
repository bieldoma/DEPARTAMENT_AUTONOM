// Rutas de notificaciones; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createNotificationsRoutes(controller) {
  const router = Router();
  router.get('/notifications', controller.list);
  router.post('/notifications/:id/read', controller.markRead);
  return router;
}
