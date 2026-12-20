import { access, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

const projectsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../storage/projects');

describe('documents de disseny', function () {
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
      await rm(path.join(projectsDir, id), { recursive: true, force: true });
    }
    createdProjectIds.length = 0;
  });

  async function createProject() {
    const response = await ctx.request('/api/projects', {
      method: 'POST',
      body: { name: uniqueName('Projecte disseny') },
    });
    expect(response.status).toBe(201);
    createdProjectIds.push(response.body.data.id);
    return response.body.data;
  }

  it('T002-registra el brandbook com a document del projecte', async function () {
    const project = await createProject();
    const content = '# Brandbook\n\nColor principal: #4cc9f0\nTipografia: Inter\n';

    const response = await ctx.request('/api/projects/' + project.id + '/design', {
      method: 'POST',
      body: { type: 'brand', content: content },
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual({
      projectId: Number(project.id),
      type: 'brand',
      fileName: 'DESIGN.md',
      path: 'storage/projects/' + project.id + '/brand/DESIGN.md',
    });
    const saved = await readFile(path.join(projectsDir, String(project.id), 'brand', 'DESIGN.md'), 'utf8');
    expect(saved).toBe(content);
  });

  it('T002-registra el disseny de la web amb el nom de fitxer indicat', async function () {
    const project = await createProject();
    const content = '# Disseny de la landing\n\nSeccions: hero, serveis, contacte\n';

    const response = await ctx.request('/api/projects/' + project.id + '/design', {
      method: 'POST',
      body: { type: 'design', fileName: 'landing-design.md', content: content },
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual({
      projectId: Number(project.id),
      type: 'design',
      fileName: 'landing-design.md',
      path: 'storage/projects/' + project.id + '/design/landing-design.md',
    });
    const saved = await readFile(
      path.join(projectsDir, String(project.id), 'design', 'landing-design.md'),
      'utf8'
    );
    expect(saved).toBe(content);
  });

  it('T002-valida el tipus, el nom del fitxer i el contingut del document', async function () {
    const project = await createProject();

    const badTypeResponse = await ctx.request('/api/projects/' + project.id + '/design', {
      method: 'POST',
      body: { type: 'logo', content: 'Contingut vàlid' },
    });
    expect(badTypeResponse.status).toBe(400);
    expect(badTypeResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Les dades no són vàlides.',
      fields: { type: 'El tipus de document no és vàlid.' },
    });

    const badNameResponse = await ctx.request('/api/projects/' + project.id + '/design', {
      method: 'POST',
      body: { type: 'brand', fileName: '../escape.md', content: 'Contingut vàlid' },
    });
    expect(badNameResponse.status).toBe(400);
    expect(badNameResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Les dades no són vàlides.',
      fields: { fileName: 'El nom del fitxer no és vàlid.' },
    });

    const emptyContentResponse = await ctx.request('/api/projects/' + project.id + '/design', {
      method: 'POST',
      body: { type: 'design', content: '   ' },
    });
    expect(emptyContentResponse.status).toBe(400);
    expect(emptyContentResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Les dades no són vàlides.',
      fields: { content: 'El contingut és obligatori.' },
    });

    // Cap petició invàlida no ha d'escriure res al disc.
    await expect(access(path.join(projectsDir, String(project.id)))).rejects.toThrow();
  });

  it('T002-retorna 404 si el projecte no existeix i 400 si l\'identificador no és vàlid', async function () {
    const missingResponse = await ctx.request('/api/projects/999999999/design', {
      method: 'POST',
      body: { type: 'brand', content: 'Contingut vàlid' },
    });
    expect(missingResponse.status).toBe(404);
    expect(missingResponse.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El projecte no existeix.',
    });

    const invalidIdResponse = await ctx.request('/api/projects/abc/design', {
      method: 'POST',
      body: { type: 'brand', content: 'Contingut vàlid' },
    });
    expect(invalidIdResponse.status).toBe(400);
    expect(invalidIdResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'identificador no és vàlid.",
    });
  });
});
