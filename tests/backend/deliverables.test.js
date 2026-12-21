import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function containsId(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (String(items[i].id) === String(id)) {
      return true;
    }
  }
  return false;
}

function findByName(items, name) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].name === name) {
      return items[i];
    }
  }
  return null;
}

describe('documents i lliurables', function () {
  let ctx = null;
  const createdProjectIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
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
    createdProjectIds.length = 0;
  });

  async function createProject() {
    const response = await ctx.request('/api/projects', {
      method: 'POST',
      body: { name: uniqueName('Projecte lliurable') },
    });
    expect(response.status).toBe(201);
    createdProjectIds.push(response.body.data.id);
    return response.body.data;
  }

  it("T006-crea documents i lliurables en un projecte i en valida el cicle d'estats", async function () {
    const project = await createProject();
    const agentsResponse = await ctx.request('/api/agents');
    const qualityAgent = findByName(agentsResponse.body.data, 'Jefe de Calidad');
    expect(qualityAgent).not.toBeNull();

    const title = uniqueName('Documentació tècnica');
    const documentResponse = await ctx.request('/api/projects/' + project.id + '/documents', {
      method: 'POST',
      body: { title: title, path: 'docs/arquitectura.md', kind: 'document' },
    });
    expect(documentResponse.status).toBe(201);
    const document = documentResponse.body.data;
    expect(document.projectId).toBe(project.id);
    expect(document.title).toBe(title);
    expect(document.path).toBe('docs/arquitectura.md');
    expect(document.kind).toBe('document');
    expect(document.status).toBe('draft');
    expect(document.validatedBy).toBeNull();
    expect(typeof document.createdAt).toBe('string');

    const listDocumentsResponse = await ctx.request('/api/projects/' + project.id + '/documents');
    expect(listDocumentsResponse.status).toBe(200);
    expect(containsId(listDocumentsResponse.body.data, document.id)).toBe(true);

    const reviewResponse = await ctx.request('/api/projects/' + project.id + '/documents/' + document.id, {
      method: 'PATCH',
      body: { status: 'in_review' },
    });
    expect(reviewResponse.status).toBe(200);
    expect(reviewResponse.body.data.status).toBe('in_review');
    expect(reviewResponse.body.data.validatedBy).toBeNull();

    const validateResponse = await ctx.request('/api/projects/' + project.id + '/documents/' + document.id, {
      method: 'PATCH',
      body: { status: 'validated' },
    });
    expect(validateResponse.status).toBe(200);
    expect(validateResponse.body.data.status).toBe('validated');
    expect(validateResponse.body.data.validatedBy).toBe(qualityAgent.id);

    const deliverableTitle = uniqueName('Lliurable');
    const deliverableResponse = await ctx.request('/api/projects/' + project.id + '/deliverables', {
      method: 'POST',
      body: { title: deliverableTitle, description: 'Paquet final', path: 'dist/client' },
    });
    expect(deliverableResponse.status).toBe(201);
    const deliverable = deliverableResponse.body.data;
    expect(deliverable.projectId).toBe(project.id);
    expect(deliverable.title).toBe(deliverableTitle);
    expect(deliverable.description).toBe('Paquet final');
    expect(deliverable.path).toBe('dist/client');
    expect(deliverable.status).toBe('draft');
    expect(typeof deliverable.createdAt).toBe('string');

    const listDeliverablesResponse = await ctx.request('/api/projects/' + project.id + '/deliverables');
    expect(listDeliverablesResponse.status).toBe(200);
    expect(listDeliverablesResponse.body.data.length).toBe(1);
    expect(listDeliverablesResponse.body.data[0].title).toBe(deliverableTitle);

    const deliveredResponse = await ctx.request('/api/projects/' + project.id + '/deliverables/' + deliverable.id, {
      method: 'PATCH',
      body: { status: 'delivered' },
    });
    expect(deliveredResponse.status).toBe(200);
    expect(deliveredResponse.body.data.status).toBe('delivered');

    // La validació es torna a calcular: un document validat passa a un altre estat i perd el validador.
    const reopenResponse = await ctx.request('/api/projects/' + project.id + '/documents/' + document.id, {
      method: 'PATCH',
      body: { status: 'in_review' },
    });
    expect(reopenResponse.status).toBe(200);
    expect(reopenResponse.body.data.validatedBy).toBeNull();
  });

  it('T006-valida els documents, els lliurables i el projecte', async function () {
    const project = await createProject();
    const otherProject = await createProject();

    const invalidDocument = await ctx.request('/api/projects/' + project.id + '/documents', {
      method: 'POST',
      body: { path: 'sense-titol.md' },
    });
    expect(invalidDocument.status).toBe(400);
    expect(invalidDocument.body.error.message).toBe('Les dades del document no són vàlides.');
    expect(invalidDocument.body.error.fields).toEqual({ title: 'El títol és obligatori.' });

    const invalidStatus = await ctx.request('/api/projects/' + project.id + '/documents', {
      method: 'POST',
      body: { title: 'Acta', status: 'publicat' },
    });
    expect(invalidStatus.status).toBe(400);
    expect(invalidStatus.body.error.fields).toEqual({ status: "L'estat no és vàlid." });

    const invalidDeliverable = await ctx.request('/api/projects/' + project.id + '/deliverables', {
      method: 'POST',
      body: { description: 'Sense títol' },
    });
    expect(invalidDeliverable.status).toBe(400);
    expect(invalidDeliverable.body.error.message).toBe("Les dades de l'entregable no són vàlides.");
    expect(invalidDeliverable.body.error.fields).toEqual({ title: 'El títol és obligatori.' });

    const invalidDeliverableStatus = await ctx.request('/api/projects/' + project.id + '/deliverables', {
      method: 'POST',
      body: { title: 'Paquet', status: 'unknown' },
    });
    expect(invalidDeliverableStatus.status).toBe(400);
    expect(invalidDeliverableStatus.body.error.fields).toEqual({ status: "L'estat no és vàlid." });

    const missingProject = await ctx.request('/api/projects/999999999/deliverables');
    expect(missingProject.status).toBe(404);
    expect(missingProject.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El projecte no existeix.',
    });

    const missingDocumentList = await ctx.request('/api/projects/999999999/documents');
    expect(missingDocumentList.status).toBe(404);
    expect(missingDocumentList.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El projecte no existeix.',
    });

    const invalidProjectId = await ctx.request('/api/projects/abc/documents');
    expect(invalidProjectId.status).toBe(400);
    expect(invalidProjectId.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'identificador no és vàlid.",
    });

    const createdDocumentResponse = await ctx.request('/api/projects/' + project.id + '/documents', {
      method: 'POST',
      body: { title: 'Acta de reunió' },
    });
    expect(createdDocumentResponse.status).toBe(201);
    const document = createdDocumentResponse.body.data;
    expect(document.kind).toBe('document');
    expect(document.path).toBe('');

    const wrongProjectDocument = await ctx.request('/api/projects/' + otherProject.id + '/documents/' + document.id, {
      method: 'PATCH',
      body: { status: 'in_review' },
    });
    expect(wrongProjectDocument.status).toBe(404);
    expect(wrongProjectDocument.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El document no existeix.',
    });

    const missingDocument = await ctx.request('/api/projects/' + project.id + '/documents/999999999', {
      method: 'PATCH',
      body: { status: 'in_review' },
    });
    expect(missingDocument.status).toBe(404);
    expect(missingDocument.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El document no existeix.',
    });

    const createdDeliverableResponse = await ctx.request('/api/projects/' + project.id + '/deliverables', {
      method: 'POST',
      body: { title: 'Paquet de proves' },
    });
    expect(createdDeliverableResponse.status).toBe(201);
    const deliverable = createdDeliverableResponse.body.data;
    expect(deliverable.status).toBe('draft');

    const missingDeliverable = await ctx.request('/api/projects/' + project.id + '/deliverables/999999999', {
      method: 'PATCH',
      body: { status: 'delivered' },
    });
    expect(missingDeliverable.status).toBe(404);
    expect(missingDeliverable.body.error).toEqual({
      code: 'NOT_FOUND',
      message: "L'entregable no existeix.",
    });

    const otherDocumentsResponse = await ctx.request('/api/projects/' + otherProject.id + '/documents');
    expect(otherDocumentsResponse.status).toBe(200);
    expect(otherDocumentsResponse.body.data).toEqual([]);
    const otherDeliverablesResponse = await ctx.request('/api/projects/' + otherProject.id + '/deliverables');
    expect(otherDeliverablesResponse.status).toBe(200);
    expect(otherDeliverablesResponse.body.data).toEqual([]);
  });

  it("T006-retorna 404 i no modifica el document ni el lliurable d'un altre projecte", async function () {
    const project = await createProject();
    const otherProject = await createProject();

    const documentResponse = await ctx.request('/api/projects/' + project.id + '/documents', {
      method: 'POST',
      body: { title: uniqueName('Acta') },
    });
    expect(documentResponse.status).toBe(201);
    const document = documentResponse.body.data;

    const reviewResponse = await ctx.request('/api/projects/' + project.id + '/documents/' + document.id, {
      method: 'PATCH',
      body: { status: 'in_review' },
    });
    expect(reviewResponse.status).toBe(200);
    expect(reviewResponse.body.data.status).toBe('in_review');

    const deliverableResponse = await ctx.request('/api/projects/' + project.id + '/deliverables', {
      method: 'POST',
      body: { title: uniqueName('Paquet') },
    });
    expect(deliverableResponse.status).toBe(201);
    const deliverable = deliverableResponse.body.data;

    const wrongDocument = await ctx.request('/api/projects/' + otherProject.id + '/documents/' + document.id, {
      method: 'PATCH',
      body: { status: 'validated', title: 'Títol canviat' },
    });
    expect(wrongDocument.status).toBe(404);
    expect(wrongDocument.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El document no existeix.',
    });

    const wrongDeliverable = await ctx.request('/api/projects/' + otherProject.id + '/deliverables/' + deliverable.id, {
      method: 'PATCH',
      body: { status: 'delivered', title: 'Títol canviat' },
    });
    expect(wrongDeliverable.status).toBe(404);
    expect(wrongDeliverable.body.error).toEqual({
      code: 'NOT_FOUND',
      message: "L'entregable no existeix.",
    });

    const projectDocuments = await ctx.request('/api/projects/' + project.id + '/documents');
    expect(projectDocuments.status).toBe(200);
    expect(projectDocuments.body.data.length).toBe(1);
    expect(projectDocuments.body.data[0].title).toBe(document.title);
    expect(projectDocuments.body.data[0].status).toBe('in_review');
    expect(projectDocuments.body.data[0].validatedBy).toBeNull();

    const projectDeliverables = await ctx.request('/api/projects/' + project.id + '/deliverables');
    expect(projectDeliverables.status).toBe(200);
    expect(projectDeliverables.body.data.length).toBe(1);
    expect(projectDeliverables.body.data[0].title).toBe(deliverable.title);
    expect(projectDeliverables.body.data[0].status).toBe('draft');
  });
});
