// Controlador de clientes y servicios: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createClientsController(service) {
  async function listHandler(req, res) {
    res.status(200).json({ data: await service.list() });
  }

  async function createHandler(req, res) {
    res.status(201).json({ data: await service.create(req.body) });
  }

  async function updateHandler(req, res) {
    res.status(200).json({ data: await service.update(req.params.id, req.body) });
  }

  async function listServicesHandler(req, res) {
    res.status(200).json({ data: await service.listServices() });
  }

  async function createServiceHandler(req, res) {
    res.status(201).json({ data: await service.createService(req.body) });
  }

  async function updateServiceHandler(req, res) {
    res.status(200).json({ data: await service.updateService(req.params.id, req.body) });
  }

  return {
    list: asyncHandler(listHandler),
    create: asyncHandler(createHandler),
    update: asyncHandler(updateHandler),
    listServices: asyncHandler(listServicesHandler),
    createService: asyncHandler(createServiceHandler),
    updateService: asyncHandler(updateServiceHandler),
  };
}
