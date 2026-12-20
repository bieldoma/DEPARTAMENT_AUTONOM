// Controlador de orchestration: traduce la petición HTTP al servicio del flujo.

import { asyncHandler } from '../../shared/async-handler.js';

export function createOrchestrationController(service) {
  async function planHandler(req, res) {
    const result = await service.plan(req.params.id, req.body);
    res.status(200).json({ data: result });
  }

  async function encargoHandler(req, res) {
    const result = await service.encargo(req.body);
    res.status(200).json({ data: result });
  }

  return { plan: asyncHandler(planHandler), encargo: asyncHandler(encargoHandler) };
}
