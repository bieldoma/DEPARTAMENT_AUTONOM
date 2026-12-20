import { Router } from 'express';

export function createCoreRoutes(controller) {
  const router = Router();
  router.get('/health', controller.health);
  return router;
}
