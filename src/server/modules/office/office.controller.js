import { asyncHandler } from '../../shared/async-handler.js';

export function createOfficeController(service) {
  async function stateHandler(req, res) {
    res.status(200).json({ data: await service.getState() });
  }

  return { state: asyncHandler(stateHandler) };
}
