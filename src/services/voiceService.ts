import { QaidahLetter } from '../types/qaidah';
import { isOfficialAudioAvailable, playLetterAudio } from './audioService';

/**
 * Centralized Verified Arabic Letter-Name Pronunciation Dictionary (Arabic Script).
 * NEVER pass Roman Urdu transliterations (e.g., "Baa", "Taa") as spoken text for Arabic letters.
 */
export const ARABIC_LETTER_PRONUNCIATION: Record<string, string> = {
  l01_alif: 'أَلِفْ',
  l01_baa: 'بَاء',
  l01_taa: 'تَاء',
  l01_saa: 'ثَاء',
  l01_jeem: 'جِيم',
  l01_haa: 'حَاء',
  l01_khaa: 'خَاء',
  l01_daal: 'دَال',
  l01_zaal: 'ذَال',
  l01_raa: 'رَاء',
  l01_zaa: 'زَاي',
  l01_seen: 'سِين',
  l01_sheen: 'شِين',
  l01_saad: 'صَاد',
  l01_daad: 'ضَاد',
  l01_tua: 'طَاء',
  l01_zua: 'ظَاء',
  l01_ain: 'عَيْن',
  l01_ghain: 'غَيْن',
  l01_faa: 'فَاء',
  l01_qaaf: 'قَاف',
  l01_kaaf: 'كَاف',
  l01_laam: 'لَام',
  l01_meem: 'مِيم',
  l01_noon: 'نُون',
  l01_waaw: 'وَاو',
  l01_haa_end: 'هَاء',
  l01_yaa: 'يَاء',
};

let cachedArabicVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;
let speakTimer: number | null = null;
let speechUnlocked = false;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function findBestArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
    voices.find((v) => v.lang.toLowerCase() === 'ar-eg') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
    null
  );
}

function refreshArabicVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length > 0) {
    voicesLoaded = true;
    cachedArabicVoice = findBestArabicVoice(voices);
  }
  return cachedArabicVoice;
}

/**
 * Waits briefly for Android Chrome / desktop browsers to populate speechSynthesis.getVoices().
 */
export function ensureVoicesLoaded(timeoutMs = 700): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSupported()) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) {
    voicesLoaded = true;
    cachedArabicVoice = findBestArabicVoice(existing);
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    let resolved = false;
    const finish = () => {
      if (resolved) return;
      resolved = true;
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        voicesLoaded = true;
        cachedArabicVoice = findBestArabicVoice(list);
      }
      resolve(list);
    };

    const onVoicesChanged = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
        finish();
      }
    };

    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    window.setTimeout(() => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      finish();
    }, timeoutMs);
  });
}

if (isSpeechSupported()) {
  refreshArabicVoice();
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    refreshArabicVoice();
  });
  // Unlock speechSynthesis on first user tap for mobile browsers
  const unlock = () => {
    speechUnlocked = true;
    refreshArabicVoice();
    window.removeEventListener('pointerdown', unlock);
  };
  window.addEventListener('pointerdown', unlock, { once: true });
}

export function getArabicVoiceStatus(): {
  supported: boolean;
  voicesLoaded: boolean;
  hasArabicVoice: boolean;
  voiceName: string | null;
} {
  if (!isSpeechSupported()) {
    return { supported: false, voicesLoaded: true, hasArabicVoice: false, voiceName: null };
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    voicesLoaded = true;
    cachedArabicVoice = findBestArabicVoice(voices);
  }
  return {
    supported: true,
    voicesLoaded,
    hasArabicVoice: Boolean(cachedArabicVoice),
    voiceName: cachedArabicVoice ? `${cachedArabicVoice.name} (${cachedArabicVoice.lang})` : null,
  };
}

export function stopSpeech(): void {
  if (speakTimer !== null) {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }
  if (isSpeechSupported()) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }
}

export function pauseSpeech(): void {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.pause();
    } catch {
      // ignore
    }
  }
}

export function resumeSpeech(): void {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.resume();
    } catch {
      // ignore
    }
  }
}

export interface ArabicSpeechResult {
  spoken: boolean;
  hasArabicVoice: boolean;
  voiceName?: string;
  reason?: 'muted' | 'unsupported' | 'no_arabic_voice' | 'autoplay_blocked' | 'playback_error';
}

/**
 * Speaks Arabic script using ar-SA / available Arabic voice.
 * - Uses safe 60ms delay after cancel() so Android Chrome never drops the new utterance.
 * - Never falls back to English spelling of Roman Urdu names.
 * - Detects autoplay blocks or missing Arabic voices cleanly (no silent failure).
 */
