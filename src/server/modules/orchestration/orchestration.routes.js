// Rutas de orchestration; Express 5 las monta bajo /api.

import { Router } from 'express';

export function createOrchestrationRoutes(controller) {
  const router = Router();
  router.post('/projects/:id/plan', controller.plan);
  return router;
}
