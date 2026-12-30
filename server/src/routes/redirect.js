'use strict';
/**
 * The redirect endpoint: GET /:code
 * - 302 to the original URL
 * - records the click (referrer, classified source, user agent, salted IP hash)
 * - unknown codes get a small "not found" page
 */
const express = require('express');
const crypto = require('crypto');
const { classifyReferrer, escapeHtml } = require('../lib/url');
const links = require('../lib/links');

const router = express.Router();
const CODE_RE = /^[a-zA-Z0-9_-]{2,32}$/;

function hashIp(req) {
  // Never store the raw IP: salt + SHA-256, truncated. Good enough for rough uniqueness.
  const salt = process.env.IP_HASH_SALT || 'shortlink';
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString().split(',')[0].trim();
  if (!ip) return '';
  return crypto.createHash('sha256').update(salt + '|' + ip).digest('hex').slice(0, 32);
}

router.get('/:code', async (req, res, next) => {
  const code = req.params.code;
  if (!CODE_RE.test(code)) return next(); // let the 404 handler answer

  try {
    const link = await links.getLinkByCode(code);
    if (!link) {
      return res.status(404).type('html').send(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Link not found — ShortLink</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font-family:system-ui,sans-serif;background:#f4f6fa;color:#1c1f2a;display:grid;place-items:center;height:100vh;margin:0}
main{background:#fff;border-radius:16px;padding:36px 44px;box-shadow:0 10px 30px rgba(28,31,42,.08);text-align:center}
h1{margin:0 0 8px;font-size:20px}p{margin:0 0 18px;color:#8b90a0}a{color:#2563eb;text-decoration:none;font-weight:600}</style>
</head><body><main><h1>Link not found</h1>
<p>The short link <strong>/${escapeHtml(code)}</strong> does not exist or was deleted.</p>
<a href="/">← Back to ShortLink</a></main></body></html>`);
    }

    // Record the click before redirecting. A logging failure must not block the redirect.
    const referrer = req.get('referer') || '';
    const userAgent = req.get('user-agent') || '';
    try {
      await links.insertClick({
        linkId: link.id,
        referrer,
        source: classifyReferrer(referrer),
        userAgent,
        ipHash: hashIp(req),
      });
    } catch (e) {
      console.error('[click] failed to record:', e.message);
    }

    res.set('Cache-Control', 'no-store');
    return res.redirect(302, link.original_url);
  } catch (e) { next(e); }
});

module.exports = router;
