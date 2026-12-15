import { LearningMode, QaidahLetter, UserProfile } from '../types/qaidah';
import { getActiveLearningMode } from './storageService';

export function getModeAudioKey(itemKey: string, mode: LearningMode = 'kids'): string {
  if (mode === 'standard') return `std__${itemKey}`;
  if (mode === 'advanced') return `adv__${itemKey}`;
  return itemKey;
}

export interface CloudAudioRecord {
  item_key: string;
  category: 'letter' | 'lesson' | 'word' | 'instruction' | 'question';
  level_number: number;
  arabic_text: string;
  title: string;
  r2_key: string;
  mime_type: string;
  file_ext: string;
  file_size: number;
  uploaded_by: string;
  updated_at: string;
}

const DB_NAME = 'qaidah_audio_assets_db';
const STORE_NAME = 'audio_files';

let cloudAudioCache: Record<string, CloudAudioRecord> = {};
let cloudConfigured = false;
let currentAudioElement: HTMLAudioElement | null = null;
let activePlaybackToken = 0;
const AUDIO_ALIAS_KEY = 'qq_audio_aliases_v1';
const CUSTOM_PAGE_AUDIO_KEY = 'qq_custom_page_audio_v1';

export type TargetAudioScreen =
  | 'welcome'
  | 'dashboard'
  | 'level01'
  | 'lesson'
  | 'game'
  | 'final_test'
  | 'certificate';

export interface CustomPageAudioRule {
  id: string;
  itemKey: string;
  title: string;
  spokenText: string;
  targetScreen: TargetAudioScreen;
}

