'use strict';
const { Pool } = require('pg');

const connectionString =
  process.env.DATABASE_URL || 'postgres://postgres@localhost:5432/shortlink_arch';

const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (err) => {
  // A pool-level error means an idle client died; log and let the pool recover.
  console.error('[pg] idle client error:', err.message);
});

module.exports = { pool };