export async function speakArabicScript(
  arabicText: string,
  options: { volume?: number; muted?: boolean; rate?: number; userInitiated?: boolean } = {}
): Promise<ArabicSpeechResult> {
  const { volume = 0.85, muted = false, rate = 0.82, userInitiated = false } = options;
  if (muted || volume <= 0) {
    stopSpeech();
    return { spoken: false, hasArabicVoice: Boolean(cachedArabicVoice), reason: 'muted' };
  }
  if (!isSpeechSupported() || !arabicText.trim()) {
    return { spoken: false, hasArabicVoice: false, reason: 'unsupported' };
  }

  const voices = await ensureVoicesLoaded(700);
  const arVoice = findBestArabicVoice(voices);

  // If voices list loaded and NO Arabic voice exists, do NOT fall back to English voice
  if (voices.length > 0 && !arVoice) {
    return { spoken: false, hasArabicVoice: false, reason: 'no_arabic_voice' };
  }

  if (userInitiated) {
    speechUnlocked = true;
  }

  return new Promise((resolve) => {
    const needsCancel = window.speechSynthesis.speaking || window.speechSynthesis.pending;
    if (speakTimer !== null) {
      window.clearTimeout(speakTimer);
      speakTimer = null;
    }
    if (needsCancel) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    const startDelay = needsCancel ? 60 : 0;
    speakTimer = window.setTimeout(() => {
      speakTimer = null;
      try {
        const utterance = new SpeechSynthesisUtterance(arabicText);
        if (arVoice) {
          utterance.voice = arVoice;
          utterance.lang = arVoice.lang || 'ar-SA';
        } else {
          // On some Android devices getVoices() stays empty even though system TTS handles ar-SA
          utterance.lang = 'ar-SA';
        }
        utterance.volume = Math.max(0, Math.min(1, volume));
        utterance.rate = rate;
        utterance.pitch = 1;

        let settled = false;
        const safetyTimer = window.setTimeout(() => {
          if (settled) return;
          settled = true;
          if (!speechUnlocked && !userInitiated) {
            resolve({ spoken: false, hasArabicVoice: Boolean(arVoice), reason: 'autoplay_blocked' });
          } else if (!arVoice) {
            resolve({ spoken: false, hasArabicVoice: false, reason: 'no_arabic_voice' });
          } else {
            // Utterance queued on system TTS
            resolve({
              spoken: true,
              hasArabicVoice: true,
              voiceName: `${arVoice.name} (${arVoice.lang})`,
            });
          }
        }, 450);

        utterance.onstart = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(safetyTimer);
          resolve({
            spoken: true,
            hasArabicVoice: true,
            voiceName: arVoice ? `${arVoice.name} (${arVoice.lang})` : 'System Arabic (ar-SA)',
          });
        };

        utterance.onerror = (ev) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(safetyTimer);
          const errCode = (ev as SpeechSynthesisErrorEvent).error;
          if (errCode === 'not-allowed') {
            resolve({ spoken: false, hasArabicVoice: Boolean(arVoice), reason: 'autoplay_blocked' });
          } else if (!arVoice) {
            resolve({ spoken: false, hasArabicVoice: false, reason: 'no_arabic_voice' });
          } else {
            resolve({ spoken: false, hasArabicVoice: Boolean(arVoice), reason: 'playback_error' });
          }
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        resolve({ spoken: false, hasArabicVoice: Boolean(arVoice), reason: 'playback_error' });
      }
    }, startDelay);
  });
}

/**
 * Speaks Roman Urdu / Urdu explanatory lesson text (Stage 1 intro, rules)
 * using available Urdu/English-IN voice (never used for Arabic letter names).
 */
export async function speakLessonExplanation(
  text: string,
  options: { volume?: number; muted?: boolean; rate?: number } = {}
): Promise<boolean> {
  const { volume = 0.85, muted = false, rate = 0.92 } = options;
  if (muted || volume <= 0 || !isSpeechSupported() || !text.trim()) return false;
  try {
    const voices = await ensureVoicesLoaded(500);
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      voices[0];

    const needsCancel = window.speechSynthesis.speaking || window.speechSynthesis.pending;
    if (needsCancel) window.speechSynthesis.cancel();

    window.setTimeout(() => {
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        if (preferred) {
          utterance.voice = preferred;
          utterance.lang = preferred.lang;
        }
        utterance.volume = Math.max(0, Math.min(1, volume));
        utterance.rate = rate;
        window.speechSynthesis.speak(utterance);
      } catch {
        // ignore
      }
    }, needsCancel ? 60 : 0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Reusable ArabicPronunciationService for Level 01–20:
 * 1. Plays verified human recording if uploaded & published.
 * 2. Otherwise pronounces the Arabic letter name from ARABIC_LETTER_PRONUNCIATION using an Arabic voice.
 */
export async function speakLetterTeachingAudio(
  letter: QaidahLetter,
  options: { volume?: number; muted?: boolean; userInitiated?: boolean } = {}
): Promise<{
  source:
    | 'human_verified'
    | 'computer_generated_arabic'
    | 'arabic_voice_unavailable'
    | 'autoplay_blocked'
    | 'muted'
    | 'unsupported';
  voiceName?: string;
}> {
  const { volume = 0.85, muted = false, userInitiated = false } = options;
  if (muted || volume <= 0) {
    stopSpeech();
    return { source: 'muted' };
  }

  if (isOfficialAudioAvailable(letter)) {
    const res = await playLetterAudio(letter, volume, false);
    if (res.played) return { source: 'human_verified' };
  }

  const arabicScriptName = ARABIC_LETTER_PRONUNCIATION[letter.id] || letter.arabicCharacter;
  const result = await speakArabicScript(arabicScriptName, {
    volume,
    muted,
    rate: 0.78,
    userInitiated,
  });

  if (result.spoken) {
    return { source: 'computer_generated_arabic', voiceName: result.voiceName };
  }
  if (result.reason === 'autoplay_blocked') return { source: 'autoplay_blocked' };
  if (result.reason === 'no_arabic_voice') return { source: 'arabic_voice_unavailable' };
  return { source: 'unsupported' };
}

export function playCelebrationChime(volume = 0.7, muted = false): void {
  if (muted || volume <= 0) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = ctx.currentTime + idx * 0.07;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume * 0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // ignore
  }
}

export function playGentleHintTone(volume = 0.5, muted = false): void {
  if (muted || volume <= 0) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, ctx.currentTime);
    gain.gain.setValueAtTime(volume * 0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch {
    // ignore
  }
}
