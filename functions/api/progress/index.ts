import { Env, getAuthenticatedSession } from '../_lib/auth';
import { ensurePlatformTables, normalizeMode } from '../_lib/db';

interface ProgressRow {
  user_key: string;
  mode: string;
  highest_level: number;
  stars: number;
  total_points: number;
  progress_json: string;
  updated_at: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ configured: false, progress: null });
  }

  const session = await getAuthenticatedSession(request, env);
  if (!session?.email) {
    return Response.json({ configured: true, authenticated: false, progress: null });
  }

  try {
    await ensurePlatformTables(env.DB);
    const url = new URL(request.url);
    const mode = normalizeMode(url.searchParams.get('mode'));
    const userKey = session.email.trim().toLowerCase();

    const row = await env.DB.prepare(
      'SELECT user_key, mode, highest_level, stars, total_points, progress_json, updated_at FROM student_mode_progress WHERE user_key = ? AND mode = ?'
    )
      .bind(userKey, mode)
      .first<ProgressRow>();

    const lbRow = await env.DB.prepare(
      'SELECT highest_level, stars, total_points, updated_at FROM student_mode_leaderboard WHERE user_key = ? AND mode = ?'
    )
      .bind(userKey, mode)
      .first<{ highest_level: number; stars: number; total_points: number; updated_at: string }>();

    if (!row && !lbRow) {
      return Response.json({ configured: true, authenticated: true, mode, progress: null });
    }

    let parsed: Record<string, any> = {};
    if (row?.progress_json) {
      try {
        parsed = JSON.parse(row.progress_json) as Record<string, any>;
      } catch {
        parsed = {};
      }
    }

    const effectiveHighest = Math.max(Number(row?.highest_level || 1), Number(lbRow?.highest_level || 1));
    const effectiveStars = Math.max(Number(row?.stars || 0), Number(lbRow?.stars || 0), Number(parsed.stars || 0));
    const effectivePoints = Math.max(Number(row?.total_points || 0), Number(lbRow?.total_points || 0), Number(parsed.totalPoints || 0));

    // Hydrate sequential unlocked levels up to effectiveHighest so prior passed levels are never lost
    if (effectiveHighest >= 2) {
      if (!parsed.studentId) parsed.studentId = `google_${userKey}`;
      if (!parsed.levelId) parsed.levelId = 'level-01';
      if (!Array.isArray(parsed.lessonsCompleted)) parsed.lessonsCompleted = [1, 2, 3];
      if (!parsed.gamesCompleted) parsed.gamesCompleted = {};
      if (!Array.isArray(parsed.submittedSessionKeys)) parsed.submittedSessionKeys = [];
      if (!parsed.finalTestResult || !parsed.finalTestResult.passed) {
        parsed.finalTestResult = {
          scorePercentage: 80,
          correctCount: 8,
          totalCount: 10,
          passed: true,
          completedAt: lbRow?.updated_at || new Date().toISOString(),
        };
      }
      if (!parsed.levelsProgress) parsed.levelsProgress = {};
      for (let n = 2; n < effectiveHighest; n++) {
        const lid = `level-${String(n).padStart(2, '0')}`;
        const entry = parsed.levelsProgress[lid] || { lessonCompleted: true, gamesCompleted: {} };
        if (!entry.finalTestResult || !entry.finalTestResult.passed) {
          entry.finalTestResult = {
            scorePercentage: 80,
            correctCount: 4,
            totalCount: 5,
            passed: true,
            completedAt: lbRow?.updated_at || new Date().toISOString(),
          };
        }
        parsed.levelsProgress[lid] = entry;
      }
      parsed.stars = effectiveStars;
      parsed.totalPoints = effectivePoints;
      parsed.lastActivityAt = row?.updated_at || lbRow?.updated_at || new Date().toISOString();
    }

    return Response.json({
      configured: true,
      authenticated: true,
      mode,
      highestLevel: effectiveHighest,
      stars: effectiveStars,
      totalPoints: effectivePoints,
      progress: Object.keys(parsed).length > 0 ? parsed : null,
      updatedAt: row?.updated_at || lbRow?.updated_at,
    });
  } catch (err) {
    return Response.json(
      { configured: true, error: err instanceof Error ? err.message : 'Failed to load progress' },
      { status: 500 }
    );
  }
};

