import {
  buildSessionCookie,
  Env,
  parseCookies,
  signSessionToken,
} from '../../_lib/auth';
import { ensurePlatformTables } from '../../_lib/db';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const errParam = url.searchParams.get('error');

  if (errParam) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent(`Google Login cancelled: ${errParam}`)}`,
      302
    );
  }

  const cookies = parseCookies(request.headers.get('Cookie'));
  if (!code || !state || cookies['qaidah_oauth_state'] !== state) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent('Invalid OAuth state. Please try again.')}`,
      302
    );
  }

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.SESSION_SECRET) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent('Server OAuth configuration missing.')}`,
      302
    );
  }

  const redirectUri = `${url.origin}/api/auth/google/callback`;
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent('Failed to exchange Google OAuth code.')}`,
      302
    );
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent('Missing Google access token.')}`,
      302
    );
  }

  const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userRes.ok) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent('Failed to fetch Google user profile.')}`,
      302
    );
  }

  const profile = (await userRes.json()) as {
    email?: string;
    verified_email?: boolean;
    name?: string;
    picture?: string;
  };

  if (!profile.email || !profile.verified_email) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent('Verified Google email is required.')}`,
      302
    );
  }

  // Server-side Admin Email verification (never hardcoded in frontend JS)
  const isAdmin =
    Boolean(env.ADMIN_EMAIL) &&
    profile.email.toLowerCase() === env.ADMIN_EMAIL!.trim().toLowerCase();

  const role = isAdmin ? 'admin' : 'student';

  if (env.DB) {
    try {
      await ensurePlatformTables(env.DB);
      await env.DB.prepare(
        'INSERT INTO student_login_logs (user_key, display_name, role, logged_in_at) VALUES (?, ?, ?, ?)'
      )
        .bind(profile.email.toLowerCase(), profile.name || 'Student', role, new Date().toISOString())
        .run();
    } catch {
      // non-blocking login log
    }
  }

  const sessionToken = await signSessionToken(
    {
      email: profile.email,
      name: profile.name || 'Student',
      picture: profile.picture,
      role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    },
    env.SESSION_SECRET
  );

  const isHttps = url.protocol === 'https:';
  const headers = new Headers();
  headers.set('Location', `${url.origin}/`);
  headers.append('Set-Cookie', buildSessionCookie(sessionToken, isHttps));
  headers.append(
    'Set-Cookie',
    `qaidah_oauth_state=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${isHttps ? '; Secure' : ''}`
  );
  return new Response(null, { status: 302, headers });
};
