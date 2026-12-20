import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function findByName(items, name) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].name === name) {
      return items[i];
    }
  }
  return null;
}

function containsId(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].id === id) {
      return true;
    }
  }
  return false;
}

describe('messages i converses', function () {
  let ctx = null;
  let ceoAgentId = null;
  const createdConversationIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
    const agentsResponse = await ctx.request('/api/agents');
    const ceo = findByName(agentsResponse.body.data, 'CEO');
    ceoAgentId = ceo.id;
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
    createdConversationIds.length = 0;
  });

  afterEach(async function onAfterEach() {
    for (let i = 0; i < createdConversationIds.length; i += 1) {
      const id = String(createdConversationIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE type = 'message.created' AND payload->>'conversationId' = $1",
        [id]
      );
      await testPool.query('DELETE FROM conversations WHERE id = $1', [createdConversationIds[i]]);
    }
    createdConversationIds.length = 0;
  });

  async function createConversation(body) {
    const response = await ctx.request('/api/conversations', { method: 'POST', body: body });
    expect(response.status).toBe(201);
    const conversation = response.body.data;
    createdConversationIds.push(conversation.id);
    return conversation;
  }

  it('T007-crea una conversa amb el CEO i la llista', async function () {
    const conversation = await createConversation({ type: 'ceo', title: 'Xat amb el CEO' });
    expect(conversation.type).toBe('ceo');
    expect(conversation.title).toBe('Xat amb el CEO');
    expect(conversation.projectId).toBeNull();
    expect(typeof conversation.createdAt).toBe('string');

    const listResponse = await ctx.request('/api/conversations');
    expect(listResponse.status).toBe(200);
    expect(containsId(listResponse.body.data, conversation.id)).toBe(true);

    const invalidResponse = await ctx.request('/api/conversations', {
      method: 'POST',
      body: { type: 'invalid' },
    });
    expect(invalidResponse.status).toBe(400);
    expect(invalidResponse.body.error.fields).toEqual({ type: 'El tipus de conversa no és vàlid.' });
  });

  it('T007-desa missatges i retorna l\'historial en ordre cronològic', async function () {
    const conversation = await createConversation({ type: 'ceo' });
    const ownerBody = 'Primer missatge ' + uniqueName('x');
    const agentBody = 'Resposta del CEO ' + uniqueName('x');

    const ownerResponse = await ctx.request('/api/conversations/' + conversation.id + '/messages', {
      method: 'POST',
      body: { body: ownerBody, senderType: 'owner' },
    });
    expect(ownerResponse.status).toBe(201);
    expect(ownerResponse.body.data.senderType).toBe('owner');
    expect(ownerResponse.body.data.senderId).toBeNull();
    expect(ownerResponse.body.data.body).toBe(ownerBody);
    expect(ownerResponse.body.data.conversationId).toBe(conversation.id);

    const agentResponse = await ctx.request('/api/conversations/' + conversation.id + '/messages', {
      method: 'POST',
      body: { body: agentBody, senderType: 'agent', senderId: ceoAgentId },
    });
    expect(agentResponse.status).toBe(201);
    expect(agentResponse.body.data.senderType).toBe('agent');
    expect(agentResponse.body.data.senderId).toBe(ceoAgentId);

    const historyResponse = await ctx.request('/api/conversations/' + conversation.id + '/messages');
    expect(historyResponse.status).toBe(200);
    const messages = historyResponse.body.data;
    expect(messages.length).toBe(2);
    expect(messages[0].body).toBe(ownerBody);
    expect(messages[1].body).toBe(agentBody);
    expect(typeof messages[0].createdAt).toBe('string');

    const activityResponse = await ctx.request('/api/activity');
    expect(activityResponse.status).toBe(200);
    expect(Array.isArray(activityResponse.body.data)).toBe(true);
  });

  it('T007-valida el missatge i la conversa', async function () {
    const conversation = await createConversation({ type: 'ceo' });

    const emptyResponse = await ctx.request('/api/conversations/' + conversation.id + '/messages', {
      method: 'POST',
      body: { body: '   ' },
    });
    expect(emptyResponse.status).toBe(400);
    expect(emptyResponse.body.error.fields).toEqual({ body: 'El missatge és obligatori.' });

    const missingSenderResponse = await ctx.request('/api/conversations/' + conversation.id + '/messages', {
      method: 'POST',
      body: { body: 'Hola', senderType: 'agent' },
    });
    expect(missingSenderResponse.status).toBe(400);
    expect(missingSenderResponse.body.error.fields).toEqual({
      senderId: "L'agent remitent és obligatori.",
    });

    const badSenderResponse = await ctx.request('/api/conversations/' + conversation.id + '/messages', {
      method: 'POST',
      body: { body: 'Hola', senderType: 'robot' },
    });
    expect(badSenderResponse.status).toBe(400);
    expect(badSenderResponse.body.error.fields).toEqual({ senderType: 'El remitent no és vàlid.' });

    const missingHistoryResponse = await ctx.request('/api/conversations/999999999/messages');
    expect(missingHistoryResponse.status).toBe(404);
    expect(missingHistoryResponse.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'La conversa no existeix.',
    });

    const missingSendResponse = await ctx.request('/api/conversations/999999999/messages', {
      method: 'POST',
      body: { body: 'Hola' },
    });
    expect(missingSendResponse.status).toBe(404);
  });
});
