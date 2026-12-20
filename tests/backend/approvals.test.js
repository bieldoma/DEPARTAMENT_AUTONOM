import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function containsId(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].id === id) {
      return true;
    }
  }
  return false;
}

describe('approvals', function () {
  let ctx = null;
  const createdApprovalIds = [];
  const createdAgentIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
    createdApprovalIds.length = 0;
    createdAgentIds.length = 0;
  });

  afterEach(async function onAfterEach() {
    for (let i = 0; i < createdApprovalIds.length; i += 1) {
      const id = String(createdApprovalIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE (type = 'approval.created' OR type = 'approval.resolved') AND payload->>'id' = $1",
        [id]
      );
      await testPool.query('DELETE FROM approvals WHERE id = $1', [createdApprovalIds[i]]);
    }
    for (let i = 0; i < createdAgentIds.length; i += 1) {
      const id = String(createdAgentIds[i]);
      await testPool.query("DELETE FROM events WHERE type = 'agent.updated' AND payload->>'id' = $1", [id]);
      await testPool.query('DELETE FROM agents WHERE id = $1', [createdAgentIds[i]]);
    }
    createdApprovalIds.length = 0;
    createdAgentIds.length = 0;
  });

  async function createTempAgent() {
    const result = await testPool.query(
      "INSERT INTO agents (name, type) VALUES ($1, 'subagent') RETURNING id",
      [uniqueName('Agent aprovació')]
    );
    const id = result.rows[0].id;
    createdAgentIds.push(id);
    return id;
  }

  async function createApproval(body) {
    const response = await ctx.request('/api/approvals', { method: 'POST', body: body });
    expect(response.status).toBe(201);
    const approval = response.body.data;
    createdApprovalIds.push(approval.id);
    return approval;
  }

  it('T006-crea una autorització pendent i posa l\'agent en espera d\'instruccions', async function () {
    const agentId = await createTempAgent();
    const approval = await createApproval({
      agentId: agentId,
      type: 'expense',
      action: 'Contractar el servei d\'allotjament',
      reason: 'Cal per publicar la landing',
      context: { amount: 120, currency: 'EUR' },
    });

    expect(approval.status).toBe('pending');
    expect(approval.type).toBe('expense');
    expect(approval.action).toBe('Contractar el servei d\'allotjament');
    expect(approval.reason).toBe('Cal per publicar la landing');
    expect(approval.agentId).toBe(agentId);
    expect(approval.context).toEqual({ amount: 120, currency: 'EUR' });
    expect(approval.resolvedAt).toBeNull();

    const agentResponse = await ctx.request('/api/agents/' + agentId);
    expect(agentResponse.status).toBe(200);
    expect(agentResponse.body.data.status).toBe('waiting_instructions');

    const pendingResponse = await ctx.request('/api/approvals?status=pending');
    expect(pendingResponse.status).toBe(200);
    expect(containsId(pendingResponse.body.data, approval.id)).toBe(true);
  });

  it('T006-aprova i rebutja una autorització i bloqueja la doble resolució', async function () {
    const agentId = await createTempAgent();
    const toApprove = await createApproval({
      agentId: agentId,
      type: 'publish',
      action: 'Publicar la landing',
    });
    const toReject = await createApproval({
      agentId: agentId,
      type: 'deploy',
      action: 'Desplegar a producció',
    });

    const approveResponse = await ctx.request('/api/approvals/' + toApprove.id + '/approve', { method: 'POST' });
    expect(approveResponse.status).toBe(200);
    expect(approveResponse.body.data.status).toBe('approved');
    expect(approveResponse.body.data.resolvedAt).not.toBeNull();

    const rejectResolvedResponse = await ctx.request('/api/approvals/' + toApprove.id + '/reject', { method: 'POST' });
    expect(rejectResolvedResponse.status).toBe(409);
    expect(rejectResolvedResponse.body.error).toEqual({
      code: 'CONFLICT',
      message: "L'autorització ja està resolta.",
    });

    const rejectResponse = await ctx.request('/api/approvals/' + toReject.id + '/reject', { method: 'POST' });
    expect(rejectResponse.status).toBe(200);
    expect(rejectResponse.body.data.status).toBe('rejected');
    expect(rejectResponse.body.data.resolvedAt).not.toBeNull();

    const approvedListResponse = await ctx.request('/api/approvals?status=approved');
    expect(approvedListResponse.status).toBe(200);
    expect(containsId(approvedListResponse.body.data, toApprove.id)).toBe(true);
    expect(containsId(approvedListResponse.body.data, toReject.id)).toBe(false);
  });

  it('T006-valida el tipus, l\'acció i els identificadors', async function () {
    const invalidResponse = await ctx.request('/api/approvals', {
      method: 'POST',
      body: { type: 'unknown', action: '   ' },
    });
    expect(invalidResponse.status).toBe(400);
    expect(invalidResponse.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidResponse.body.error.fields).toEqual({
      type: "El tipus d'autorització no és vàlid.",
      action: "L'acció és obligatòria.",
    });

    const missingResponse = await ctx.request('/api/approvals/999999999/approve', { method: 'POST' });
    expect(missingResponse.status).toBe(404);
    expect(missingResponse.body.error).toEqual({
      code: 'NOT_FOUND',
      message: "L'autorització no existeix.",
    });

    const invalidFilterResponse = await ctx.request('/api/approvals?status=invalid');
    expect(invalidFilterResponse.status).toBe(400);
    expect(invalidFilterResponse.body.error.fields).toEqual({ status: "L'estat no és vàlid." });
  });
});
