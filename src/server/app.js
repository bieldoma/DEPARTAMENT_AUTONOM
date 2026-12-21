import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createAgentsController } from './modules/agents/agents.controller.js';
import { createAgentsRepository } from './modules/agents/agents.repository.js';
import { createAgentsRoutes } from './modules/agents/agents.routes.js';
import { createAgentsService } from './modules/agents/agents.service.js';
import { createApprovalsController } from './modules/approvals/approvals.controller.js';
import { createApprovalsRepository } from './modules/approvals/approvals.repository.js';
import { createApprovalsRoutes } from './modules/approvals/approvals.routes.js';
import { createApprovalsService } from './modules/approvals/approvals.service.js';
import { createClientsController } from './modules/clients/clients.controller.js';
import { createClientsRepository } from './modules/clients/clients.repository.js';
import { createClientsRoutes } from './modules/clients/clients.routes.js';
import { createClientsService } from './modules/clients/clients.service.js';
import { createDeliverablesController } from './modules/deliverables/deliverables.controller.js';
import { createDeliverablesRepository } from './modules/deliverables/deliverables.repository.js';
import { createDeliverablesRoutes } from './modules/deliverables/deliverables.routes.js';
import { createDeliverablesService } from './modules/deliverables/deliverables.service.js';
import { createCoreController } from './modules/core/core.controller.js';
import { createCoreRoutes } from './modules/core/core.routes.js';
import { createDesignController } from './modules/design/design.controller.js';
import { createDesignRoutes } from './modules/design/design.routes.js';
import { createDesignService } from './modules/design/design.service.js';
import { createDesign3DController } from './modules/design-3d/design-3d.controller.js';
import { createDesign3DRoutes } from './modules/design-3d/design-3d.routes.js';
import { createDesign3DService } from './modules/design-3d/design-3d.service.js';
import { createMeetingsController } from './modules/meetings/meetings.controller.js';
import { createMeetingsRepository } from './modules/meetings/meetings.repository.js';
import { createMeetingsRoutes } from './modules/meetings/meetings.routes.js';
import { createMeetingsService } from './modules/meetings/meetings.service.js';
import { createNotificationsController } from './modules/notifications/notifications.controller.js';
import { createNotificationsRepository } from './modules/notifications/notifications.repository.js';
import { createNotificationsRoutes } from './modules/notifications/notifications.routes.js';
import { createNotificationsService } from './modules/notifications/notifications.service.js';
import { createMessagesController } from './modules/messages/messages.controller.js';
import { createMessagesRepository } from './modules/messages/messages.repository.js';
import { createMessagesRoutes } from './modules/messages/messages.routes.js';
import { createMessagesService } from './modules/messages/messages.service.js';
import { createOfficeController } from './modules/office/office.controller.js';
import { createOfficeRepository } from './modules/office/office.repository.js';
import { createOfficeRoutes } from './modules/office/office.routes.js';
import { createOfficeService } from './modules/office/office.service.js';
import { createOrchestrationController } from './modules/orchestration/orchestration.controller.js';
import { createOrchestrationRoutes } from './modules/orchestration/orchestration.routes.js';
import { createOrchestrationService } from './modules/orchestration/orchestration.service.js';
import { createProjectsController } from './modules/projects/projects.controller.js';
import { createProjectsRepository } from './modules/projects/projects.repository.js';
import { createProjectsRoutes } from './modules/projects/projects.routes.js';
import { createProjectsService } from './modules/projects/projects.service.js';
import { createRevisionsRepository } from './modules/projects/revisions.repository.js';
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
    bus,
    createRevisionsRepository(database)
  );
  app.use('/api', createProjectsRoutes(createProjectsController(projectsService)));

  const meetingsService = createMeetingsService(createMeetingsRepository(database), bus);
  app.use('/api', createMeetingsRoutes(createMeetingsController(meetingsService)));

  const notificationsService = createNotificationsService(createNotificationsRepository(database));
  app.use('/api', createNotificationsRoutes(createNotificationsController(notificationsService)));

  // El bus ya persiste cada evento en `events`; aquí solo se añade el aviso al propietario.
  function onNotifiableEvent(message) {
    notificationsService.recordEvent(message);
  }
  if (bus && typeof bus.subscribe === 'function') {
    bus.subscribe(onNotifiableEvent);
  }

  const clientsService = createClientsService(createClientsRepository(database), bus);
  app.use('/api', createClientsRoutes(createClientsController(clientsService)));

  const deliverablesService = createDeliverablesService(createDeliverablesRepository(database), bus);
  app.use('/api', createDeliverablesRoutes(createDeliverablesController(deliverablesService)));

  const designService = createDesignService(projectsService);
  app.use('/api', createDesignRoutes(createDesignController(designService)));

  const design3DService = createDesign3DService(projectsService);
  app.use('/api', createDesign3DRoutes(createDesign3DController(design3DService)));

  // El servicio de mensajes dispara las revisiones; el de orchestration se crea después
  // porque necesita el servicio de mensajes para abrir la conversación del encargo.
  let orchestrationService = null;

  function dispatchChange(projectId, change) {
    if (orchestrationService === null) {
      return null;
    }
    return orchestrationService.requestChange(projectId, change);
  }

  const messagesService = createMessagesService(createMessagesRepository(database), bus, dispatchChange);
  app.use('/api', createMessagesRoutes(createMessagesController(messagesService)));

  const officeService = createOfficeService(createOfficeRepository(database));
  app.use('/api/office', createOfficeRoutes(createOfficeController(officeService)));

  orchestrationService = createOrchestrationService({
    projectsService,
    agentsService,
    messagesService,
    bus,
    runner: options && options.runner,
  });
  app.use('/api', createOrchestrationRoutes(createOrchestrationController(orchestrationService)));

  // La e2e abre http://localhost:3000: Express debe servir el build de Vite y devolver
  // index.html en rutas de la SPA, sin capturar las rutas /api ni /ws.
  const clientDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist/client');
  const indexPath = path.join(clientDir, 'index.html');

  app.use(express.static(clientDir));

  function serveClientFallback(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    if (req.path.startsWith('/api') || req.path.startsWith('/ws')) {
      next();
      return;
    }
    res.sendFile(indexPath, function onSent(error) {
      if (error) {
        next();
      }
    });
  }

  app.use(serveClientFallback);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
