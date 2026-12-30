'use strict';
/**
 * API tests against a real PostgreSQL database.
 * Run with: npm test
 * Uses TEST_DATABASE_URL (default: shortlink_arch_test) and truncates tables between tests.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgres://postgres@localhost:5432/shortlink_arch_test';
process.env.BASE_URL = 'http://test.local';

const fs = require('fs');
const { pool } = require('../src/db/pool');
const { createApp } = require('../src/app');
const { normalizeUrl, validAlias, classifyReferrer } = require('../src/lib/url');

let server;
let base;

test.before(async () => {
  await pool.query(fs.readFileSync(path.join(__dirname, '..', 'src', 'db', 'schema.sql'), 'utf8'));
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.beforeEach(async () => {
  await pool.query('TRUNCATE links RESTART IDENTITY CASCADE');
});

test.after(async () => {
  await new Promise((r) => server.close(r));
  await pool.end();
});

async function post(url, body) {
  const res = await fetch(base + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

test('unit: normalizeUrl', () => {
  assert.equal(normalizeUrl('example.com/a'), 'https://example.com/a');
  assert.equal(normalizeUrl('  https://example.com  '), 'https://example.com/');
  assert.equal(normalizeUrl('http://localhost:3000/x'), 'http://localhost:3000/x');
  assert.equal(normalizeUrl('javascript:alert(1)'), null);
  assert.equal(normalizeUrl('not a url'), null);
  assert.equal(normalizeUrl(''), null);
  assert.equal(normalizeUrl('https://' + 'a'.repeat(3000)), null);
});

test('unit: validAlias', () => {
  assert.equal(validAlias('my-demo_1'), true);
  assert.equal(validAlias('a'), false);
  assert.equal(validAlias('has space'), false);
  assert.equal(validAlias('api'), false);
});

test('unit: classifyReferrer', () => {
  assert.equal(classifyReferrer(''), 'Direct');
  assert.equal(classifyReferrer('https://mail.google.com/'), 'Email');
  assert.equal(classifyReferrer('https://t.co/xyz'), 'SMS');
  assert.equal(classifyReferrer('https://news.ycombinator.com/'), 'Web');
  assert.equal(classifyReferrer('not a url'), 'Other');
});

test('POST /api/links creates a short link with a 6-char code', async () => {
  const { status, body } = await post('/api/links', { url: 'example.com/some/long/path' });
  assert.equal(status, 201);
  assert.match(body.link.code, /^[a-zA-Z0-9]{6}$/);
  assert.equal(body.link.url, 'https://example.com/some/long/path');
  assert.equal(body.link.shortUrl, `http://test.local/${body.link.code}`);
  assert.equal(body.link.totalClicks, 0);
});

test('POST /api/links rejects an invalid URL', async () => {
  for (const url of ['javascript:alert(1)', 'not a url', '', null]) {
    const { status } = await post('/api/links', { url });
    assert.equal(status, 400, `expected 400 for ${JSON.stringify(url)}`);
  }
});

test('POST /api/links with a custom alias, and conflict on reuse', async () => {
  const first = await post('/api/links', { url: 'https://example.com', alias: 'my-link' });
  assert.equal(first.status, 201);
  assert.equal(first.body.link.code, 'my-link');

  const second = await post('/api/links', { url: 'https://example.org', alias: 'my-link' });
  assert.equal(second.status, 409);
});

test('GET /:code redirects 302 and records the click with its source', async () => {
  const { body } = await post('/api/links', { url: 'https://example.com/target' });
  const code = body.link.code;

  const r1 = await fetch(`${base}/${code}`, { redirect: 'manual' });
  assert.equal(r1.status, 302);
  assert.equal(r1.headers.get('location'), 'https://example.com/target');

  await fetch(`${base}/${code}`, { redirect: 'manual', headers: { Referer: 'https://mail.google.com/' } });
  await fetch(`${base}/${code}`, { redirect: 'manual', headers: { Referer: 'https://t.co/abc' } });

  const stats = await (await fetch(`${base}/api/links/${code}`)).json();
  assert.equal(stats.stats.totalClicks, 3);
  assert.deepEqual(stats.stats.bySource, { Email: 1, SMS: 1, Direct: 1, Web: 0, Other: 0 });
  assert.equal(stats.stats.clicks.length, 3);
  assert.ok(stats.stats.byMonth[new Date().toISOString().slice(0, 7)] >= 3);
});

test('GET /:code returns 404 for an unknown code', async () => {
  const r = await fetch(`${base}/nosuchcode`, { redirect: 'manual' });
  assert.equal(r.status, 404);
  assert.match(await r.text(), /Link not found/);
});

test('GET /api/links lists links newest first with totals', async () => {
  const a = await post('/api/links', { url: 'https://example.com/a' });
  await post('/api/links', { url: 'https://example.com/b' });
  await fetch(`${base}/${a.body.link.code}`, { redirect: 'manual' });

  const { links } = await (await fetch(`${base}/api/links`)).json();
  assert.equal(links.length, 2);
  assert.equal(links[0].url, 'https://example.com/b'); // newest first
  assert.equal(links[1].totalClicks, 1);
  assert.ok(links[1].lastClick);
});

test('DELETE /api/links/:code removes the link and its clicks', async () => {
  const { body } = await post('/api/links', { url: 'https://example.com/x' });
  await fetch(`${base}/${body.link.code}`, { redirect: 'manual' });

  const del = await fetch(`${base}/api/links/${body.link.code}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
  assert.equal((await fetch(`${base}/api/links/${body.link.code}`)).status, 404);
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM clicks');
  assert.equal(rows[0].n, 0); // ON DELETE CASCADE
});

test('GET /api/stats aggregates across links', async () => {
  const a = await post('/api/links', { url: 'https://example.com/a' });
  const b = await post('/api/links', { url: 'https://example.com/b' });
  await fetch(`${base}/${a.body.link.code}`, { redirect: 'manual' });
  await fetch(`${base}/${b.body.link.code}`, { redirect: 'manual' });

  const stats = await (await fetch(`${base}/api/stats`)).json();
  assert.equal(stats.totalLinks, 2);
  assert.equal(stats.totalClicks, 2);
  assert.equal(stats.bySource.Direct, 2);
});

test('unknown /api path returns JSON 404', async () => {
  const r = await fetch(`${base}/api/nope`);
  assert.equal(r.status, 404);
  assert.deepEqual(await r.json(), { error: 'Not found' });
});
