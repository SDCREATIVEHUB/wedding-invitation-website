CREATE TABLE IF NOT EXISTS sites (
  id          TEXT PRIMARY KEY,
  token       TEXT UNIQUE NOT NULL,      -- long secret, lives in the buyer's edit link
  passcode    TEXT UNIQUE NOT NULL,      -- short, e.g. AB-1234, for resuming
  code        TEXT NOT NULL,             -- the Etsy access code used
  slug        TEXT UNIQUE,               -- public path, frozen once set
  data        TEXT NOT NULL,             -- JSON: names, events, groups, photos
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sites_code ON sites(code);

CREATE TABLE IF NOT EXISTS rsvps (
  id          TEXT PRIMARY KEY,
  site_id     TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  group_id    TEXT NOT NULL,
  name        TEXT NOT NULL,
  guests      INTEGER NOT NULL DEFAULT 1,
  answers     TEXT NOT NULL,             -- JSON {eventId: true|false}
  note        TEXT,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rsvps_site ON rsvps(site_id);
