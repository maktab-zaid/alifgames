import { Env, getAuthenticatedSession } from '../_lib/auth';
import { ensurePlatformTables } from '../_lib/db';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const session = await getAuthenticatedSession(request, env);
  if (!session || session.role !== 'admin') {
    return Response.json({ ok: false, error: 'Admin authorization required' }, { status: 403 });
  }
  if (!env.DB) {
    return Response.json({ ok: false, configured: false });
  }

  try {
    await ensurePlatformTables(env.DB);

    const now = new Date();
    const todayPrefix = now.toISOString().slice(0, 10);
    const monthPrefix = now.toISOString().slice(0, 7);

    // 1. Visitor Analytics (real collected events only)
    const totalVisitsRow = await env.DB.prepare('SELECT COUNT(*) as cnt, COUNT(DISTINCT visitor_id) as uniq FROM visitor_events').first<{ cnt: number; uniq: number }>();
    const todayVisitsRow = await env.DB.prepare('SELECT COUNT(*) as cnt FROM visitor_events WHERE created_at LIKE ?').bind(`${todayPrefix}%`).first<{ cnt: number }>();
    const monthVisitsRow = await env.DB.prepare('SELECT COUNT(*) as cnt FROM visitor_events WHERE created_at LIKE ?').bind(`${monthPrefix}%`).first<{ cnt: number }>();
    const returningRow = await env.DB.prepare(
      'SELECT COUNT(*) as cnt FROM (SELECT visitor_id FROM visitor_events GROUP BY visitor_id HAVING COUNT(*) > 1)'
    ).first<{ cnt: number }>();

    // 2. Student Analytics (from student_mode_leaderboard & game_attempts)
    const studentsCountRow = await env.DB.prepare(
      'SELECT COUNT(DISTINCT user_key) as cnt FROM student_mode_leaderboard'
    ).first<{ cnt: number }>();

    const modeCountsRes = await env.DB.prepare(
      'SELECT mode, COUNT(*) as students, COALESCE(SUM(stars), 0) as total_stars, COALESCE(AVG(highest_level), 1) as avg_level FROM student_mode_leaderboard GROUP BY mode'
    ).all<{ mode: string; students: number; total_stars: number; avg_level: number }>();

    const recentStudentsRes = await env.DB.prepare(
      'SELECT user_key, display_name, mode, highest_level, stars, total_points, levels_completed, updated_at FROM student_mode_leaderboard ORDER BY updated_at DESC LIMIT 25'
    ).all<{
      user_key: string;
      display_name: string;
      mode: string;
      highest_level: number;
      stars: number;
      total_points: number;
      levels_completed: number;
      updated_at: string;
    }>();

    const loginLogsRes = await env.DB.prepare(
      'SELECT user_key, display_name, role, logged_in_at FROM student_login_logs ORDER BY logged_in_at DESC LIMIT 25'
    ).all<{ user_key: string; display_name: string; role: string; logged_in_at: string }>();

    const auditLogsRes = await env.DB.prepare(
      'SELECT actor_email, action, details, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 25'
    ).all<{ actor_email: string; action: string; details: string; created_at: string }>();

    const achHistoryRes = await env.DB.prepare(
      'SELECT user_key, mode, achievement_id, progress_pct, earned_at, teacher_verified, updated_at FROM student_achievements WHERE earned_at IS NOT NULL OR teacher_verified = 1 ORDER BY updated_at DESC LIMIT 25'
    ).all<{
      user_key: string;
      mode: string;
      achievement_id: string;
      progress_pct: number;
      earned_at: string | null;
      teacher_verified: number;
      updated_at: string;
    }>();

    // 3. Curriculum & Difficult Questions Analytics
    const hardActivitiesRes = await env.DB.prepare(
      `SELECT mode, level_number, activity_id, COUNT(*) as attempts, ROUND(AVG(score_pct), 1) as avg_score
       FROM game_attempts
       GROUP BY mode, level_number, activity_id
       ORDER BY avg_score ASC, attempts DESC
       LIMIT 15`
    ).all<{ mode: string; level_number: number; activity_id: string; attempts: number; avg_score: number }>();

    const audioCountRow = await env.DB.prepare('SELECT COUNT(*) as cnt FROM audio_assets').first<{ cnt: number }>();

    return Response.json({
      ok: true,
      configured: true,
      visitors: {
        totalVisits: Number(totalVisitsRow?.cnt || 0),
        uniqueVisitors: Number(totalVisitsRow?.uniq || 0),
        todayVisits: Number(todayVisitsRow?.cnt || 0),
        monthVisits: Number(monthVisitsRow?.cnt || 0),
        returningVisitors: Number(returningRow?.cnt || 0),
      },
      students: {
        totalRegistered: Number(studentsCountRow?.cnt || 0),
        byMode: modeCountsRes.results || [],
        recentActivity: recentStudentsRes.results || [],
      },
      curriculum: {
        difficultActivities: hardActivitiesRes.results || [],
        uploadedAudioAssets: Number(audioCountRow?.cnt || 0),
      },
      loginLogs: loginLogsRes.results || [],
      auditLogs: auditLogsRes.results || [],
      achievementHistory: achHistoryRes.results || [],
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Analytics query failed' },
      { status: 500 }
    );
  }
};
