'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { createApp } = require('./app');
const { pool } = require('./db/pool');

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '127.0.0.1';

const app = createApp();
const server = app.listen(PORT, HOST, () => {
  console.log(`ShortLink API listening on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
});

// Verify the DB is reachable at boot (fails loudly instead of on the first request).
pool.query('SELECT 1').then(
  () => console.log('PostgreSQL connection OK'),
  (err) => console.error('PostgreSQL connection FAILED:', err.message)
);

function shutdown(signal) {
  console.log(`\n${signal} received, shutting down…`);
  server.close(() => pool.end().then(() => process.exit(0)));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
