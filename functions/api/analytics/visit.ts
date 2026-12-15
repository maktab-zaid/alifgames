import { Env, getAuthenticatedSession } from '../_lib/auth';
import { ensurePlatformTables } from '../_lib/db';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ ok: false });
  }

  try {
    await ensurePlatformTables(env.DB);
    const session = await getAuthenticatedSession(request, env);
    const body = (await request.json().catch(() => ({}))) as {
      visitorId?: string;
      path?: string;
    };
    const visitorId = (body.visitorId || 'anon').slice(0, 64);
    const path = (body.path || '/').slice(0, 120);
    const isAuth = session?.email ? 1 : 0;

    await env.DB.prepare(
      'INSERT INTO visitor_events (visitor_id, is_authenticated, path, created_at) VALUES (?, ?, ?, ?)'
    )
      .bind(visitorId, isAuth, path, new Date().toISOString())
      .run();

    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false });
  }
};
