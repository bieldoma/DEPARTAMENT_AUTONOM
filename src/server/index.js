import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { runMigrations } from './db/migrate.js';
import { createApp } from './app.js';
import { seedAgents } from './modules/agents/agents.seed.js';

async function start() {
  try {
    await runMigrations(pool);
  } catch (error) {
    console.error('No s\'han pogut aplicar les migracions:', error.message);
  }

  try {
    await seedAgents(pool);
  } catch (error) {
    console.error('No s\'ha pogut aplicar el seed d\'agents:', error.message);
  }

  const app = createApp(pool);
  const server = app.listen(env.port, function onListen() {
    console.log(`Servidor Express en http://localhost:${env.port}`);
  });

  async function onShutdown() {
    server.close();
    await pool.end();
  }

  process.on('SIGINT', onShutdown);
  process.on('SIGTERM', onShutdown);
}

start().catch(function onStartError(error) {
  console.error('No s\'ha pogut arrencar el servidor:', error.message);
  process.exitCode = 1;
});
