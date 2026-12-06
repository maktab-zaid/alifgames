import { Env, getAuthenticatedSession } from '../_lib/auth';

function inferExtension(fileName: string, mimeType: string): { ext: string; mime: string } {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.mp3') || mimeType === 'audio/mpeg' || mimeType === 'audio/mp3') {
    return { ext: 'mp3', mime: 'audio/mpeg' };
  }
  if (lower.endsWith('.wav') || mimeType === 'audio/wav' || mimeType === 'audio/x-wav') {
    return { ext: 'wav', mime: 'audio/wav' };
  }
  if (lower.endsWith('.m4a') || mimeType === 'audio/mp4' || mimeType === 'audio/x-m4a') {
    return { ext: 'm4a', mime: 'audio/mp4' };
  }
  if (lower.endsWith('.ogg') || mimeType.includes('ogg')) {
    return { ext: 'ogg', mime: 'audio/ogg' };
  }
  if (lower.endsWith('.webm') || mimeType.includes('webm')) {
    return { ext: 'webm', mime: 'audio/webm' };
  }
  return { ext: 'mp3', mime: mimeType || 'audio/mpeg' };
}

function sanitizeKey(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const itemKey = sanitizeKey(String(params.key || ''));
  if (!itemKey || !env.DB || !env.AUDIO_BUCKET) {
    return new Response('Audio Not Uploaded Yet', { status: 404 });
  }

  const row = await env.DB.prepare(
    'SELECT r2_key, mime_type FROM audio_assets WHERE item_key = ?'
  )
    .bind(itemKey)
    .first<{ r2_key: string; mime_type: string }>();

  if (!row) {
    return new Response('Audio Not Uploaded Yet', { status: 404 });
  }

  const obj = await env.AUDIO_BUCKET.get(row.r2_key);
  if (!obj) {
    return new Response('Audio Not Uploaded Yet', { status: 404 });
  }

  const headers = new Headers();
  headers.set('Content-Type', row.mime_type || 'audio/mpeg');
  headers.set('Cache-Control', 'public, max-age=60');
  headers.set('Accept-Ranges', 'bytes');
  return new Response(obj.body, { status: 200, headers });
};

async function handleAdminUpload(request: Request, params: Record<string, string | string[]>, env: Env) {
  const session = await getAuthenticatedSession(request, env);
  if (!session || session.role !== 'admin') {
    return Response.json(
      { error: 'Forbidden: Only verified Admin Google account can upload audio.' },
      { status: 403 }
    );
  }

  if (!env.DB || !env.AUDIO_BUCKET) {
    return Response.json(
      { error: 'Cloudflare D1 (DB) or R2 (AUDIO_BUCKET) binding is not configured.' },
      { status: 503 }
    );
  }

  const itemKey = sanitizeKey(String(params.key || ''));
  if (!itemKey) {
    return Response.json({ error: 'Invalid audio item key.' }, { status: 400 });
  }

  const formData = await request.formData();
  const file = formData.get('file');
  if (!(file instanceof File)) {
    return Response.json({ error: 'Audio file is required.' }, { status: 400 });
  }

  const category = String(formData.get('category') || 'letter');
  const levelNumber = parseInt(String(formData.get('level_number') || '1'), 10) || 1;
  const arabicText = String(formData.get('arabic_text') || '');
  const title = String(formData.get('title') || itemKey);

  const { ext, mime } = inferExtension(file.name, file.type);
  const r2Key = `qaidah-audio/${category}/${itemKey}.${ext}`;

  // Check if replacing an older key with a different extension
  const existing = await env.DB.prepare('SELECT r2_key FROM audio_assets WHERE item_key = ?')
    .bind(itemKey)
    .first<{ r2_key: string }>();

  const buffer = await file.arrayBuffer();
  await env.AUDIO_BUCKET.put(r2Key, buffer, {
    httpMetadata: { contentType: mime },
  });

  if (existing && existing.r2_key !== r2Key) {
    await env.AUDIO_BUCKET.delete(existing.r2_key);
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO audio_assets (item_key, category, level_number, arabic_text, title, r2_key, mime_type, file_ext, file_size, uploaded_by, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(item_key) DO UPDATE SET
       category = excluded.category,
       level_number = excluded.level_number,
       arabic_text = excluded.arabic_text,
       title = excluded.title,
       r2_key = excluded.r2_key,
       mime_type = excluded.mime_type,
       file_ext = excluded.file_ext,
       file_size = excluded.file_size,
       uploaded_by = excluded.uploaded_by,
       updated_at = excluded.updated_at`
  )
    .bind(itemKey, category, levelNumber, arabicText, title, r2Key, mime, ext, buffer.byteLength, session.email, now)
    .run();

  return Response.json({
    ok: true,
    item: {
      item_key: itemKey,
      category,
      level_number: levelNumber,
      arabic_text: arabicText,
      title,
      r2_key: r2Key,
      mime_type: mime,
      file_ext: ext,
      file_size: buffer.byteLength,
      uploaded_by: session.email,
      updated_at: now,
    },
  });
}

export const onRequestPost: PagesFunction<Env> = async ({ request, params, env }) => {
  return handleAdminUpload(request, params, env);
};

export const onRequestPut: PagesFunction<Env> = async ({ request, params, env }) => {
  return handleAdminUpload(request, params, env);
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, params, env }) => {
  const session = await getAuthenticatedSession(request, env);
  if (!session || session.role !== 'admin') {
    return Response.json(
      { error: 'Forbidden: Only verified Admin Google account can delete audio.' },
      { status: 403 }
    );
  }

  if (!env.DB || !env.AUDIO_BUCKET) {
    return Response.json({ error: 'D1 or R2 binding missing.' }, { status: 503 });
  }

  const itemKey = sanitizeKey(String(params.key || ''));
  const existing = await env.DB.prepare('SELECT r2_key FROM audio_assets WHERE item_key = ?')
    .bind(itemKey)
    .first<{ r2_key: string }>();

  if (existing) {
    await env.AUDIO_BUCKET.delete(existing.r2_key);
    await env.DB.prepare('DELETE FROM audio_assets WHERE item_key = ?').bind(itemKey).run();
  }

  return Response.json({ ok: true, deleted: itemKey });
};
