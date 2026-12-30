'use strict';
/**
 * /api routes — JSON only.
 *   GET    /api/health        -> { ok: true }
 *   GET    /api/links         -> { links: [...] }
 *   POST   /api/links         -> 201 { link }
 *   GET    /api/links/:code   -> { link, stats }
 *   DELETE /api/links/:code   -> { ok: true }
 *   GET    /api/stats         -> dashboard totals
 */
const express = require('express');
const crypto = require('crypto');
const { customAlphabet } = require('nanoid');
const { normalizeUrl, validAlias } = require('../lib/url');
const links = require('../lib/links');

const router = express.Router();

// 6-char codes from an unambiguous alphabet (no 0/O/1/l/I) — ~1.1 billion combinations.
const nanoid = customAlphabet('abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);

function baseUrl(req) {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/+$/, '');
  return `${req.protocol}://${req.get('host')}`;
}

router.get('/health', (req, res) => res.json({ ok: true }));

router.get('/links', async (req, res, next) => {
  try {
    res.json({ links: await links.listLinks(baseUrl(req)) });
  } catch (e) { next(e); }
});

router.post('/links', async (req, res, next) => {
  try {
    const body = req.body || {};
    const originalUrl = normalizeUrl(body.url);
    if (!originalUrl) return res.status(400).json({ error: 'Please enter a valid http(s) URL.' });

    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '';
    let code;

    if (body.alias !== undefined && body.alias !== null && String(body.alias).trim() !== '') {
      const alias = String(body.alias).trim();
      if (!validAlias(alias)) {
        return res.status(400).json({ error: 'Alias must be 2–32 letters, numbers, - or _.' });
      }
      const existing = await links.getLinkByCode(alias);
      if (existing) return res.status(409).json({ error: 'That alias is already taken.' });
      code = alias;
    } else {
      // Retry a few times on the (rare) collision with an existing code.
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidate = nanoid();
        try {
          const row = await links.insertLink({ code: candidate, originalUrl, title });
          return res.status(201).json({ link: links.toLink(row, baseUrl(req)) });
        } catch (e) {
          if (e.code === '23505') continue; // unique_violation — try another code
          throw e;
        }
      }
      return res.status(500).json({ error: 'Could not allocate a short code, please retry.' });
    }

    const row = await links.insertLink({ code, originalUrl, title });
    return res.status(201).json({ link: links.toLink(row, baseUrl(req)) });
  } catch (e) { next(e); }
});

router.get('/links/:code', async (req, res, next) => {
  try {
    const stats = await links.getStats(req.params.code);
    if (!stats) return res.status(404).json({ error: 'Link not found.' });
    res.json({ link: { ...stats, shortUrl: `${baseUrl(req)}/${stats.code}` }, stats });
  } catch (e) { next(e); }
});

router.delete('/links/:code', async (req, res, next) => {
  try {
    const ok = await links.deleteLinkByCode(req.params.code);
    if (!ok) return res.status(404).json({ error: 'Link not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/stats', async (req, res, next) => {
  try {
    res.json(await links.getOverallStats());
  } catch (e) { next(e); }
});

module.exports = router;
