export type ModeId = 'kids' | 'standard' | 'advanced';

export function normalizeMode(raw: unknown): ModeId {
  if (raw === 'standard' || raw === 'advanced' || raw === 'kids') return raw;
  return 'kids';
}

export async function ensurePlatformTables(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS student_mode_progress (
        user_key TEXT NOT NULL,
        mode TEXT NOT NULL CHECK (mode IN ('kids', 'standard', 'advanced')),
        highest_level INTEGER NOT NULL DEFAULT 1,
        stars INTEGER NOT NULL DEFAULT 0,
        total_points INTEGER NOT NULL DEFAULT 0,
        progress_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (user_key, mode)
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS game_attempts (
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
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS student_mode_leaderboard (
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
      )`
    ),
    db.prepare(
      `CREATE INDEX IF NOT EXISTS idx_mode_leaderboard_rank
       ON student_mode_leaderboard(mode, stars DESC, total_points DESC, highest_level DESC)`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS visitor_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        visitor_id TEXT NOT NULL,
        is_authenticated INTEGER NOT NULL DEFAULT 0,
        path TEXT NOT NULL DEFAULT '/',
        created_at TEXT NOT NULL
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        actor_email TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS student_achievements (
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
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS student_login_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_key TEXT NOT NULL,
        display_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        logged_in_at TEXT NOT NULL
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS question_sessions (
        user_key TEXT NOT NULL,
        session_key TEXT NOT NULL,
        question_index INTEGER NOT NULL,
        started_at INTEGER NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (user_key, session_key, question_index)
      )`
    ),
  ]);

  // Safe one-way migration of any legacy student_leaderboard rows into kids mode
  try {
    await db
      .prepare(
        `INSERT OR IGNORE INTO student_mode_leaderboard
         (user_key, mode, display_name, avatar_url, highest_level, stars, total_points, levels_completed, updated_at)
         SELECT user_key, 'kids', display_name, avatar_url, highest_level, stars, total_points, MAX(0, highest_level - 1), updated_at
         FROM student_leaderboard`
      )
      .run();
  } catch {
    // legacy table may not exist on fresh DB; safe to ignore
  }
}
