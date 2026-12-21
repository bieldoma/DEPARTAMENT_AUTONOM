// Rutas de clientes y servicios; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createClientsRoutes(controller) {
  const router = Router();
  router.get('/clients', controller.list);
  router.post('/clients', controller.create);
  router.patch('/clients/:id', controller.update);
  router.get('/services', controller.listServices);
  router.post('/services', controller.createService);
  router.patch('/services/:id', controller.updateService);
  return router;
}
