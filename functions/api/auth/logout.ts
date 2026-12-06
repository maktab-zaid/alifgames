import { clearSessionCookie, Env } from '../../_lib/auth';

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  const url = new URL(request.url);
  const headers = new Headers();
  headers.set('Content-Type', 'application/json');
  headers.set('Set-Cookie', clearSessionCookie(url.protocol === 'https:'));
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
};
