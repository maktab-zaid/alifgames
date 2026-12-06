import { Env, getAuthenticatedSession } from '../../_lib/auth';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const oauthConfigured = Boolean(
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.SESSION_SECRET
  );
  const session = await getAuthenticatedSession(request, env);
  if (!session) {
    return Response.json({ authenticated: false, oauthConfigured, user: null });
  }
  return Response.json({
    authenticated: true,
    oauthConfigured,
    user: {
      email: session.email,
      name: session.name,
      picture: session.picture,
      role: session.role,
    },
  });
};
