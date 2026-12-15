import { Env, getAuthenticatedSession } from '../_lib/auth';
import { ensurePlatformTables } from '../_lib/db';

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

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let bin = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(bin);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function ensureBlobsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS audio_blobs (item_key TEXT PRIMARY KEY, audio_base64 TEXT NOT NULL, updated_at TEXT NOT NULL)'
    )
    .run();
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const itemKey = sanitizeKey(String(params.key || ''));
  if (!itemKey || !env.DB) {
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

  const headers = new Headers();
  headers.set('Content-Type', row.mime_type || 'audio/mpeg');
  headers.set('Cache-Control', 'public, max-age=60');
  headers.set('Accept-Ranges', 'bytes');

  // 1. Try R2 if bound and stored in R2
  if (env.AUDIO_BUCKET && !row.r2_key.startsWith('d1://')) {
    const obj = await env.AUDIO_BUCKET.get(row.r2_key);
    if (obj) {
      return new Response(obj.body, { status: 200, headers });
    }
  }

  // 2. Serve directly from Cloudflare D1 (Zero-Cost Mode)
  await ensureBlobsTable(env.DB);
  const blobRow = await env.DB.prepare(
    'SELECT audio_base64 FROM audio_blobs WHERE item_key = ?'
  )
    .bind(itemKey)
    .first<{ audio_base64: string }>();

  if (!blobRow?.audio_base64) {
    return new Response('Audio Not Uploaded Yet', { status: 404 });
  }

  const bytes = base64ToUint8Array(blobRow.audio_base64);
  return new Response(bytes, { status: 200, headers });
};

async function handleAdminUpload(
  request: Request,
  params: Record<string, string | string[]>,
  env: Env
) {
  const session = await getAuthenticatedSession(request, env);
  if (!session || session.role !== 'admin') {
    return Response.json(
      { error: 'Forbidden: Only verified Admin Google account can upload audio.' },
      { status: 403 }
    );
  }

  if (!env.DB) {
    return Response.json(
      { error: 'Cloudflare D1 (DB) binding is not configured.' },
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
  const buffer = await file.arrayBuffer();
  const now = new Date().toISOString();

  let r2Key = `d1://${category}/${itemKey}.${ext}`;

  if (env.AUDIO_BUCKET) {
    r2Key = `qaidah-audio/${category}/${itemKey}.${ext}`;
    const existing = await env.DB.prepare('SELECT r2_key FROM audio_assets WHERE item_key = ?')
      .bind(itemKey)
      .first<{ r2_key: string }>();

    await env.AUDIO_BUCKET.put(r2Key, buffer, {
      httpMetadata: { contentType: mime },
    });

    if (existing && existing.r2_key !== r2Key && !existing.r2_key.startsWith('d1://')) {
      await env.AUDIO_BUCKET.delete(existing.r2_key);
    }
  } else {
    // Zero-cost D1 storage mode (limit ~1.3MB per audio clip for D1 row limits)
    if (buffer.byteLength > 1_300_000) {
      return Response.json(
        { error: 'Audio file is too large for D1 Free Mode (max ~1.3 MB per clip).' },
        { status: 413 }
      );
    }
    await ensureBlobsTable(env.DB);
    const b64 = arrayBufferToBase64(buffer);
    await env.DB.prepare(
      `INSERT INTO audio_blobs (item_key, audio_base64, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(item_key) DO UPDATE SET
         audio_base64 = excluded.audio_base64,
         updated_at = excluded.updated_at`
    )
      .bind(itemKey, b64, now)
      .run();
  }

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
    .bind(
      itemKey,
      category,
      levelNumber,
      arabicText,
      title,
      r2Key,
      mime,
      ext,
      buffer.byteLength,
      session.email,
      now
    )
    .run();

  try {
    await ensurePlatformTables(env.DB);
    await env.DB.prepare(
      'INSERT INTO audit_logs (actor_email, action, details, created_at) VALUES (?, ?, ?, ?)'
    )
      .bind(session.email, 'audio_upload', `${itemKey} (${category}, L${levelNumber}, ${ext})`, now)
      .run();
  } catch {
    // non-blocking audit log
  }

  return Response.json({
    ok: true,
    storage: env.AUDIO_BUCKET ? 'r2' : 'd1',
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

  if (!env.DB) {
    return Response.json({ error: 'D1 binding missing.' }, { status: 503 });
  }

  const itemKey = sanitizeKey(String(params.key || ''));
  const existing = await env.DB.prepare('SELECT r2_key FROM audio_assets WHERE item_key = ?')
    .bind(itemKey)
    .first<{ r2_key: string }>();

  if (existing) {
    if (env.AUDIO_BUCKET && !existing.r2_key.startsWith('d1://')) {
      await env.AUDIO_BUCKET.delete(existing.r2_key);
    }
    await env.DB.prepare('DELETE FROM audio_assets WHERE item_key = ?').bind(itemKey).run();
    await ensureBlobsTable(env.DB);
    await env.DB.prepare('DELETE FROM audio_blobs WHERE item_key = ?').bind(itemKey).run();
    try {
      await ensurePlatformTables(env.DB);
      await env.DB.prepare(
        'INSERT INTO audit_logs (actor_email, action, details, created_at) VALUES (?, ?, ?, ?)'
      )
        .bind(session.email, 'audio_delete', itemKey, new Date().toISOString())
        .run();
    } catch {
      // non-blocking audit log
    }
  }

  return Response.json({ ok: true, deleted: itemKey });
};
