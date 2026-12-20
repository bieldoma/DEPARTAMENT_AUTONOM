// Rutas de recursos 3D; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createDesign3DRoutes(controller) {
  const router = Router();
  router.post('/projects/:id/design-3d', controller.register);
  return router;
}
