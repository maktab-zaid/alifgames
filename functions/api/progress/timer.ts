import { Env, getAuthenticatedSession } from '../_lib/auth';
import { ensurePlatformTables } from '../_lib/db';

const QUESTION_DURATION_SEC = 20;

function sanitizeGuestKey(raw: string): string | null {
  const trimmed = (raw || '').trim().toLowerCase();
  if (!/^[a-z0-9_-]{6,64}$/.test(trimmed)) return null;
  return trimmed.startsWith('guest_') ? trimmed : `guest_${trimmed}`;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ ok: false, configured: false }, { status: 503 });
  }

  try {
    await ensurePlatformTables(env.DB);
    const session = await getAuthenticatedSession(request, env);
    const body = (await request.json().catch(() => ({}))) as {
      sessionKey?: string;
      questionIndex?: number;
      guestId?: string;
      reset?: boolean;
    };

    const guestKey = sanitizeGuestKey(body.guestId || request.headers.get('x-guest-id') || '');
    const userKey = session?.email ? session.email.trim().toLowerCase() : guestKey;
    if (!userKey) {
      return Response.json({ ok: false, error: 'Identity required' }, { status: 401 });
    }

    const sessionKey = String(body.sessionKey || '').trim().slice(0, 120);
    if (!sessionKey) {
      return Response.json({ ok: false, error: 'sessionKey required' }, { status: 400 });
    }
    const questionIndex = Math.max(0, Math.min(500, Math.floor(Number(body.questionIndex || 0))));
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    if (body.reset) {
      await env.DB.prepare(
        `INSERT INTO question_sessions (user_key, session_key, question_index, started_at, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_key, session_key, question_index) DO UPDATE SET
           started_at = excluded.started_at,
           updated_at = excluded.updated_at`
      )
        .bind(userKey, sessionKey, questionIndex, nowMs, nowIso)
        .run();

      return Response.json({
        ok: true,
        startedAt: nowMs,
        durationSec: QUESTION_DURATION_SEC,
        remainingSec: QUESTION_DURATION_SEC,
      });
    }

    await env.DB.prepare(
      `INSERT OR IGNORE INTO question_sessions (user_key, session_key, question_index, started_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`
    )
      .bind(userKey, sessionKey, questionIndex, nowMs, nowIso)
      .run();

    const row = await env.DB.prepare(
      `SELECT started_at FROM question_sessions
       WHERE user_key = ? AND session_key = ? AND question_index = ?`
    )
      .bind(userKey, sessionKey, questionIndex)
      .first<{ started_at: number }>();

    const startedAt = Number(row?.started_at || nowMs);
    const elapsedSec = Math.floor((nowMs - startedAt) / 1000);
    const remainingSec = Math.max(0, QUESTION_DURATION_SEC - elapsedSec);

    return Response.json({
      ok: true,
      startedAt,
      durationSec: QUESTION_DURATION_SEC,
      remainingSec,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Timer sync failed' },
      { status: 500 }
    );
  }
};
