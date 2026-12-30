'use strict';

/**
 * Accepts what a human types and returns a canonical http(s) URL, or null.
 * - trims whitespace
 * - adds https:// when the scheme is missing ("example.com/x" -> "https://example.com/x")
 * - rejects any scheme other than http/https (javascript:, data:, file:, ...)
 * - rejects hosts without a dot unless they are localhost
 */
function normalizeUrl(input) {
  if (typeof input !== 'string') return null;
  let raw = input.trim();
  if (!raw || raw.length > 2048) return null;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) raw = 'https://' + raw;
  let u;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  const host = u.hostname;
  if (!host) return null;
  if (!host.includes('.') && host !== 'localhost' && !/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return null;
  return u.toString();
}

/** A custom alias: 2–32 chars, letters/digits/-/_ ; reserved words are refused. */
const RESERVED = new Set(['api', 'health', 'public', 'favicon.ico', 'admin']);
function validAlias(alias) {
  if (typeof alias !== 'string') return false;
  return /^[a-zA-Z0-9_-]{2,32}$/.test(alias) && !RESERVED.has(alias.toLowerCase());
}

/** Classifies a Referer header into the buckets the dashboard shows. */
function classifyReferrer(referer) {
  if (!referer) return 'Direct';
  let host;
  try {
    host = new URL(referer).hostname.toLowerCase();
  } catch {
    return 'Other';
  }
  if (!host) return 'Direct';
  if (/(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|outlook\.com|mail\.yahoo\.com|mail\.yandex\.com|protonmail\.com|icloud\.com|zoho\.com)$/.test(host)) return 'Email';
  if (/(^|\.)(t\.co|bit\.ly|wa\.me|api\.whatsapp\.com|whatsapp\.com|telegram\.org|t\.me|messages\.google\.com|sms|m\.facebook\.com|lm\.facebook\.com|l\.instagram\.com|instagram\.com|linkedin\.com|lnkd\.in)$/.test(host)) return 'SMS';
  return 'Web';
}

/** Very small HTML-escape so a URL/title can never break a response page. */
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

module.exports = { normalizeUrl, validAlias, classifyReferrer, escapeHtml, RESERVED };
