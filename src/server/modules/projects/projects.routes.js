// Rutas de proyectos y tareas; Express 5 monta estas rutas bajo /api.

import { Router } from 'express';

export function createProjectsRoutes(controller) {
  const router = Router();
  router.get('/projects', controller.list);
  router.post('/projects', controller.create);
  router.get('/projects/:id/revisions', controller.listRevisions);
  router.get('/projects/:id/tasks', controller.listTasks);
  router.post('/projects/:id/tasks', controller.createTask);
  router.get('/projects/:id', controller.getById);
  router.patch('/projects/:id', controller.update);
  router.patch('/tasks/:id', controller.updateTask);
  router.delete('/tasks/:id', controller.removeTask);
  return router;
}
