import express from 'express';
import { createAgentsController } from './modules/agents/agents.controller.js';
import { createAgentsRepository } from './modules/agents/agents.repository.js';
import { createAgentsRoutes } from './modules/agents/agents.routes.js';
import { createAgentsService } from './modules/agents/agents.service.js';
import { createApprovalsController } from './modules/approvals/approvals.controller.js';
import { createApprovalsRepository } from './modules/approvals/approvals.repository.js';
import { createApprovalsRoutes } from './modules/approvals/approvals.routes.js';
import { createApprovalsService } from './modules/approvals/approvals.service.js';
import { createCoreController } from './modules/core/core.controller.js';
import { createCoreRoutes } from './modules/core/core.routes.js';
import { createMessagesController } from './modules/messages/messages.controller.js';
import { createMessagesRepository } from './modules/messages/messages.repository.js';
import { createMessagesRoutes } from './modules/messages/messages.routes.js';
import { createMessagesService } from './modules/messages/messages.service.js';
import { createOrchestrationController } from './modules/orchestration/orchestration.controller.js';
import { createOrchestrationRoutes } from './modules/orchestration/orchestration.routes.js';
import { createOrchestrationService } from './modules/orchestration/orchestration.service.js';
import { createProjectsController } from './modules/projects/projects.controller.js';
import { createProjectsRepository } from './modules/projects/projects.repository.js';
import { createProjectsRoutes } from './modules/projects/projects.routes.js';
import { createProjectsService } from './modules/projects/projects.service.js';
import { createTasksRepository } from './modules/projects/tasks.repository.js';
import { errorHandler, notFoundHandler } from './shared/errors.js';

export function createApp(database, bus, options) {
  const app = express();
  app.use(express.json());
  app.use('/api', createCoreRoutes(createCoreController(database)));

  const agentsService = createAgentsService(createAgentsRepository(database), bus);
  app.use('/api', createAgentsRoutes(createAgentsController(agentsService)));

  const approvalsService = createApprovalsService(
    createApprovalsRepository(database),
    agentsService,
    bus
  );
  app.use('/api', createApprovalsRoutes(createApprovalsController(approvalsService)));

  const projectsService = createProjectsService(
    createProjectsRepository(database),
    createTasksRepository(database),
    bus
  );
  app.use('/api', createProjectsRoutes(createProjectsController(projectsService)));

  const messagesService = createMessagesService(createMessagesRepository(database), bus);
  app.use('/api', createMessagesRoutes(createMessagesController(messagesService)));

  const orchestrationService = createOrchestrationService({
    projectsService,
    agentsService,
    bus,
    runner: options && options.runner,
  });
  app.use('/api', createOrchestrationRoutes(createOrchestrationController(orchestrationService)));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
