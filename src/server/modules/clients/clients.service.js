// Servicio de clientes y servicios: valida, orquesta el repositorio y emite cada cambio por el bus.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapClient, mapClientProject, mapService, validateClientInput, validateServiceInput } from './client.model.js';

export function createClientsService(repository, bus) {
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

  async function list() {
    const rows = await repository.listClientsWithProjects();
    const clients = [];
    let current = null;
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      if (current === null || current.id !== row.id) {
        current = mapClient(row);
        clients.push(current);
      }
      if (row.project_id !== null) {
        current.projects.push(mapClientProject(row));
      }
    }
    return clients;
  }

  async function create(input) {
    const result = validateClientInput(input, false);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades del client no són vàlides.', result.fields);
    }
    const client = mapClient(await repository.insertClient(result.data));
    emit('client.created', { id: client.id, name: client.name });
    return client;
  }

  async function update(rawId, input) {
    const id = requireId(rawId);
    const result = validateClientInput(input, true);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades del client no són vàlides.', result.fields);
    }
    const row = await repository.updateClient(id, result.data);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'El client no existeix.');
    }
    const client = mapClient(row);
    emit('client.updated', { id: client.id, name: client.name });
    return client;
  }

  async function listServices() {
    const rows = await repository.listServices();
    const services = [];
    for (let i = 0; i < rows.length; i += 1) {
      services.push(mapService(rows[i]));
    }
    return services;
  }

  async function createService(input) {
    const result = validateServiceInput(input, false);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades del servei no són vàlides.', result.fields);
    }
    const service = mapService(await repository.insertService(result.data));
    emit('service.created', { id: service.id, name: service.name });
    return service;
  }

  async function updateService(rawId, input) {
    const id = requireId(rawId);
    const result = validateServiceInput(input, true);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades del servei no són vàlides.', result.fields);
    }
    const row = await repository.updateService(id, result.data);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'El servei no existeix.');
    }
    const service = mapService(row);
    emit('service.updated', { id: service.id, name: service.name });
    return service;
  }

  return { list, create, update, listServices, createService, updateService };
}
