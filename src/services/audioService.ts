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
let currentBufferSource: AudioBufferSourceNode | null = null;
let activePlaybackToken = 0;
let sharedAudioCtx: AudioContext | null = null;
let audioUnlocked = false;
let unlockListenersAttached = false;

interface DecodedAudioEntry {
  buffer: AudioBuffer;
  startOffset: number;
}

const decodedBufferCache = new Map<string, DecodedAudioEntry>();
const preloadInFlight = new Map<string, Promise<void>>();

const AUDIO_ALIAS_KEY = 'qq_audio_aliases_v1';
const CUSTOM_PAGE_AUDIO_KEY = 'qq_custom_page_audio_v1';

function getSharedAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Unlocks Web Audio API on first user gesture (required for iOS Safari & strict Android Chrome).
 */
export function unlockMobileAudio(): void {
  const ctx = getSharedAudioContext();
  if (ctx) {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (!audioUnlocked) {
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
        audioUnlocked = true;
      } catch {
        // ignore
      }
    }
  }
}

function attachGlobalAudioUnlock(): void {
  if (unlockListenersAttached || typeof window === 'undefined') return;
  unlockListenersAttached = true;
  const handler = () => unlockMobileAudio();
  window.addEventListener('pointerdown', handler, { passive: true });
  window.addEventListener('touchstart', handler, { passive: true });
  window.addEventListener('keydown', handler, { passive: true });
}
attachGlobalAudioUnlock();

/**
 * Scans PCM samples to trim dead silence at the start of recorded audio files.
 * Keeps a 12ms natural attack margin so consonants are never clipped.
 */
function detectLeadingSilenceOffset(buffer: AudioBuffer): number {
  const threshold = 0.015; // ~ -36 dB
  const channels = buffer.numberOfChannels;
  const length = buffer.length;
  let firstActiveSample = length;

  for (let ch = 0; ch < channels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < Math.min(length, firstActiveSample); i++) {
      if (Math.abs(data[i]) > threshold) {
        firstActiveSample = i;
        break;
      }
    }
  }

  if (firstActiveSample >= length) return 0;
  const rawOffset = firstActiveSample / buffer.sampleRate;
  const margin = 0.012;
  const maxSafeOffset = Math.max(0, buffer.duration - 0.05);
  return Math.min(maxSafeOffset, Math.max(0, rawOffset - margin));
}

async function fetchAndDecodeKey(modeKey: string): Promise<DecodedAudioEntry | null> {
  if (decodedBufferCache.has(modeKey)) {
    return decodedBufferCache.get(modeKey)!;
  }

  const ctx = getSharedAudioContext();
  if (!ctx) return null;

  let arrayBuf: ArrayBuffer | null = null;
  if (cloudAudioCache[modeKey]) {
    const url = `/api/audio/${encodeURIComponent(modeKey)}?v=${encodeURIComponent(
      cloudAudioCache[modeKey].updated_at
    )}`;
    const res = await fetch(url, { credentials: 'include' });
    if (res.ok) {
      arrayBuf = await res.arrayBuffer();
    }
  } else {
    const localUrl = await getUploadedAudioUrl(modeKey);
    if (localUrl) {
      const res = await fetch(localUrl);
      if (res.ok) {
        arrayBuf = await res.arrayBuffer();
      }
      URL.revokeObjectURL(localUrl);
    }
  }

  if (!arrayBuf) return null;

  try {
    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    const entry: DecodedAudioEntry = {
      buffer: decoded,
      startOffset: detectLeadingSilenceOffset(decoded),
    };
    decodedBufferCache.set(modeKey, entry);
    return entry;
  } catch {
    return null;
  }
}

/**
 * Preloads and decodes audio files into memory before gameplay starts
 * so playback triggers at 0ms latency with leading silence trimmed.
 */
export async function preloadAudioKeys(itemKeys: string[]): Promise<void> {
  const uniqueKeys = Array.from(new Set(itemKeys.filter(Boolean)));
  if (uniqueKeys.length === 0) return;

  if (Object.keys(cloudAudioCache).length === 0) {
    await fetchCloudAudioRegistry().catch(() => {});
  }

  const mode = getActiveLearningMode();
  await Promise.allSettled(
    uniqueKeys.map((itemKey) => {
      const baseResolvedKey = resolveAudioItemKey(itemKey);
      const modeKey = getModeAudioKey(baseResolvedKey, mode);
      if (decodedBufferCache.has(modeKey)) return Promise.resolve();
      const existing = preloadInFlight.get(modeKey);
      if (existing) return existing;

      const p = fetchAndDecodeKey(modeKey)
        .then(() => undefined)
        .catch(() => undefined)
        .finally(() => {
          preloadInFlight.delete(modeKey);
        });
      preloadInFlight.set(modeKey, p);
      return p;
    })
  );
}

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
  if (currentBufferSource) {
    try {
      currentBufferSource.onended = null;
      currentBufferSource.stop();
      currentBufferSource.disconnect();
    } catch {
      // ignore
    }
    currentBufferSource = null;
  }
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

  // 1. Instant Web Audio API playback from preloaded, silence-trimmed AudioBuffer
  const ctx = getSharedAudioContext();
  if (ctx) {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const cached = decodedBufferCache.get(modeKey) || (await fetchAndDecodeKey(modeKey));
    if (myToken !== activePlaybackToken) {
      return { played: false, reason: 'cancelled' };
    }
    if (cached) {
      try {
        const src = ctx.createBufferSource();
        src.buffer = cached.buffer;
        const gain = ctx.createGain();
        gain.gain.value = Math.max(0, Math.min(1, volume));
        src.connect(gain);
        gain.connect(ctx.destination);
        if (onEnded) {
          src.onended = () => {
            if (myToken === activePlaybackToken) {
              onEnded();
            }
          };
        }
        currentBufferSource = src;
        src.start(0, cached.startOffset);
        return { played: true };
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }
  }

  // 2. HTMLAudioElement fallback (if Web Audio decode is unavailable for this device/codec)
  let sourceUrl: string | null = null;
  if (cloudAudioCache[modeKey]) {
    sourceUrl = `/api/audio/${encodeURIComponent(modeKey)}?v=${encodeURIComponent(
      cloudAudioCache[modeKey].updated_at
    )}`;
  } else {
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
