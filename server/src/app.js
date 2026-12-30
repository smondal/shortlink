'use strict';
/**
 * Express app factory. Kept separate from index.js so tests can import the app
 * without opening a port.
 */
const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes/api');
const redirectRouter = require('./routes/redirect');
const { apiNotFound, errorHandler } = require('./middleware/error');

function createApp() {
  const app = express();
  app.disable('x-powered-by');

  // CORS: the Vite dev server runs on another origin (5173).
  // In production the UI may live on a different host (e.g. onrender.com), so the
  // allowed origins come from CORS_ORIGIN. A value of "*" allows any origin.
  const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  app.use(
    cors({
      origin(origin, cb) {
        // No Origin header (curl, server-to-server) is always allowed.
        if (!origin || origins.includes('*') || origins.includes(origin.replace(/\/+$/, ''))) {
          return cb(null, true);
        }
        // Not allowed: answer without CORS headers so the browser blocks it.
        cb(null, false);
      },
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      maxAge: 86400,
    })
  );
  // Preflight for every route (Express 4 does not answer OPTIONS by itself).
  app.options('*', cors());

  app.use(express.json({ limit: '32kb' }));

  app.use('/api', apiRouter);
  app.use('/api', apiNotFound); // unknown /api/* paths -> JSON 404

  app.get('/', (req, res) => {
    res.type('html').send(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>ShortLink API</title></head>
<body style="font-family:system-ui;padding:40px">
<h1>ShortLink API</h1>
<p>REST endpoints:</p>
<ul>
<li><code>POST /api/links</code> — create a short link <code>{"url":"https://…","alias":"optional"}</code></li>
<li><code>GET /api/links</code> — list links with click totals</li>
<li><code>GET /api/links/:code</code> — one link with analytics</li>
<li><code>DELETE /api/links/:code</code> — delete a link</li>
<li><code>GET /api/stats</code> — dashboard totals</li>
<li><code>GET /:code</code> — redirect + record a click</li>
</ul>
<p>UI: <a href="http://localhost:5173">http://localhost:5173</a></p>
</body></html>`
    );
  });

  app.use(redirectRouter);

  app.use((req, res) => {
    res.status(404).type('text/plain').send('Not found');
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
