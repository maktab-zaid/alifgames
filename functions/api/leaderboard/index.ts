import { Env, getAuthenticatedSession } from '../_lib/auth';
import { ensurePlatformTables, normalizeMode } from '../_lib/db';

interface LeaderboardRow {
  user_key: string;
  mode: string;
  display_name: string;
  avatar_url: string;
  highest_level: number;
  stars: number;
  total_points: number;
  levels_completed: number;
  updated_at: string;
}

function sanitizeDisplayName(name: string, email: string): string {
  const cleaned = (name || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  if (cleaned) return cleaned;
  const prefix = (email || '').split('@')[0] || 'Student';
  return prefix.slice(0, 30);
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({
      configured: false,
      mode: 'kids',
      entries: [],
      myRank: null,
      myEntry: null,
      nextTarget: null,
      message: 'Cloudflare D1 binding (DB) is not configured yet.',
    });
  }

  try {
    await ensurePlatformTables(env.DB);
    const url = new URL(request.url);
    const mode = normalizeMode(url.searchParams.get('mode'));
    const session = await getAuthenticatedSession(request, env);
    const myKey = session?.email ? session.email.trim().toLowerCase() : null;

    const { results } = await env.DB.prepare(
      `SELECT user_key, mode, display_name, avatar_url, highest_level, stars, total_points, levels_completed, updated_at
       FROM student_mode_leaderboard
       WHERE mode = ? AND (stars > 0 OR total_points > 0)
       ORDER BY stars DESC, total_points DESC, highest_level DESC, updated_at ASC
       LIMIT 50`
    )
      .bind(mode)
      .all<LeaderboardRow>();

    const rows = results || [];
    const entries = rows.map((row, idx) => ({
      rank: idx + 1,
      mode: row.mode,
      displayName: row.display_name,
      avatarUrl: row.avatar_url || '',
      highestLevel: Number(row.highest_level || 1),
      stars: Number(row.stars || 0),
      totalPoints: Number(row.total_points || 0),
      levelsCompleted: Number(row.levels_completed || 0),
      completionPct: Math.min(100, Math.round((Number(row.levels_completed || 0) / 50) * 100)),
      updatedAt: row.updated_at,
      isMe: Boolean(myKey && row.user_key === myKey),
    }));

    const myIdx = myKey ? rows.findIndex((r) => r.user_key === myKey) : -1;
    const myRank = myIdx >= 0 ? myIdx + 1 : null;
    const myEntry = myIdx >= 0 ? entries[myIdx] : null;
    const nextTarget = myIdx > 0 ? entries[myIdx - 1] : null;

    return Response.json({
      configured: true,
      mode,
      entries,
      myRank,
      myEntry,
      nextTarget,
    });
  } catch (err) {
    return Response.json(
      {
        configured: true,
        mode: 'kids',
        entries: [],
        myRank: null,
        myEntry: null,
        nextTarget: null,
        error: err instanceof Error ? err.message : 'Failed to load leaderboard',
      },
      { status: 500 }
    );
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ ok: false, error: 'D1 not configured' }, { status: 503 });
  }

  const session = await getAuthenticatedSession(request, env);
  if (!session || !session.email) {
    return Response.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  }

  try {
    await ensurePlatformTables(env.DB);
    const body = (await request.json().catch(() => ({}))) as {
      mode?: string;
      highestLevel?: number;
      stars?: number;
      totalPoints?: number;
      levelsCompleted?: number;
      displayName?: string;
    };

    const userKey = session.email.trim().toLowerCase();
    const mode = normalizeMode(body.mode);
    const displayName = sanitizeDisplayName(body.displayName || session.name, session.email);
    const avatarUrl = (session.picture || '').slice(0, 300);
    const highestLevel = Math.max(1, Math.min(50, Math.floor(Number(body.highestLevel || 1))));
    const stars = Math.max(0, Math.min(100000, Math.floor(Number(body.stars || 0))));
    const totalPoints = Math.max(0, Math.min(1000000, Math.floor(Number(body.totalPoints || 0))));
    const levelsCompleted = Math.max(0, Math.min(50, Math.floor(Number(body.levelsCompleted ?? highestLevel - 1))));
    const now = new Date().toISOString();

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

    return Response.json({ ok: true, mode });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to sync leaderboard' },
      { status: 500 }
    );
  }
};
