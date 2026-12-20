import { env } from './env.js';

export const databaseConfig = {
  max: 10,
  idleTimeoutMillis: 30000,
};

if (env.databaseUrl) {
  databaseConfig.connectionString = env.databaseUrl;
}
