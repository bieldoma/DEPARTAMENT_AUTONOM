import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { TEST_DATABASE_URL, closeTestServer, startTestServer, testPool } from './helpers/db.js';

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

function findById(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].id === id) {
      return items[i];
    }
  }
  return null;
}

function findDepartmentRoomId(rooms, departmentName) {
  for (let i = 0; i < rooms.length; i += 1) {
    if (rooms[i].type === 'department' && rooms[i].name === departmentName) {
      return rooms[i].id;
    }
  }
  return null;
}

function findDeskByAgentId(desks, agentId) {
  for (let i = 0; i < desks.length; i += 1) {
    if (String(desks[i].agentId) === String(agentId)) {
      return desks[i];
    }
  }
  return null;
}

function isAllowedStatus(status) {
  const allowed = [
    'available',
    'working',
    'researching',
    'coding',
    'designing',
    'reviewing',
    'in_meeting',
    'waiting',
    'blocked',
    'finished',
    'error',
  ];
  for (let i = 0; i < allowed.length; i += 1) {
    if (allowed[i] === status) {
      return true;
    }
  }
  return false;
}

describe('estat de la oficina', function () {
  let ctx = null;
  let lockClient = null;
  let createdAgentId = null;

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
    lockClient = new pg.Client({ connectionString: TEST_DATABASE_URL });
    await lockClient.connect();
  });

  afterEach(async function onAfterEach() {
    if (lockClient !== null) {
      await lockClient.query('ROLLBACK');
    }
    if (createdAgentId !== null) {
      await testPool.query('DELETE FROM agents WHERE id = $1', [createdAgentId]);
      createdAgentId = null;
    }
  });

  afterAll(async function onAfterAll() {
    if (lockClient !== null) {
      await lockClient.end();
      lockClient = null;
    }
    await closeTestServer(ctx);
  });

  it('T003-GET /api/office/state retorna les sales, els llocs i els 6 caps amb el seu estat real', async function () {
    // Bloqueja canvis d'estat concurrents d'altres fitxers mentre es compara amb la BD.
    await lockClient.query('BEGIN');
    await lockClient.query('SELECT id FROM agents WHERE name = ANY($1::text[]) FOR SHARE', [
      ['CEO'].concat(HEAD_NAMES),
    ]);

    const response = await ctx.request('/api/office/state');
    expect(response.status).toBe(200);
    const state = response.body.data;

    expect(Array.isArray(state.rooms)).toBe(true);
    expect(state.rooms.length).toBe(8);
    expect(findById(state.rooms, 'ceo-office')).toEqual({
      id: 'ceo-office',
      name: 'Despacho del CEO',
      type: 'office',
    });
    expect(findById(state.rooms, 'meeting-room')).toEqual({
      id: 'meeting-room',
      name: 'Sala de reuniones',
      type: 'meeting',
    });

    const departmentRows = (await testPool.query('SELECT id, name FROM departments ORDER BY id')).rows;
    expect(departmentRows.length).toBe(6);
    for (let i = 0; i < departmentRows.length; i += 1) {
      const roomId = 'department-' + departmentRows[i].id;
      const room = findById(state.rooms, roomId);
      expect(room).not.toBeNull();
      expect(room.name).toBe(departmentRows[i].name);
      expect(room.type).toBe('department');
    }

    expect(Array.isArray(state.desks)).toBe(true);
    expect(Array.isArray(state.agents)).toBe(true);

    const agentRows = (
      await testPool.query(
        'SELECT a.id, a.name, a.status, d.name AS department_name'
          + ' FROM agents a LEFT JOIN departments d ON d.id = a.department_id ORDER BY a.id'
      )
    ).rows;

    for (let i = 0; i < HEAD_NAMES.length; i += 1) {
      const headName = HEAD_NAMES[i];
      const departmentName = DEPARTMENT_NAMES[i];
      const dbAgent = findByName(agentRows, headName);
      expect(dbAgent).not.toBeNull();
      expect(isAllowedStatus(dbAgent.status)).toBe(true);

      const agent = findByName(state.agents, headName);
      expect(agent).not.toBeNull();
      expect(agent.id).toBe(dbAgent.id);
      expect(agent.department).toBe(departmentName);
      expect(agent.status).toBe(dbAgent.status);
      expect(agent.position).not.toBeNull();
      expect(typeof agent.position.x).toBe('number');
      expect(typeof agent.position.y).toBe('number');
      expect(agent.sprite.indexOf('/assets/sprites/agents/')).toBe(0);

      const roomId = findDepartmentRoomId(state.rooms, departmentName);
      expect(roomId).not.toBeNull();
      expect(agent.roomId).toBe(roomId);

      const desk = findDeskByAgentId(state.desks, agent.id);
      expect(desk).not.toBeNull();
      expect(desk.id).toBe('desk-' + agent.id);
      expect(desk.roomId).toBe(roomId);
      expect(desk.x).toBe(agent.position.x);
      expect(desk.y).toBe(agent.position.y);
    }

    // El CEO també surt a l'estat; si hi és, ha de portar l'estat real de la BD.
    const ceo = findByName(state.agents, 'CEO');
    if (ceo !== null) {
      const dbCeo = findByName(agentRows, 'CEO');
      expect(dbCeo).not.toBeNull();
      expect(ceo.status).toBe(dbCeo.status);
      expect(ceo.department).toBeNull();
      expect(ceo.roomId).toBe('ceo-office');
      const ceoDesk = findDeskByAgentId(state.desks, ceo.id);
      expect(ceoDesk).not.toBeNull();
      expect(ceoDesk.roomId).toBe('ceo-office');
    }
  });

  it('T003-l\'estat de la oficina llegeix de PostgreSQL el canvi d\'estat d\'un agent', async function () {
    const agentName = 'Agent de prova ' + randomUUID().slice(0, 8);
    const insertResult = await testPool.query(
      "INSERT INTO agents (name, type, status) VALUES ($1, 'subagent', 'reviewing') RETURNING id",
      [agentName]
    );
    createdAgentId = insertResult.rows[0].id;

    const firstResponse = await ctx.request('/api/office/state');
    expect(firstResponse.status).toBe(200);
    const firstAgent = findByName(firstResponse.body.data.agents, agentName);
    expect(firstAgent).not.toBeNull();
    expect(firstAgent.status).toBe('reviewing');

    await testPool.query("UPDATE agents SET status = 'blocked', updated_at = now() WHERE id = $1", [
      createdAgentId,
    ]);

    const secondResponse = await ctx.request('/api/office/state');
    expect(secondResponse.status).toBe(200);
    const secondAgent = findByName(secondResponse.body.data.agents, agentName);
    expect(secondAgent).not.toBeNull();
    expect(secondAgent.status).toBe('blocked');
  });
});
