import pg from 'pg';
import { databaseConfig } from '../config/database.js';

export const pool = new pg.Pool(databaseConfig);

pool.on('error', function onPoolError(error) {
  console.error('Error inesperat al pool de PostgreSQL:', error.message);
});
