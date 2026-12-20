import express from 'express';
import { createCoreController } from './modules/core/core.controller.js';
import { createCoreRoutes } from './modules/core/core.routes.js';
import { errorHandler, notFoundHandler } from './shared/errors.js';

export function createApp(database) {
  const app = express();
  app.use(express.json());
  app.use('/api', createCoreRoutes(createCoreController(database)));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
