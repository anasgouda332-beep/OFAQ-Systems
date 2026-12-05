CREATE TABLE IF NOT EXISTS licenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key_hash TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  expires_at INTEGER,
  status TEXT NOT NULL DEFAULT 'active',
  device_id TEXT,
  device_name TEXT,
  created_at INTEGER NOT NULL,
  activated_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_licenses_key_hash ON licenses(key_hash);
