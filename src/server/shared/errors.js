import { HttpError } from './http-error.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'El recurs no existeix.' },
  });
}

export function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) {
    const body = { code: error.code, message: error.message };
    if (error.fields) {
      body.fields = error.fields;
    }
    res.status(error.status).json({ error: body });
    return;
  }
  console.error('Error no controlat:', error.message);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'S\'ha produït un error inesperat.' },
  });
}
