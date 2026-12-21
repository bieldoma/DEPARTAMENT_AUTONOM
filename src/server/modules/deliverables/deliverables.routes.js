// Rutas de documentación y entregables; Express 5 las monta bajo /api.

import { Router } from 'express';

export function createDeliverablesRoutes(controller) {
  const router = Router();
  router.get('/projects/:id/documents', controller.listDocuments);
  router.post('/projects/:id/documents', controller.createDocument);
  router.patch('/projects/:id/documents', controller.updateDocument);
  router.patch('/projects/:id/documents/:documentId', controller.updateDocument);
  router.get('/projects/:id/deliverables', controller.listDeliverables);
  router.post('/projects/:id/deliverables', controller.createDeliverable);
  router.patch('/projects/:id/deliverables', controller.updateDeliverable);
  router.patch('/projects/:id/deliverables/:deliverableId', controller.updateDeliverable);
  return router;
}
