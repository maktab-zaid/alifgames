import { Env } from '../../_lib/auth';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.SESSION_SECRET) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent(
        'Google OAuth is not configured on Cloudflare yet (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / SESSION_SECRET).'
      )}`,
      302
    );
  }

  const stateBytes = new Uint8Array(16);
  crypto.getRandomValues(stateBytes);
  const state = Array.from(stateBytes, (b) => b.toString(16).padStart(2, '0')).join('');

  const redirectUri = `${url.origin}/api/auth/google/callback`;
  const googleUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
  googleUrl.searchParams.set('redirect_uri', redirectUri);
  googleUrl.searchParams.set('response_type', 'code');
  googleUrl.searchParams.set('scope', 'openid email profile');
  googleUrl.searchParams.set('state', state);
  googleUrl.searchParams.set('prompt', 'select_account');

  const isHttps = url.protocol === 'https:';
  const headers = new Headers();
  headers.set('Location', googleUrl.toString());
  headers.set(
    'Set-Cookie',
    `qaidah_oauth_state=${state}; Path=/; Max-Age=600; HttpOnly; SameSite=Lax${
      isHttps ? '; Secure' : ''
    }`
  );
  return new Response(null, { status: 302, headers });
};
