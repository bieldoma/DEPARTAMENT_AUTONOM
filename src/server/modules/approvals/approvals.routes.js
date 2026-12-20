// Rutas de autorizaciones; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createApprovalsRoutes(controller) {
  const router = Router();
  router.get('/approvals', controller.list);
  router.post('/approvals', controller.create);
  router.post('/approvals/:id/approve', controller.approve);
  router.post('/approvals/:id/reject', controller.reject);
  return router;
}
