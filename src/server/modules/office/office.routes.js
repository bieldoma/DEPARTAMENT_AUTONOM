import { Router } from 'express';

export function createOfficeRoutes(controller) {
  const router = Router();
  router.get('/state', controller.state);
  return router;
}
