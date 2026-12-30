# ShortLink — URL Shortener (React + Express + PostgreSQL)

A Bitly-style URL shortener with click analytics. No login, no accounts.

## Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18 (Vite), JavaScript, CSS, hooks, Axios |
| Backend  | Node.js, Express 4, REST |
| Database | PostgreSQL 16 (`links`, `clicks`) |
| Codes    | `nanoid` custom alphabet, 6 chars (no 0/O/1/l/I) |

## Layout

```
shortlink/
├── server/                  Express API + PostgreSQL
│   ├── src/index.js         entry point (port 4000)
│   ├── src/app.js           app factory (CORS, routes, error handling)
│   ├── src/routes/api.js    /api/links, /api/links/:code, /api/stats, /api/health
│   ├── src/routes/redirect.js  GET /:code → 302 + click record
│   ├── src/lib/links.js     all SQL (links + clicks + stats)
│   ├── src/lib/url.js       URL normalisation, alias validation, referrer classification
│   ├── src/db/schema.sql    tables + indexes
│   ├── src/db/migrate.js    applies schema.sql
│   └── test/api.test.js     12 tests against a real test DB
├── web/                     React app (Vite, port 5173)
│   ├── src/App.jsx          views, state, data loading
│   ├── src/api.js           Axios client
│   ├── src/components/      Sidebar, Chart, StatCards, EngagementList, CreateCard, CustomPreview, Icons
│   ├── src/utils.js         chart series, formatting
│   └── src/styles.css
└── README.md
```

## Setup

```bash
# 1. Databases (PostgreSQL 16 running locally as user postgres)
createdb shortlink_arch
createdb shortlink_arch_test

# 2. API
cd server
cp .env.example .env          # edit DATABASE_URL if your Postgres needs a password
npm install
npm run migrate
npm start                     # http://127.0.0.1:4000

# 3. Web (second terminal)
cd web
npm install
npm run dev                   # http://127.0.0.1:5173
```

The Vite dev server proxies `/api/*` to `http://127.0.0.1:4000`, so the browser
only talks to port 5173. Short links are built from `BASE_URL` in `server/.env`
(default `http://localhost:4000`).

## REST API

| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/api/links` | `{ "url": "example.com/x", "alias": "optional", "title": "optional" }` | `201 { link }` · `400` invalid URL/alias · `409` alias taken |
| GET | `/api/links` | – | `{ links: [...] }` newest first, with `totalClicks`, `lastClick` |
| GET | `/api/links/:code` | – | `{ link, stats }` — `bySource`, `byMonth`, `byDay`, last 100 clicks |
| DELETE | `/api/links/:code` | – | `{ ok: true }` (clicks cascade) |
| GET | `/api/stats` | – | dashboard totals |
| GET | `/api/health` | – | `{ ok: true }` |
| GET | `/:code` | – | `302` to the original URL + records a click; `404` page if unknown |

### Click tracking
Every `GET /:code` inserts a row into `clicks`: timestamp, `referrer`, classified
`source` (Email / SMS / Direct / Web / Other), `user_agent`, and a salted
SHA-256 hash of the IP (the raw IP is never stored). A logging failure never
blocks the redirect.

## UI

Matches the "Shortie" design: left sidebar (Dashboard, Links, Custom Link,
Setting), PERFORMANCE header with Date created /
Top performing radio and Yearly / Monthly range, two stat tiles (Total Clicks,
Email/SMS/Direct), monthly bar chart with hover tooltip, ENGAGEMENT ALL TIME
list (rank, long URL, short URL, click count, Copy / Stats / Delete), and the
right column with CREATE NEW LINK (long URL, optional custom alias + title,
auto-copies the new short link) and CUSTOM YOUR LINK preview.

Stats opens an inline panel with source tags and the click log.

## Tests

```bash
cd server
npm test        # 12 tests: unit (url/alias/referrer) + API against shortlink_arch_test
```

## Not included (by design)

No login, signup, user accounts or authentication of any kind.
