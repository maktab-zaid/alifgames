-- Cloudflare D1 Schema for Qaidah Perfect (3-Mode 50-Level Platform)
CREATE TABLE IF NOT EXISTS audio_assets (
  item_key TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('letter', 'lesson', 'word', 'instruction', 'question')),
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

-- Legacy Kids leaderboard (preserved for migration)
CREATE TABLE IF NOT EXISTS student_leaderboard (
  user_key TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  avatar_url TEXT NOT NULL DEFAULT '',
  highest_level INTEGER NOT NULL DEFAULT 1,
  stars INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

-- Mode-independent student progress (Kids / Standard / Advanced)
CREATE TABLE IF NOT EXISTS student_mode_progress (
  user_key TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('kids', 'standard', 'advanced')),
  highest_level INTEGER NOT NULL DEFAULT 1,
  stars INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  progress_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_key, mode)
);

-- Detailed game & final test attempts for analytics and server-side validation
CREATE TABLE IF NOT EXISTS game_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_key TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('kids', 'standard', 'advanced')),
  level_number INTEGER NOT NULL,
  activity_id TEXT NOT NULL,
  is_final_test INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL,
  total_count INTEGER NOT NULL,
  score_pct INTEGER NOT NULL,
  stars_earned INTEGER NOT NULL DEFAULT 0,
  points_earned INTEGER NOT NULL DEFAULT 0,
  time_taken_ms INTEGER NOT NULL DEFAULT 0,
  passed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_game_attempts_user_mode ON game_attempts(user_key, mode, level_number);

-- Mode-separated competitive leaderboard
CREATE TABLE IF NOT EXISTS student_mode_leaderboard (
  user_key TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('kids', 'standard', 'advanced')),
  display_name TEXT NOT NULL,
  avatar_url TEXT NOT NULL DEFAULT '',
  highest_level INTEGER NOT NULL DEFAULT 1,
  stars INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  levels_completed INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_key, mode)
);

CREATE INDEX IF NOT EXISTS idx_mode_leaderboard_rank
  ON student_mode_leaderboard(mode, stars DESC, total_points DESC, highest_level DESC);

-- Real anonymous & authenticated visitor analytics (never fabricated)
CREATE TABLE IF NOT EXISTS visitor_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_id TEXT NOT NULL,
  is_authenticated INTEGER NOT NULL DEFAULT 0,
  path TEXT NOT NULL DEFAULT '/',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_visitor_events_date ON visitor_events(created_at, visitor_id);

-- Security & Admin audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

-- Mode-independent Student Achievements (with Teacher Verification support)
CREATE TABLE IF NOT EXISTS student_achievements (
  user_key TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('kids', 'standard', 'advanced')),
  achievement_id TEXT NOT NULL,
  progress_pct INTEGER NOT NULL DEFAULT 0,
  earned_at TEXT,
  teacher_verified INTEGER NOT NULL DEFAULT 0,
  verified_by TEXT NOT NULL DEFAULT '',
  teacher_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_key, mode, achievement_id)
);

-- Google Login Records for Admin Analytics
CREATE TABLE IF NOT EXISTS student_login_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student',
  logged_in_at TEXT NOT NULL
);

-- Server-timestamped per-question timer sessions (prevents timer reset on refresh)
CREATE TABLE IF NOT EXISTS question_sessions (
  user_key TEXT NOT NULL,
  session_key TEXT NOT NULL,
  question_index INTEGER NOT NULL,
  started_at INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_key, session_key, question_index)
);