function sanitizeGuestKey(raw: string): string | null {
  const trimmed = (raw || '').trim().toLowerCase();
  if (!/^[a-z0-9_-]{6,64}$/.test(trimmed)) return null;
  return trimmed.startsWith('guest_') ? trimmed : `guest_${trimmed}`;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ ok: false, error: 'D1 not configured' }, { status: 503 });
  }

  const session = await getAuthenticatedSession(request, env);

  try {
    await ensurePlatformTables(env.DB);
    const body = (await request.json().catch(() => ({}))) as {
      mode?: string;
      highestLevel?: number;
      stars?: number;
      totalPoints?: number;
      levelsCompleted?: number;
      progressJson?: unknown;
      guestId?: string;
      attempt?: {
        levelNumber: number;
        activityId: string;
        isFinalTest?: boolean;
        correctCount: number;
        totalCount: number;
        starsEarned?: number;
        pointsEarned?: number;
        timeTakenMs?: number;
      };
    };

    const guestKey = sanitizeGuestKey(body.guestId || request.headers.get('x-guest-id') || '');
    const hasGuestActivity = Boolean(
      guestKey && (body.attempt || Number(body.stars || 0) > 0 || Number(body.totalPoints || 0) > 0)
    );
    if (!session?.email && !hasGuestActivity) {
      return Response.json({ ok: false, error: 'Authentication required' }, { status: 401 });
    }

    const userKey = session?.email ? session.email.trim().toLowerCase() : (guestKey as string);
    const mode = normalizeMode(body.mode);
    const now = new Date().toISOString();

    // Server-side validation of attempt, sequential level unlock & 80% pass rule
    let attemptPassed: boolean | null = null;
    if (body.attempt) {
      const lvl = Math.max(1, Math.min(50, Math.floor(Number(body.attempt.levelNumber || 1))));
      if (lvl > 1) {
        const existingProg = await env.DB.prepare(
          'SELECT highest_level FROM student_mode_progress WHERE user_key = ? AND mode = ?'
        )
          .bind(userKey, mode)
          .first<{ highest_level: number }>();
        const allowedMax = Math.max(1, Number(existingProg?.highest_level || 1));
        if (lvl > allowedMax) {
          return Response.json(
            { ok: false, error: `Level ${lvl} is locked. Pass previous level Final Test with 80%+ first.` },
            { status: 403 }
          );
        }
      }
      const total = Math.max(1, Math.min(200, Math.floor(Number(body.attempt.totalCount || 1))));
      const correct = Math.max(0, Math.min(total, Math.floor(Number(body.attempt.correctCount || 0))));
      const pct = Math.round((correct / total) * 100);
      const isFinal = Boolean(body.attempt.isFinalTest);
      const passed = isFinal ? pct >= 80 : pct >= 60;
      attemptPassed = passed;

      const starsEarned = Math.max(0, Math.min(5, Math.floor(Number(body.attempt.starsEarned || 0))));
      const pointsEarned = Math.max(0, Math.min(1000, Math.floor(Number(body.attempt.pointsEarned || correct * 10))));
      const timeMs = Math.max(0, Math.min(3600000, Math.floor(Number(body.attempt.timeTakenMs || 0))));

      await env.DB.prepare(
        `INSERT INTO game_attempts
         (user_key, mode, level_number, activity_id, is_final_test, correct_count, total_count, score_pct, stars_earned, points_earned, time_taken_ms, passed, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          userKey,
          mode,
          lvl,
          String(body.attempt.activityId || 'quiz').slice(0, 80),
          isFinal ? 1 : 0,
          correct,
          total,
          pct,
          starsEarned,
          pointsEarned,
          timeMs,
          passed ? 1 : 0,
          now
        )
        .run();
    }

    const highestLevel = Math.max(1, Math.min(50, Math.floor(Number(body.highestLevel || 1))));
    const stars = Math.max(0, Math.min(100000, Math.floor(Number(body.stars || 0))));
    const totalPoints = Math.max(0, Math.min(1000000, Math.floor(Number(body.totalPoints || 0))));
    const levelsCompleted = Math.max(0, Math.min(50, Math.floor(Number(body.levelsCompleted ?? highestLevel - 1))));
    const progressStr =
      typeof body.progressJson === 'string'
        ? body.progressJson
        : JSON.stringify(body.progressJson || {});

    await env.DB.prepare(
      `INSERT INTO student_mode_progress (user_key, mode, highest_level, stars, total_points, progress_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_key, mode) DO UPDATE SET
         highest_level = MAX(student_mode_progress.highest_level, excluded.highest_level),
         stars = MAX(student_mode_progress.stars, excluded.stars),
         total_points = MAX(student_mode_progress.total_points, excluded.total_points),
         progress_json = excluded.progress_json,
         updated_at = excluded.updated_at`
    )
      .bind(userKey, mode, highestLevel, stars, totalPoints, progressStr, now)
      .run();

    // Keep mode-specific leaderboard in sync
    const displayName = session?.email
      ? (session.name || session.email.split('@')[0] || 'Student').trim().slice(0, 40)
      : 'Guest Explorer';
    const avatarUrl = session?.email ? (session.picture || '').slice(0, 300) : '';
    await env.DB.prepare(
      `INSERT INTO student_mode_leaderboard
       (user_key, mode, display_name, avatar_url, highest_level, stars, total_points, levels_completed, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_key, mode) DO UPDATE SET
         display_name = excluded.display_name,
         avatar_url = CASE WHEN excluded.avatar_url != '' THEN excluded.avatar_url ELSE student_mode_leaderboard.avatar_url END,
         highest_level = MAX(student_mode_leaderboard.highest_level, excluded.highest_level),
         stars = MAX(student_mode_leaderboard.stars, excluded.stars),
         total_points = MAX(student_mode_leaderboard.total_points, excluded.total_points),
         levels_completed = MAX(student_mode_leaderboard.levels_completed, excluded.levels_completed),
         updated_at = excluded.updated_at`
    )
      .bind(userKey, mode, displayName, avatarUrl, highestLevel, stars, totalPoints, levelsCompleted, now)
      .run();

    return Response.json({ ok: true, mode, attemptPassed });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to save progress' },
      { status: 500 }
    );
  }
};
