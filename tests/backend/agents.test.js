import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer } from './helpers/db.js';

const HEAD_NAMES = [
  'Jefe de Análisis',
  'Jefe Creativo',
  'Jefe de Desarrollo',
  'Jefe de Calidad',
  'Jefe de Entregas',
  'Jefe de Diseño 3D',
];

const DEPARTMENT_NAMES = ['Análisis', 'Creativo', 'Desarrollo', 'Calidad', 'Entregas', 'Diseño 3D'];

function findByName(items, name) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].name === name) {
      return items[i];
    }
  }
  return null;
}

function countByType(items, type) {
  let total = 0;
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].type === type) {
      total += 1;
    }
  }
  return total;
}

describe('agents i departaments', function () {
  let ctx = null;

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  it('T003-el seed crea el CEO, sis jefes i sis departaments', async function () {
    const agentsResponse = await ctx.request('/api/agents');
    expect(agentsResponse.status).toBe(200);
    const agents = agentsResponse.body.data;

    const ceo = findByName(agents, 'CEO');
    expect(ceo).not.toBeNull();
    expect(ceo.type).toBe('ceo');
    expect(ceo.departmentId).toBeNull();
    expect(countByType(agents, 'ceo')).toBe(1);
    expect(countByType(agents, 'head')).toBe(6);

    for (let i = 0; i < HEAD_NAMES.length; i += 1) {
      const head = findByName(agents, HEAD_NAMES[i]);
      expect(head).not.toBeNull();
      expect(head.type).toBe('head');
      expect(head.departmentName).toBe(DEPARTMENT_NAMES[i]);
      expect(head.specialty).toBeTruthy();
    }

    const departmentsResponse = await ctx.request('/api/departments');
    expect(departmentsResponse.status).toBe(200);
    const departments = departmentsResponse.body.data;
    expect(departments.length).toBe(6);
    for (let i = 0; i < DEPARTMENT_NAMES.length; i += 1) {
      expect(findByName(departments, DEPARTMENT_NAMES[i])).not.toBeNull();
    }
  });

  it('T003-retorna un agent per id i respon 404 i 400 quan toca', async function () {
    const listResponse = await ctx.request('/api/agents');
    const ceo = findByName(listResponse.body.data, 'CEO');

    const foundResponse = await ctx.request('/api/agents/' + ceo.id);
    expect(foundResponse.status).toBe(200);
    expect(foundResponse.body.data.name).toBe('CEO');
    expect(foundResponse.body.data.type).toBe('ceo');

    const missingResponse = await ctx.request('/api/agents/999999999');
    expect(missingResponse.status).toBe(404);
    expect(missingResponse.body.error).toEqual({
      code: 'NOT_FOUND',
      message: "L'agent no existeix.",
    });

    const invalidResponse = await ctx.request('/api/agents/abc');
    expect(invalidResponse.status).toBe(400);
    expect(invalidResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'identificador no és vàlid.",
    });
  });
});
