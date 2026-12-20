import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { validateStatusChange } from './agent.model.js';
import { mapAgent, mapDepartment } from './utils/agent.mapper.js';

export function createAgentsService(repository, bus) {
  async function list() {
    const rows = await repository.list();
    const agents = [];
    for (let i = 0; i < rows.length; i += 1) {
      agents.push(mapAgent(rows[i]));
    }
    return agents;
  }

  async function getById(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    const row = await repository.findById(id);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', "L'agent no existeix.");
    }
    return mapAgent(row);
  }

  async function listDepartments() {
    const rows = await repository.listDepartments();
    const departments = [];
    for (let i = 0; i < rows.length; i += 1) {
      departments.push(mapDepartment(rows[i]));
    }
    return departments;
  }

  async function changeStatus(rawId, input) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    const result = validateStatusChange(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const row = await repository.updateStatus(id, result.data.status);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', "L'agent no existeix.");
    }
    const agent = mapAgent(row);
    if (bus) {
      bus.emit('agent.updated', agent);
    }
    return agent;
  }

  return { list, getById, listDepartments, changeStatus };
}
