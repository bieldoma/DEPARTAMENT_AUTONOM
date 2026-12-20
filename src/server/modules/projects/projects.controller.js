// Controlador de proyectos: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createProjectsController(service) {
  async function listHandler(req, res) {
    res.status(200).json({ data: await service.list() });
  }

  async function getByIdHandler(req, res) {
    res.status(200).json({ data: await service.getById(req.params.id) });
  }

  async function createHandler(req, res) {
    res.status(201).json({ data: await service.create(req.body) });
  }

  async function updateHandler(req, res) {
    res.status(200).json({ data: await service.update(req.params.id, req.body) });
  }

  async function listRevisionsHandler(req, res) {
    res.status(200).json({ data: await service.listRevisions(req.params.id) });
  }

  async function listTasksHandler(req, res) {
    res.status(200).json({ data: await service.listTasks(req.params.id) });
  }

  async function createTaskHandler(req, res) {
    res.status(201).json({ data: await service.createTask(req.params.id, req.body) });
  }

  async function updateTaskHandler(req, res) {
    res.status(200).json({ data: await service.updateTask(req.params.id, req.body) });
  }

  async function removeTaskHandler(req, res) {
    res.status(200).json({ data: await service.removeTask(req.params.id) });
  }

  return {
    list: asyncHandler(listHandler),
    getById: asyncHandler(getByIdHandler),
    create: asyncHandler(createHandler),
    update: asyncHandler(updateHandler),
    listRevisions: asyncHandler(listRevisionsHandler),
    listTasks: asyncHandler(listTasksHandler),
    createTask: asyncHandler(createTaskHandler),
    updateTask: asyncHandler(updateTaskHandler),
    removeTask: asyncHandler(removeTaskHandler),
  };
}
