import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function findById(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (String(items[i].id) === String(id)) {
      return items[i];
    }
  }
  return null;
}

function findByName(items, name) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].name === name) {
      return items[i];
    }
  }
  return null;
}

describe('clients i serveis', function () {
  let ctx = null;
  const createdClientIds = [];
  const createdServiceIds = [];
  const createdProjectIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
    createdClientIds.length = 0;
    createdServiceIds.length = 0;
    createdProjectIds.length = 0;
  });

  afterEach(async function onAfterEach() {
    for (let i = 0; i < createdProjectIds.length; i += 1) {
      const id = String(createdProjectIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE payload->>'projectId' = $1 OR (type = 'project.updated' AND payload->>'id' = $1)",
        [id]
      );
      await testPool.query('DELETE FROM projects WHERE id = $1', [createdProjectIds[i]]);
    }
    for (let i = 0; i < createdClientIds.length; i += 1) {
      const id = String(createdClientIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE type IN ('client.created', 'client.updated') AND payload->>'id' = $1",
        [id]
      );
      await testPool.query('DELETE FROM clients WHERE id = $1', [createdClientIds[i]]);
    }
    for (let i = 0; i < createdServiceIds.length; i += 1) {
      const id = String(createdServiceIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE type IN ('service.created', 'service.updated') AND payload->>'id' = $1",
        [id]
      );
      await testPool.query('DELETE FROM services WHERE id = $1', [createdServiceIds[i]]);
    }
    createdClientIds.length = 0;
    createdServiceIds.length = 0;
    createdProjectIds.length = 0;
  });

  it("T005-crea i edita un client i li associa projectes", async function () {
    const name = uniqueName('Client');
    const createResponse = await ctx.request('/api/clients', {
      method: 'POST',
      body: { name: name, contact: 'maria@example.test', notes: 'Client preferent' },
    });
    expect(createResponse.status).toBe(201);
    const client = createResponse.body.data;
    createdClientIds.push(client.id);
    expect(client.name).toBe(name);
    expect(client.contact).toBe('maria@example.test');
    expect(client.notes).toBe('Client preferent');
    expect(client.projects).toEqual([]);
    expect(typeof client.createdAt).toBe('string');

    const patchResponse = await ctx.request('/api/clients/' + client.id, {
      method: 'PATCH',
      body: { name: name + ' SL', contact: 'pere@example.test', notes: 'Actualitzat' },
    });
    expect(patchResponse.status).toBe(200);
    expect(patchResponse.body.data.name).toBe(name + ' SL');
    expect(patchResponse.body.data.contact).toBe('pere@example.test');
    expect(patchResponse.body.data.notes).toBe('Actualitzat');

    const projectResponse = await ctx.request('/api/projects', {
      method: 'POST',
      body: { name: uniqueName('Projecte client') },
    });
    expect(projectResponse.status).toBe(201);
    const project = projectResponse.body.data;
    createdProjectIds.push(project.id);
    expect(project.clientId).toBeNull();

    const assignResponse = await ctx.request('/api/projects/' + project.id, {
      method: 'PATCH',
      body: { clientId: client.id },
    });
    expect(assignResponse.status).toBe(200);
    expect(assignResponse.body.data.clientId).toBe(client.id);

    const listResponse = await ctx.request('/api/clients');
    expect(listResponse.status).toBe(200);
    const listed = findById(listResponse.body.data, client.id);
    expect(listed).not.toBeNull();
    expect(listed.name).toBe(name + ' SL');
    expect(listed.projects.length).toBe(1);
    expect(listed.projects[0]).toEqual({
      id: project.id,
      name: project.name,
      status: 'planned',
    });

    const unassignResponse = await ctx.request('/api/projects/' + project.id, {
      method: 'PATCH',
      body: { clientId: null },
    });
    expect(unassignResponse.status).toBe(200);
    expect(unassignResponse.body.data.clientId).toBeNull();
    const afterUnassignResponse = await ctx.request('/api/clients');
    const afterUnassign = findById(afterUnassignResponse.body.data, client.id);
    expect(afterUnassign.projects).toEqual([]);
  });

  it('T005-llista el catàleg de serveis i permet crear-ne i editar-ne', async function () {
    const initialResponse = await ctx.request('/api/services');
    expect(initialResponse.status).toBe(200);
    expect(initialResponse.body.data.length).toBeGreaterThanOrEqual(10);
    expect(findByName(initialResponse.body.data, 'Landing pages')).not.toBeNull();

    const name = uniqueName('Servei');
    const createResponse = await ctx.request('/api/services', {
      method: 'POST',
      body: { name: name, description: 'Manteniment mensual' },
    });
    expect(createResponse.status).toBe(201);
    const service = createResponse.body.data;
    createdServiceIds.push(service.id);
    expect(service.name).toBe(name);
    expect(service.description).toBe('Manteniment mensual');

    const patchResponse = await ctx.request('/api/services/' + service.id, {
      method: 'PATCH',
      body: { description: 'Manteniment i suport' },
    });
    expect(patchResponse.status).toBe(200);
    expect(patchResponse.body.data.name).toBe(name);
    expect(patchResponse.body.data.description).toBe('Manteniment i suport');

    const duplicateResponse = await ctx.request('/api/services', {
      method: 'POST',
      body: { name: name },
    });
    expect(duplicateResponse.status).toBe(409);
    expect(duplicateResponse.body.error).toEqual({
      code: 'CONFLICT',
      message: 'Ja existeix un servei amb aquest nom.',
    });

    const listResponse = await ctx.request('/api/services');
    expect(findByName(listResponse.body.data, name)).not.toBeNull();
  });

  it('T005-valida les dades dels clients i dels serveis', async function () {
    const invalidClient = await ctx.request('/api/clients', {
      method: 'POST',
      body: { contact: 'Sense nom' },
    });
    expect(invalidClient.status).toBe(400);
    expect(invalidClient.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidClient.body.error.fields).toEqual({ name: 'El nom és obligatori.' });

    const name = uniqueName('Client duplicat');
    const createdResponse = await ctx.request('/api/clients', { method: 'POST', body: { name: name } });
    expect(createdResponse.status).toBe(201);
    createdClientIds.push(createdResponse.body.data.id);

    const duplicateClient = await ctx.request('/api/clients', { method: 'POST', body: { name: name } });
    expect(duplicateClient.status).toBe(409);
    expect(duplicateClient.body.error).toEqual({
      code: 'CONFLICT',
      message: 'Ja existeix un client amb aquest nom.',
    });

    const missingClient = await ctx.request('/api/clients/999999999', {
      method: 'PATCH',
      body: { contact: 'Canvi' },
    });
    expect(missingClient.status).toBe(404);
    expect(missingClient.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El client no existeix.',
    });

    const invalidClientId = await ctx.request('/api/clients/abc', {
      method: 'PATCH',
      body: { notes: 'Canvi' },
    });
    expect(invalidClientId.status).toBe(400);
    expect(invalidClientId.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'identificador no és vàlid.",
    });

    const invalidService = await ctx.request('/api/services', {
      method: 'POST',
      body: { description: 'Sense nom' },
    });
    expect(invalidService.status).toBe(400);
    expect(invalidService.body.error.fields).toEqual({ name: 'El nom és obligatori.' });

    const missingService = await ctx.request('/api/services/999999999', {
      method: 'PATCH',
      body: { description: 'Canvi' },
    });
    expect(missingService.status).toBe(404);
    expect(missingService.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El servei no existeix.',
    });

    const invalidServiceId = await ctx.request('/api/services/abc', {
      method: 'PATCH',
      body: { description: 'Canvi' },
    });
    expect(invalidServiceId.status).toBe(400);
    expect(invalidServiceId.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'identificador no és vàlid.",
    });
  });
});
