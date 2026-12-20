import { asyncHandler } from '../../shared/async-handler.js';

export function createCoreController(database) {
  async function healthHandler(req, res) {
    try {
      await database.query('SELECT 1');
      res.status(200).json({ ok: true, db: 'up' });
    } catch (error) {
      res.status(503).json({ ok: false, db: 'down' });
    }
  }

  return { health: asyncHandler(healthHandler) };
}
