import { Env, getAuthenticatedSession } from '../_lib/auth';
import { ensurePlatformTables, normalizeMode } from '../_lib/db';

interface AchievementRow {
  user_key: string;
  mode: string;
  achievement_id: string;
  progress_pct: number;
  earned_at: string | null;
  teacher_verified: number;
  verified_by: string;
  teacher_note?: string;
  updated_at: string;
}

async function ensureTeacherNoteColumn(db: D1Database): Promise<void> {
  try {
    await db
      .prepare("ALTER TABLE student_achievements ADD COLUMN teacher_note TEXT NOT NULL DEFAULT ''")
      .run();
  } catch {
    // column already exists
  }
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ configured: false, items: [] });
  }
  const session = await getAuthenticatedSession(request, env);
  if (!session?.email) {
    return Response.json({ configured: true, authenticated: false, items: [] });
  }

  try {
    await ensurePlatformTables(env.DB);
    await ensureTeacherNoteColumn(env.DB);
    const url = new URL(request.url);
    const mode = normalizeMode(url.searchParams.get('mode'));
    const requestedKey = url.searchParams.get('userKey');
    const targetKey =
      session.role === 'admin' && requestedKey
        ? requestedKey.trim().toLowerCase()
        : session.email.trim().toLowerCase();

    const { results } = await env.DB.prepare(
      'SELECT user_key, mode, achievement_id, progress_pct, earned_at, teacher_verified, verified_by, teacher_note, updated_at FROM student_achievements WHERE user_key = ? AND mode = ?'
    )
      .bind(targetKey, mode)
      .all<AchievementRow>();

    return Response.json({
      configured: true,
      authenticated: true,
      mode,
      items: (results || []).map((r) => ({
        achievementId: r.achievement_id,
        progressPct: Number(r.progress_pct || 0),
        earnedAt: r.earned_at || null,
        teacherVerified: Boolean(r.teacher_verified),
        verifiedBy: r.verified_by || '',
        teacherNote: r.teacher_note || '',
        updatedAt: r.updated_at,
      })),
    });
  } catch (err) {
    return Response.json(
      { configured: true, items: [], error: err instanceof Error ? err.message : 'Query failed' },
      { status: 500 }
    );
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ ok: false, error: 'D1 not configured' }, { status: 503 });
  }
  const session = await getAuthenticatedSession(request, env);
  if (!session?.email) {
    return Response.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  }

  try {
    await ensurePlatformTables(env.DB);
    await ensureTeacherNoteColumn(env.DB);
    const body = (await request.json().catch(() => ({}))) as {
      action?: 'sync' | 'teacher_verify';
      mode?: string;
      userKey?: string;
      achievementId?: string;
      verified?: boolean;
      note?: string;
      achievements?: Array<{
        achievementId: string;
        progressPct: number;
        earned: boolean;
        teacherRequired?: boolean;
      }>;
    };

    const mode = normalizeMode(body.mode);
    const now = new Date().toISOString();

    // Admin-only Teacher Verification for practical reading / Makharij achievements
    if (body.action === 'teacher_verify') {
      if (session.role !== 'admin') {
        return Response.json({ ok: false, error: 'Admin / Teacher authorization required' }, { status: 403 });
      }
      const targetUser = String(body.userKey || '').trim().toLowerCase();
      const achId = String(body.achievementId || '').trim().slice(0, 60);
      const verified = body.verified ? 1 : 0;
      const note = String(body.note || '').trim().slice(0, 200);
      if (!targetUser || !achId) {
        return Response.json({ ok: false, error: 'Missing userKey or achievementId' }, { status: 400 });
      }

      await env.DB.prepare(
        `INSERT INTO student_achievements
         (user_key, mode, achievement_id, progress_pct, earned_at, teacher_verified, verified_by, teacher_note, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_key, mode, achievement_id) DO UPDATE SET
           teacher_verified = excluded.teacher_verified,
           verified_by = excluded.verified_by,
           teacher_note = excluded.teacher_note,
           progress_pct = CASE WHEN excluded.teacher_verified = 1 THEN 100 ELSE student_achievements.progress_pct END,
           earned_at = CASE WHEN excluded.teacher_verified = 1 THEN COALESCE(student_achievements.earned_at, excluded.updated_at) ELSE NULL END,
           updated_at = excluded.updated_at`
      )
        .bind(targetUser, mode, achId, verified ? 100 : 0, verified ? now : null, verified, session.email, note, now)
        .run();

      await env.DB.prepare(
        'INSERT INTO audit_logs (actor_email, action, details, created_at) VALUES (?, ?, ?, ?)'
      )
        .bind(session.email, 'teacher_verify_achievement', `${targetUser} | ${mode} | ${achId} | verified=${verified} | ${note}`, now)
        .run();

      return Response.json({ ok: true });
    }

    // Student sync: validate against real server-side progress/attempts (never award unearned achievements!)
    const userKey = session.email.trim().toLowerCase();
    const progRow = await env.DB.prepare(
      'SELECT highest_level, progress_json FROM student_mode_progress WHERE user_key = ? AND mode = ?'
    )
      .bind(userKey, mode)
      .first<{ highest_level: number; progress_json: string }>();

    const attemptsRow = await env.DB.prepare(
      'SELECT COUNT(*) as cnt FROM game_attempts WHERE user_key = ? AND mode = ?'
    )
      .bind(userKey, mode)
      .first<{ cnt: number }>();

    let highestLvl = Number(progRow?.highest_level || 1);
    let lessonsDoneCount = 0;
    try {
      const parsed = progRow?.progress_json ? JSON.parse(progRow.progress_json) : null;
      if (parsed && Array.isArray(parsed.lessonsCompleted)) {
        lessonsDoneCount = parsed.lessonsCompleted.length;
      }
    } catch {
      // ignore
    }
    const attemptsCount = Number(attemptsRow?.cnt || 0);

    const list = Array.isArray(body.achievements) ? body.achievements.slice(0, 30) : [];
    for (const item of list) {
      const achId = String(item.achievementId || '').slice(0, 60);
      if (!achId) continue;
      const pct = Math.max(0, Math.min(100, Math.floor(Number(item.progressPct || 0))));
      // Teacher-verified achievements can ONLY be marked earned by Admin
      const canEarn =
        !item.teacherRequired &&
        Boolean(item.earned) &&
        pct >= 100 &&
        (highestLvl > 1 || lessonsDoneCount > 0 || attemptsCount > 0);

      await env.DB.prepare(
        `INSERT INTO student_achievements
         (user_key, mode, achievement_id, progress_pct, earned_at, teacher_verified, verified_by, updated_at)
         VALUES (?, ?, ?, ?, ?, 0, '', ?)
         ON CONFLICT(user_key, mode, achievement_id) DO UPDATE SET
           progress_pct = MAX(student_achievements.progress_pct, excluded.progress_pct),
           earned_at = COALESCE(student_achievements.earned_at, excluded.earned_at),
           updated_at = excluded.updated_at`
      )
        .bind(userKey, mode, achId, pct, canEarn ? now : null, now)
        .run();
    }

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to sync achievements' },
      { status: 500 }
    );
  }
};
