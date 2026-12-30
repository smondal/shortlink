'use strict';

/** 404 for unknown /api routes (JSON, never HTML). */
function apiNotFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

/** Central error handler: logs and returns a safe JSON error. */
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  console.error('[error]', err.message);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
}

module.exports = { apiNotFound, errorHandler };
