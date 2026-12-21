// Controlador de notificaciones: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

export function createNotificationsController(service) {
  async function listHandler(req, res) {
    res.status(200).json({ data: await service.list(req.query.unread) });
  }

  async function markReadHandler(req, res) {
    res.status(200).json({ data: await service.markRead(req.params.id) });
  }

  return {
    list: asyncHandler(listHandler),
    markRead: asyncHandler(markReadHandler),
  };
}
