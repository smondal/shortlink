-- ShortLink database schema
-- Run with: npm run migrate  (or: psql -d shortlink_arch -f src/db/schema.sql)

CREATE TABLE IF NOT EXISTS links (
  id           BIGSERIAL PRIMARY KEY,
  code         VARCHAR(32)  NOT NULL UNIQUE,
  original_url TEXT         NOT NULL,
  title        VARCHAR(200) NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clicks (
  id          BIGSERIAL PRIMARY KEY,
  link_id     BIGINT      NOT NULL REFERENCES links(id) ON DELETE CASCADE,
  clicked_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  referrer    VARCHAR(500) NOT NULL DEFAULT '',
  source      VARCHAR(16)  NOT NULL DEFAULT 'Direct',  -- Email | SMS | Direct | Web | Other
  user_agent  VARCHAR(300) NOT NULL DEFAULT '',
  ip_hash     VARCHAR(64)  NOT NULL DEFAULT ''          -- salted hash, never the raw IP
);

-- Fast lookups for the stats queries
CREATE INDEX IF NOT EXISTS idx_clicks_link_id_clicked_at ON clicks (link_id, clicked_at DESC);
CREATE INDEX IF NOT EXISTS idx_links_created_at ON links (created_at DESC);
