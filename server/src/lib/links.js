'use strict';
/**
 * Data access for links and clicks. All SQL lives here so the routes stay thin.
 */
const { pool } = require('../db/pool');

/** Shape a DB row (+ optional aggregates) into the API's link object. */
function toLink(row, baseUrl) {
  return {
    code: row.code,
    shortUrl: `${baseUrl}/${row.code}`,
    url: row.original_url,
    title: row.title || '',
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    totalClicks: Number(row.total_clicks || 0),
    lastClick: row.last_click ? new Date(row.last_click).toISOString() : null,
  };
}

/** All links with click totals, newest first. */
async function listLinks(baseUrl) {
  const { rows } = await pool.query(`
    SELECT l.id, l.code, l.original_url, l.title, l.created_at,
           COUNT(c.id) AS total_clicks,
           MAX(c.clicked_at) AS last_click
    FROM links l
    LEFT JOIN clicks c ON c.link_id = l.id
    GROUP BY l.id
    ORDER BY l.created_at DESC
  `);
  return rows.map((r) => toLink(r, baseUrl));
}

/** One link + aggregates by code, or null. */
async function getLinkByCode(code) {
  const { rows } = await pool.query(
    `SELECT l.id, l.code, l.original_url, l.title, l.created_at,
            COUNT(c.id) AS total_clicks, MAX(c.clicked_at) AS last_click
     FROM links l
     LEFT JOIN clicks c ON c.link_id = l.id
     WHERE l.code = $1
     GROUP BY l.id`,
    [code]
  );
  return rows[0] || null;
}

/** Insert a link. Returns the row; throws { code: '23505' } if the code is taken. */
async function insertLink({ code, originalUrl, title }) {
  const { rows } = await pool.query(
    `INSERT INTO links (code, original_url, title)
     VALUES ($1, $2, $3)
     RETURNING id, code, original_url, title, created_at`,
    [code, originalUrl, title || '']
  );
  return rows[0];
}

async function deleteLinkByCode(code) {
  const { rowCount } = await pool.query('DELETE FROM links WHERE code = $1', [code]);
  return rowCount > 0;
}

/** Records a click for a link id. */
async function insertClick({ linkId, referrer, source, userAgent, ipHash }) {
  await pool.query(
    `INSERT INTO clicks (link_id, referrer, source, user_agent, ip_hash)
     VALUES ($1, $2, $3, $4, $5)`,
    [linkId, (referrer || '').slice(0, 500), source, (userAgent || '').slice(0, 300), ipHash || '']
  );
}

/** Full analytics for one link: totals, by source, by month/day, last 100 clicks. */
async function getStats(code) {
  const link = await getLinkByCode(code);
  if (!link) return null;

  const [bySource, byMonth, byDay, recent] = await Promise.all([
    pool.query(
      `SELECT source, COUNT(*)::int AS n FROM clicks WHERE link_id = $1 GROUP BY source`,
      [link.id]
    ),
    pool.query(
      `SELECT to_char(date_trunc('month', clicked_at AT TIME ZONE 'UTC'), 'YYYY-MM') AS bucket,
              COUNT(*)::int AS n
       FROM clicks WHERE link_id = $1 GROUP BY 1 ORDER BY 1`,
      [link.id]
    ),
    pool.query(
      `SELECT to_char(date_trunc('day', clicked_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS bucket,
              COUNT(*)::int AS n
       FROM clicks WHERE link_id = $1 GROUP BY 1 ORDER BY 1`,
      [link.id]
    ),
    pool.query(
      `SELECT clicked_at, referrer, source, user_agent
       FROM clicks WHERE link_id = $1 ORDER BY clicked_at DESC LIMIT 100`,
      [link.id]
    ),
  ]);

  const sources = { Email: 0, SMS: 0, Direct: 0, Web: 0, Other: 0 };
  for (const r of bySource.rows) sources[r.source] = r.n;

  return {
    code: link.code,
    url: link.original_url,
    title: link.title || '',
    createdAt: new Date(link.created_at).toISOString(),
    totalClicks: Number(link.total_clicks || 0),
    lastClick: link.last_click ? new Date(link.last_click).toISOString() : null,
    bySource: sources,
    byMonth: Object.fromEntries(byMonth.rows.map((r) => [r.bucket, r.n])),
    byDay: Object.fromEntries(byDay.rows.map((r) => [r.bucket, r.n])),
    clicks: recent.rows.map((r) => ({
      time: new Date(r.clicked_at).toISOString(),
      referrer: r.referrer,
      source: r.source,
      userAgent: r.user_agent,
    })),
  };
}

/** Dashboard-wide totals. */
async function getOverallStats() {
  const [totals, byMonth, bySource] = await Promise.all([
    pool.query(`
      SELECT (SELECT COUNT(*)::int FROM links)  AS total_links,
             (SELECT COUNT(*)::int FROM clicks) AS total_clicks`),
    pool.query(`
      SELECT to_char(date_trunc('month', clicked_at AT TIME ZONE 'UTC'), 'YYYY-MM') AS bucket,
             COUNT(*)::int AS n
      FROM clicks GROUP BY 1 ORDER BY 1`),
    pool.query(`SELECT source, COUNT(*)::int AS n FROM clicks GROUP BY source`),
  ]);
  const sources = { Email: 0, SMS: 0, Direct: 0, Web: 0, Other: 0 };
  for (const r of bySource.rows) sources[r.source] = r.n;
  return {
    totalLinks: totals.rows[0].total_links,
    totalClicks: totals.rows[0].total_clicks,
    byMonth: Object.fromEntries(byMonth.rows.map((r) => [r.bucket, r.n])),
    bySource: sources,
  };
}

module.exports = {
  listLinks,
  getLinkByCode,
  insertLink,
  deleteLinkByCode,
  insertClick,
  getStats,
  getOverallStats,
  toLink,
};
