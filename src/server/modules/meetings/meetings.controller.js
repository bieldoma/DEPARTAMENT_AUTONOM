// Controlador de reuniones: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createMeetingsController(service) {
  async function listHandler(req, res) {
    res.status(200).json({ data: await service.list() });
  }

  async function getByIdHandler(req, res) {
    res.status(200).json({ data: await service.getById(req.params.id) });
  }

  async function createHandler(req, res) {
    res.status(201).json({ data: await service.create(req.body) });
  }

  async function addMessageHandler(req, res) {
    res.status(201).json({ data: await service.addMessage(req.params.id, req.body) });
  }

  async function closeHandler(req, res) {
    res.status(200).json({ data: await service.close(req.params.id, req.body) });
  }

  return {
    list: asyncHandler(listHandler),
    getById: asyncHandler(getByIdHandler),
    create: asyncHandler(createHandler),
    addMessage: asyncHandler(addMessageHandler),
    close: asyncHandler(closeHandler),
  };
}
