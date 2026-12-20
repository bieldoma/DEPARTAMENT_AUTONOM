// Servicio de autorizaciones: valida, mueve al agente a espera de instrucciones y emite eventos.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapApproval, validateApprovalInput, validateStatusFilter } from './approval.model.js';

export function createApprovalsService(repository, agentsService, bus) {
  function requireId(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    return id;
  }

  function emit(type, payload) {
    if (bus) {
      bus.emit(type, payload);
    }
  }

  async function list(rawStatus) {
    const result = validateStatusFilter(rawStatus);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const rows = await repository.list(result.status);
    const approvals = [];
    for (let i = 0; i < rows.length; i += 1) {
      approvals.push(mapApproval(rows[i]));
    }
    return approvals;
  }

  async function create(input) {
    const result = validateApprovalInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const approval = mapApproval(await repository.create(result.data));
    if (approval.agentId !== null && agentsService && typeof agentsService.changeStatus === 'function') {
      await agentsService.changeStatus(approval.agentId, { status: 'waiting_instructions' });
    }
    emit('approval.created', approval);
    return approval;
  }

  async function resolve(rawId, status) {
    const id = requireId(rawId);
    const row = await repository.resolve(id, status);
    if (row !== null) {
      const approval = mapApproval(row);
      emit('approval.resolved', approval);
      return approval;
    }
    if ((await repository.findById(id)) === null) {
      throw new HttpError(404, 'NOT_FOUND', "L'autorització no existeix.");
    }
    throw new HttpError(409, 'CONFLICT', 'L\'autorització ja està resolta.');
  }

  async function approve(rawId) {
    return resolve(rawId, 'approved');
  }

  async function reject(rawId) {
    return resolve(rawId, 'rejected');
  }

  return { list, create, approve, reject };
}
