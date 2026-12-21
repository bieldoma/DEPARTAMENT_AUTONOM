// Servicio de documentación y entregables: valida, orquesta el repositorio y emite cada cambio.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapDeliverable, validateDeliverableInput } from './deliverable.model.js';
import { mapDocument, validateDocumentInput } from './document.model.js';

export function createDeliverablesService(repository, bus) {
  function requireId(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    return id;
  }

  async function requireProject(rawId) {
    const id = requireId(rawId);
    if (!(await repository.projectExists(id))) {
      throw new HttpError(404, 'NOT_FOUND', 'El projecte no existeix.');
    }
    return id;
  }

  function emit(type, payload) {
    if (bus) {
      bus.emit(type, payload);
    }
  }

  // La validación la registra Calidad: se resuelve su agente desde la BD, nunca un id fijo.
  async function applyValidation(data) {
    if (!Object.prototype.hasOwnProperty.call(data, 'status')) {
      return;
    }
    if (data.status === 'validated') {
      data.validatedBy = await repository.findQualityAgentId();
      return;
    }
    data.validatedBy = null;
  }

  async function listDocuments(rawProjectId) {
    const projectId = await requireProject(rawProjectId);
    const rows = await repository.listDocuments(projectId);
    const documents = [];
    for (let i = 0; i < rows.length; i += 1) {
      documents.push(mapDocument(rows[i]));
    }
    return documents;
  }

  async function createDocument(rawProjectId, input) {
    const projectId = await requireProject(rawProjectId);
    const result = validateDocumentInput(input, false);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades del document no són vàlides.', result.fields);
    }
    await applyValidation(result.data);
    const document = mapDocument(await repository.insertDocument(projectId, result.data));
    emit('document.created', { id: document.id, projectId: document.projectId, status: document.status });
    return document;
  }

  async function updateDocument(rawProjectId, rawId, input) {
    const projectId = await requireProject(rawProjectId);
    const id = requireId(rawId);
    const result = validateDocumentInput(input, true);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades del document no són vàlides.', result.fields);
    }
    await applyValidation(result.data);
    const row = await repository.updateDocument(projectId, id, result.data);
    if (row === null || String(row.project_id) !== String(projectId)) {
      throw new HttpError(404, 'NOT_FOUND', 'El document no existeix.');
    }
    const document = mapDocument(row);
    emit('document.updated', { id: document.id, projectId: document.projectId, status: document.status });
    return document;
  }

  async function listDeliverables(rawProjectId) {
    const projectId = await requireProject(rawProjectId);
    const rows = await repository.listDeliverables(projectId);
    const deliverables = [];
    for (let i = 0; i < rows.length; i += 1) {
      deliverables.push(mapDeliverable(rows[i]));
    }
    return deliverables;
  }

  async function createDeliverable(rawProjectId, input) {
    const projectId = await requireProject(rawProjectId);
    const result = validateDeliverableInput(input, false);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades de l\'entregable no són vàlides.', result.fields);
    }
    const deliverable = mapDeliverable(await repository.insertDeliverable(projectId, result.data));
    emit('deliverable.created', { id: deliverable.id, projectId: deliverable.projectId, status: deliverable.status });
    return deliverable;
  }

  async function updateDeliverable(rawProjectId, rawId, input) {
    const projectId = await requireProject(rawProjectId);
    const id = requireId(rawId);
    const result = validateDeliverableInput(input, true);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades de l\'entregable no són vàlides.', result.fields);
    }
    const row = await repository.updateDeliverable(projectId, id, result.data);
    if (row === null || String(row.project_id) !== String(projectId)) {
      throw new HttpError(404, 'NOT_FOUND', 'L\'entregable no existeix.');
    }
    const deliverable = mapDeliverable(row);
    emit('deliverable.updated', { id: deliverable.id, projectId: deliverable.projectId, status: deliverable.status });
    return deliverable;
  }

  return {
    listDocuments,
    createDocument,
    updateDocument,
    listDeliverables,
    createDeliverable,
    updateDeliverable,
  };
}
