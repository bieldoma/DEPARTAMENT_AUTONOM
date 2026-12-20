// Helper de BD de pruebas: fuerza la base agency_test, aplica migraciones y seed y arranca la app.

import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import pg from 'pg';
import { runMigrations } from '../../../src/server/db/migrate.js';
import { seedAgents } from '../../../src/server/modules/agents/agents.seed.js';

const DEFAULT_TEST_DATABASE_URL = 'postgres://agency:agency@localhost:5432/agency_test';

let databaseUrl = DEFAULT_TEST_DATABASE_URL;
if (typeof process.env.TEST_DATABASE_URL === 'string' && process.env.TEST_DATABASE_URL.length > 0) {
  databaseUrl = process.env.TEST_DATABASE_URL;
}

const parsedUrl = new URL(databaseUrl);
const databaseName = parsedUrl.pathname.replace('/', '');
if (databaseName.slice(-5) !== '_test') {
  throw new Error("Los tests solo pueden usar una base de datos de prueba acabada en '_test'.");
}

export const TEST_DATABASE_URL = databaseUrl;
// El servidor lee DATABASE_URL al importarse; se impone la BD de prueba antes de cualquier import dinámico.
process.env.DATABASE_URL = TEST_DATABASE_URL;

// Una sola conexión en el pool serializa las consultas: los eventos persistidos por el bus
// quedan escritos antes de la limpieza del test.
export const testPool = new pg.Pool({ connectionString: TEST_DATABASE_URL, max: 1 });

export function uniqueName(prefix) {
  return prefix + '-' + randomUUID();
}

let prepared = null;

export function prepareDatabase() {
  if (prepared === null) {
    prepared = prepareOnce();
  }
  return prepared;
}

async function prepareOnce() {
  const lockClient = new pg.Client({ connectionString: TEST_DATABASE_URL });
  await lockClient.connect();
  try {
    await lockClient.query('SELECT pg_advisory_lock(4711001)');
    await runMigrations(testPool);
    await seedAgents(testPool);
  } finally {
    try {
      await lockClient.query('SELECT pg_advisory_unlock(4711001)');
    } finally {
      await lockClient.end();
    }
  }
}

function buildRequest(baseUrl) {
  async function request(path, options) {
    const config = { method: 'GET', headers: { 'Content-Type': 'application/json' } };
    if (options) {
      if (options.method) {
        config.method = options.method;
      }
      if (Object.prototype.hasOwnProperty.call(options, 'body')) {
        config.body = JSON.stringify(options.body);
      }
    }
    const response = await fetch(baseUrl + path, config);
    let body = null;
    try {
      body = await response.json();
    } catch (parseError) {
      body = null;
    }
    return { status: response.status, body: body };
  }
  return request;
}

export async function startTestServer(options) {
  await prepareDatabase();
  const appModule = await import('../../../src/server/app.js');
  const busModule = await import('../../../src/server/realtime/bus.js');
  const wsModule = await import('../../../src/server/realtime/ws.js');

  const bus = busModule.createEventBus(testPool);
  let runner = undefined;
  let withRealtime = false;
  if (options) {
    if (options.runner) {
      runner = options.runner;
    }
    if (options.realtime === true) {
      withRealtime = true;
    }
  }

  const app = appModule.createApp(testPool, bus, { runner: runner });
  const server = createServer(app);
  await new Promise(function onListening(resolve) {
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  let port = 0;
  if (address && typeof address === 'object') {
    port = address.port;
  }
  const baseUrl = 'http://127.0.0.1:' + port;
  let realtime = null;
  if (withRealtime) {
    realtime = wsModule.createRealtimeServer(server, bus);
  }
  return {
    server: server,
    realtime: realtime,
    bus: bus,
    baseUrl: baseUrl,
    wsUrl: 'ws://127.0.0.1:' + port + '/ws',
    request: buildRequest(baseUrl),
  };
}

export async function closeTestServer(ctx) {
  if (ctx === null) {
    return;
  }
  if (ctx.realtime !== null) {
    const clients = Array.from(ctx.realtime.wss.clients);
    for (let i = 0; i < clients.length; i += 1) {
      clients[i].terminate();
    }
    ctx.realtime.close();
  }
  await new Promise(function onClosed(resolve) {
    ctx.server.close(resolve);
    if (typeof ctx.server.closeAllConnections === 'function') {
      ctx.server.closeAllConnections();
    }
  });
}
