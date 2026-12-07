-- Cloudflare D1 Schema for Qaidah Perfect Audio Storage (Zero-Cost D1 Mode)
CREATE TABLE IF NOT EXISTS audio_assets (
  item_key TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('letter', 'lesson', 'word')),
  level_number INTEGER NOT NULL DEFAULT 1,
  arabic_text TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_ext TEXT NOT NULL,
  file_size INTEGER NOT NULL DEFAULT 0,
  uploaded_by TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audio_blobs (
  item_key TEXT PRIMARY KEY,
  audio_base64 TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audio_assets_category ON audio_assets(category, level_number);