export function getCustomPageAudioRules(): CustomPageAudioRule[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PAGE_AUDIO_KEY);
    return raw ? (JSON.parse(raw) as CustomPageAudioRule[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomPageAudioRules(rules: CustomPageAudioRule[]): CustomPageAudioRule[] {
  try {
    localStorage.setItem(CUSTOM_PAGE_AUDIO_KEY, JSON.stringify(rules));
  } catch {
    // ignore
  }
  return rules;
}

export function getAudioAliasMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(AUDIO_ALIAS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function setAudioAlias(itemKey: string, targetKey: string | null): Record<string, string> {
  const map = getAudioAliasMap();
  if (!targetKey) {
    delete map[itemKey];
  } else {
    map[itemKey] = targetKey;
  }
  try {
    localStorage.setItem(AUDIO_ALIAS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
  return map;
}

export function resolveAudioItemKey(itemKey: string): string {
  const map = getAudioAliasMap();
  return map[itemKey] || itemKey;
}

function openAudioDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'letterId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function fetchCloudAudioRegistry(): Promise<{
  configured: boolean;
  items: Record<string, CloudAudioRecord>;
}> {
  try {
    const res = await fetch(`/api/audio?_t=${Date.now()}`, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) {
      cloudConfigured = false;
      return { configured: false, items: cloudAudioCache };
    }
    const data = (await res.json()) as {
      configured?: boolean;
      items?: CloudAudioRecord[];
    };
    cloudConfigured = Boolean(data.configured);
    const map: Record<string, CloudAudioRecord> = {};
    for (const item of data.items || []) {
      map[item.item_key] = item;
    }
    cloudAudioCache = map;
    return { configured: cloudConfigured, items: map };
  } catch {
    cloudConfigured = false;
    return { configured: false, items: cloudAudioCache };
  }
}

export function isCloudStorageConfigured(): boolean {
  return cloudConfigured;
}

export function getCloudAudioRecord(itemKey: string): CloudAudioRecord | undefined {
  return cloudAudioCache[itemKey];
}

export async function uploadAudioToCloudOrLocal(
  requester: UserProfile | null,
  params: {
    itemKey: string;
    category: 'letter' | 'lesson' | 'word' | 'instruction' | 'question';
    levelNumber: number;
    arabicText: string;
    title: string;
    file: File;
  }
): Promise<{ ok: boolean; storage: 'r2' | 'local'; error?: string }> {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can upload audio.');
  }

  // Try Cloudflare Worker -> R2 + D1 API first
  try {
    const fd = new FormData();
    fd.append('file', params.file);
    fd.append('category', params.category);
    fd.append('level_number', String(params.levelNumber));
    fd.append('arabic_text', params.arabicText);
    fd.append('title', params.title);

    const res = await fetch(`/api/audio/${encodeURIComponent(params.itemKey)}`, {
      method: 'PUT',
      body: fd,
      credentials: 'include',
    });

    if (res.ok) {
      const data = (await res.json()) as { item?: CloudAudioRecord };
      if (data.item) {
        cloudAudioCache[params.itemKey] = data.item;
      }
      cloudConfigured = true;
      return { ok: true, storage: 'r2' };
    }

    if (res.status === 403 || res.status === 401) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, storage: 'r2', error: errBody.error || 'Admin authorization failed.' };
    }
  } catch {
    // Fallback below if running local Vite dev without Cloudflare Pages Functions
  }

  // Fallback to local IndexedDB when running offline / local dev without R2/D1
  await saveUploadedAudioBlob(requester, params.itemKey, params.file);
  return { ok: true, storage: 'local' };
}

export async function deleteAudioFromCloudOrLocal(
  requester: UserProfile | null,
  itemKey: string
): Promise<{ ok: boolean; error?: string }> {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can delete audio.');
  }

  try {
    const res = await fetch(`/api/audio/${encodeURIComponent(itemKey)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      delete cloudAudioCache[itemKey];
    } else if (res.status === 403 || res.status === 401) {
      return { ok: false, error: 'Admin authorization failed.' };
    }
  } catch {
    // ignore if offline
  }

  // Also clear local IndexedDB copy if present
  try {
    const db = await openAudioDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(itemKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
  return { ok: true };
}

export async function saveUploadedAudioBlob(
  requester: UserProfile | null,
  letterId: string,
  file: File
): Promise<void> {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can upload audio.');
  }
  const db = await openAudioDB();
  const buffer = await file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({
      letterId,
      fileName: file.name,
      mimeType: file.type || 'audio/mpeg',
      data: buffer,
      uploadedBy: requester.fullName,
      uploadedAt: new Date().toISOString(),
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getUploadedAudioUrl(letterId: string): Promise<string | null> {
  try {
    const db = await openAudioDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(letterId);
      req.onsuccess = () => {
        const record = req.result as { data: ArrayBuffer; mimeType: string } | undefined;
        if (!record) {
          resolve(null);
          return;
        }
        const blob = new Blob([record.data], { type: record.mimeType });
        resolve(URL.createObjectURL(blob));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function hasAudioForKey(itemKey: string): Promise<boolean> {
  if (cloudAudioCache[itemKey]) return true;
  const localUrl = await getUploadedAudioUrl(itemKey);
  return Boolean(localUrl);
}

export function stopActiveAudio(): void {
  activePlaybackToken += 1;
  if (currentAudioElement) {
    try {
      currentAudioElement.onended = null;
      currentAudioElement.onerror = null;
      currentAudioElement.pause();
      currentAudioElement.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudioElement = null;
  }
}

export function pauseActiveAudio(): void {
  if (currentAudioElement) {
    try {
      currentAudioElement.pause();
    } catch {
      // ignore
    }
  }
}

export function resumeActiveAudio(): void {
  if (currentAudioElement) {
    currentAudioElement.play().catch(() => {});
  }
}

/**
 * Plays Admin-recorded/uploaded audio from Cloudflare R2 (/api/audio/:key)
 * or local IndexedDB fallback. Never uses Browser TTS or AI TTS.
 */
export async function playRecordedAudioByKey(
  itemKey: string,
  options: { volume?: number; muted?: boolean; onEnded?: () => void } = {}
): Promise<{ played: boolean; reason?: 'muted' | 'not_uploaded' | 'error' | 'cancelled' }> {
  const { volume = 0.85, muted = false, onEnded } = options;
  if (muted || volume <= 0) {
    stopActiveAudio();
    return { played: false, reason: 'muted' };
  }

  stopActiveAudio();
  const myToken = activePlaybackToken;

  const baseResolvedKey = resolveAudioItemKey(itemKey);
  const modeKey = getModeAudioKey(baseResolvedKey, getActiveLearningMode());

  // 1. Check Cloudflare R2 / D1 registry for the active learning mode
  let sourceUrl: string | null = null;
  if (cloudAudioCache[modeKey]) {
    sourceUrl = `/api/audio/${encodeURIComponent(modeKey)}?v=${encodeURIComponent(
      cloudAudioCache[modeKey].updated_at
    )}`;
  } else {
    // 2. Check local IndexedDB fallback
    sourceUrl = await getUploadedAudioUrl(modeKey);
  }

  if (myToken !== activePlaybackToken) {
    return { played: false, reason: 'cancelled' };
  }

  if (!sourceUrl) {
    return { played: false, reason: 'not_uploaded' };
  }

  try {
    const audio = new Audio(sourceUrl);
    audio.volume = Math.max(0, Math.min(1, volume));
    if (onEnded) {
      audio.onended = () => {
        if (myToken === activePlaybackToken) {
          onEnded();
        }
      };
    }
    currentAudioElement = audio;
    await audio.play();
    if (myToken !== activePlaybackToken) {
      audio.onended = null;
      audio.pause();
      return { played: false, reason: 'cancelled' };
    }
    return { played: true };
  } catch {
    return { played: false, reason: 'error' };
  }
}

export function isOfficialAudioAvailable(letter: QaidahLetter): boolean {
  return Boolean(cloudAudioCache[letter.id]) || (letter.audioVerified && letter.audioStatus !== 'missing');
}

export async function playLetterAudio(
  letter: QaidahLetter,
  volume = 0.85
): Promise<{ played: boolean; reason?: 'muted' | 'not_uploaded' | 'error' | 'cancelled' }> {
  return playRecordedAudioByKey(letter.id, { volume, muted: false });
}
