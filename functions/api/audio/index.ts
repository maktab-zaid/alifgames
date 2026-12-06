import { Env } from '../_lib/auth';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) {
    return Response.json({
      configured: false,
      items: [],
      message: 'Cloudflare D1 binding (DB) is not configured yet.',
    });
  }

  try {
    const { results } = await env.DB.prepare(
      'SELECT item_key, category, level_number, arabic_text, title, r2_key, mime_type, file_ext, file_size, uploaded_by, updated_at FROM audio_assets ORDER BY level_number ASC, item_key ASC'
    ).all();

    return Response.json({
      configured: true,
      items: results || [],
    });
  } catch (err) {
    return Response.json(
      {
        configured: true,
        items: [],
        error: err instanceof Error ? err.message : 'Failed to query D1',
      },
      { status: 500 }
    );
  }
};
