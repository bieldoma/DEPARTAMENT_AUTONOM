// Controlador de diseño 3D: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createDesign3DController(service) {
  async function registerHandler(req, res) {
    res.status(201).json({ data: await service.register(req.params.id, req.body) });
  }

  return { register: asyncHandler(registerHandler) };
}
