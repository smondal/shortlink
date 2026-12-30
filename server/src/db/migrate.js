'use strict';
/**
 * Applies schema.sql to the database in DATABASE_URL.
 * Idempotent: every statement uses IF NOT EXISTS.
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const { pool } = require('./pool');

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('Schema applied to', (process.env.DATABASE_URL || '').replace(/:[^:@/]+@/, ':***@') || 'default database');
  await pool.end();
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exitCode = 1;
  pool.end();
});
