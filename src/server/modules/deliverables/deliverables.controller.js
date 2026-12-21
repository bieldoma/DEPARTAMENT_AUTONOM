// Controlador de documentos y entregables: traduce HTTP a llamadas al servicio y devuelve { data }.

import { asyncHandler } from '../../shared/async-handler.js';

// La spec no fija el id en la URL del PATCH; se acepta en el path o en el cuerpo.
function readTargetId(req) {
  if (req.params.documentId !== undefined) {
    return req.params.documentId;
  }
  if (req.params.deliverableId !== undefined) {
    return req.params.deliverableId;
  }
  if (req.body && req.body.id !== undefined) {
    return req.body.id;
  }
  return null;
}

export function createDeliverablesController(service) {
  async function listDocumentsHandler(req, res) {
    res.status(200).json({ data: await service.listDocuments(req.params.id) });
  }

  async function createDocumentHandler(req, res) {
    res.status(201).json({ data: await service.createDocument(req.params.id, req.body) });
  }

  async function updateDocumentHandler(req, res) {
    res.status(200).json({ data: await service.updateDocument(req.params.id, readTargetId(req), req.body) });
  }

  async function listDeliverablesHandler(req, res) {
    res.status(200).json({ data: await service.listDeliverables(req.params.id) });
  }

  async function createDeliverableHandler(req, res) {
    res.status(201).json({ data: await service.createDeliverable(req.params.id, req.body) });
  }

  async function updateDeliverableHandler(req, res) {
    res.status(200).json({ data: await service.updateDeliverable(req.params.id, readTargetId(req), req.body) });
  }

  return {
    listDocuments: asyncHandler(listDocumentsHandler),
    createDocument: asyncHandler(createDocumentHandler),
    updateDocument: asyncHandler(updateDocumentHandler),
    listDeliverables: asyncHandler(listDeliverablesHandler),
    createDeliverable: asyncHandler(createDeliverableHandler),
    updateDeliverable: asyncHandler(updateDeliverableHandler),
  };
}
