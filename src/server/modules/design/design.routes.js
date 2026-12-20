// Rutas de documentos de diseño; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createDesignRoutes(controller) {
  const router = Router();
  router.post('/projects/:id/design', controller.register);
  return router;
}
