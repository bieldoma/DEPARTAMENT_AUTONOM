// Controlador de autorizaciones: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createApprovalsController(service) {
  async function listHandler(req, res) {
    res.status(200).json({ data: await service.list(req.query.status) });
  }

  async function createHandler(req, res) {
    res.status(201).json({ data: await service.create(req.body) });
  }

  async function approveHandler(req, res) {
    res.status(200).json({ data: await service.approve(req.params.id) });
  }

  async function rejectHandler(req, res) {
    res.status(200).json({ data: await service.reject(req.params.id) });
  }

  return {
    list: asyncHandler(listHandler),
    create: asyncHandler(createHandler),
    approve: asyncHandler(approveHandler),
    reject: asyncHandler(rejectHandler),
  };
}
