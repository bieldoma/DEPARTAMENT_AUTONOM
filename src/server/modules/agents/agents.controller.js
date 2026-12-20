import { asyncHandler } from '../../shared/async-handler.js';

export function createAgentsController(service) {
  async function listHandler(req, res) {
    res.status(200).json({ data: await service.list() });
  }

  async function getByIdHandler(req, res) {
    res.status(200).json({ data: await service.getById(req.params.id) });
  }

  async function listDepartmentsHandler(req, res) {
    res.status(200).json({ data: await service.listDepartments() });
  }

  return {
    list: asyncHandler(listHandler),
    getById: asyncHandler(getByIdHandler),
    listDepartments: asyncHandler(listDepartmentsHandler),
  };
}
