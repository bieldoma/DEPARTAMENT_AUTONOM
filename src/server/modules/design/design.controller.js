// Controlador de diseño: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createDesignController(service) {
  async function registerHandler(req, res) {
    res.status(201).json({ data: await service.register(req.params.id, req.body) });
  }

  return { register: asyncHandler(registerHandler) };
}
