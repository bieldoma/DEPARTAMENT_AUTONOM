import { Router } from 'express';

export function createAgentsRoutes(controller) {
  const router = Router();
  router.get('/agents', controller.list);
  router.get('/agents/:id', controller.getById);
  router.get('/departments', controller.listDepartments);
  return router;
}
