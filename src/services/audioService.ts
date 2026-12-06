import { AudioStatus, QaidahLetter, UserProfile } from '../types/qaidah';

/**
 * IndexedDB-backed Audio Upload & Verification Service.
 * Strictly enforces:
 *  - No browser speechSynthesis faking Quranic pronunciation.
 *  - Only 'verified' or 'published' audio assets are treated as official teaching audio.
 *  - Audio mapping uses stable letter IDs (e.g., l01_alif), never display positions.
 */

const DB_NAME = 'qaidah_audio_assets_db';
const STORE_NAME = 'audio_files';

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

export function isOfficialAudioAvailable(letter: QaidahLetter): boolean {
  return (
    letter.audioVerified &&
    (letter.audioStatus === 'verified' || letter.audioStatus === 'published')
  );
}

export async function playLetterAudio(
  letter: QaidahLetter,
  volume = 0.85,
  allowUnverifiedPreview = false
): Promise<{ played: boolean; reason?: 'missing' | 'unverified' | 'error' }> {
  if (!allowUnverifiedPreview && !isOfficialAudioAvailable(letter)) {
    return {
      played: false,
      reason: letter.audioStatus === 'missing' ? 'missing' : 'unverified',
    };
  }

  // 1. Check IndexedDB uploaded recording first
  const localUrl = await getUploadedAudioUrl(letter.id);
  const sourceUrl = localUrl || (isOfficialAudioAvailable(letter) ? letter.audioPath : null);

  if (!sourceUrl) {
    return { played: false, reason: 'missing' };
  }

  try {
    const audio = new Audio(sourceUrl);
    audio.volume = Math.max(0, Math.min(1, volume));
    await audio.play();
    return { played: true };
  } catch {
    return { played: false, reason: 'missing' };
  }
}

/**
 * Clearly labelled Test Fixture Tone (NOT Quranic pronunciation).
 * Used only when Admin/Tester enables Test Mode in Audio Pehchano before real MP3s are uploaded.
 */
export function playTestFixtureTone(displayOrder: number, volume = 0.6): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    // Distinct pitch per letter ID for testing Audio Pehchano flow
    const freq = 260 + ((displayOrder * 23) % 440);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // ignore
  }
}

export const AUDIO_STATUS_LABELS: Record<AudioStatus, { label: string; badgeClass: string }> = {
  missing: { label: 'Missing (Audio Coming Soon)', badgeClass: 'bg-amber-100 text-amber-800 border-amber-300' },
  uploaded: { label: 'Uploaded (Needs Review)', badgeClass: 'bg-blue-100 text-blue-800 border-blue-300' },
  under_review: { label: 'Under Review', badgeClass: 'bg-purple-100 text-purple-800 border-purple-300' },
  verified: { label: 'Verified Official Audio', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  published: { label: 'Published Official Audio', badgeClass: 'bg-green-100 text-green-900 border-green-400' },
};
