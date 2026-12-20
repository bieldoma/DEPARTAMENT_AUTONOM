import express from 'express';
import { createAgentsController } from './modules/agents/agents.controller.js';
import { createAgentsRepository } from './modules/agents/agents.repository.js';
import { createAgentsRoutes } from './modules/agents/agents.routes.js';
import { createAgentsService } from './modules/agents/agents.service.js';
import { createCoreController } from './modules/core/core.controller.js';
import { createCoreRoutes } from './modules/core/core.routes.js';
import { errorHandler, notFoundHandler } from './shared/errors.js';

export function createApp(database, bus) {
  const app = express();
  app.use(express.json());
  app.use('/api', createCoreRoutes(createCoreController(database)));

  const agentsService = createAgentsService(createAgentsRepository(database), bus);
  app.use('/api', createAgentsRoutes(createAgentsController(agentsService)));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
