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
let voicesChecked = false;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function refreshArabicVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  voicesChecked = true;
  if (!voices || voices.length === 0) {
    cachedArabicVoice = null;
    return null;
  }
  // Prefer ar-SA, then any ar-* locale
  const arSA = voices.find((v) => v.lang.toLowerCase() === 'ar-sa');
  const anyAr = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
  cachedArabicVoice = arSA || anyAr || null;
  return cachedArabicVoice;
}

if (isSpeechSupported()) {
  refreshArabicVoice();
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    refreshArabicVoice();
  });
}

export function getArabicVoiceStatus(): {
  supported: boolean;
  hasArabicVoice: boolean;
  voiceName: string | null;
} {
  if (!isSpeechSupported()) {
    return { supported: false, hasArabicVoice: false, voiceName: null };
  }
  const voice = voicesChecked ? cachedArabicVoice : refreshArabicVoice();
  return {
    supported: true,
    hasArabicVoice: Boolean(voice),
    voiceName: voice ? `${voice.name} (${voice.lang})` : null,
  };
}

export function stopSpeech(): void {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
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

/**
 * Speaks Arabic script using ar-SA / available Arabic voice.
 * Does NOT silently fall back to English spelling of Roman Urdu names.
 */
export function speakArabicScript(
  arabicText: string,
  options: { volume?: number; muted?: boolean; rate?: number } = {}
): { spoken: boolean; hasArabicVoice: boolean; reason?: 'muted' | 'unsupported' | 'no_arabic_voice' } {
  const { volume = 0.85, muted = false, rate = 0.82 } = options;
  if (muted || volume <= 0) {
    stopSpeech();
    return { spoken: false, hasArabicVoice: Boolean(cachedArabicVoice), reason: 'muted' };
  }
  if (!isSpeechSupported() || !arabicText.trim()) {
    return { spoken: false, hasArabicVoice: false, reason: 'unsupported' };
  }

  const arVoice = refreshArabicVoice();
  if (!arVoice) {
    // Do not fall back to an English voice that would mispronounce or spell out letters
    stopSpeech();
    return { spoken: false, hasArabicVoice: false, reason: 'no_arabic_voice' };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(arabicText);
    utterance.voice = arVoice;
    utterance.lang = arVoice.lang || 'ar-SA';
    utterance.volume = Math.max(0, Math.min(1, volume));
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
    return { spoken: true, hasArabicVoice: true };
  } catch {
    return { spoken: false, hasArabicVoice: Boolean(arVoice), reason: 'unsupported' };
  }
}

/**
 * Speaks Roman Urdu / Urdu explanatory lesson text (Stage 1 intro, rules)
 * using available Urdu/English-IN voice (never used for Arabic letter names).
 */
export function speakLessonExplanation(
  text: string,
  options: { volume?: number; muted?: boolean; rate?: number } = {}
): boolean {
  const { volume = 0.85, muted = false, rate = 0.92 } = options;
  if (muted || volume <= 0 || !isSpeechSupported() || !text.trim()) return false;
  try {
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      voices[0];
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    }
    utterance.volume = Math.max(0, Math.min(1, volume));
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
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
  options: { volume?: number; muted?: boolean } = {}
): Promise<{
  source: 'human_verified' | 'computer_generated_arabic' | 'arabic_voice_unavailable' | 'muted' | 'unsupported';
}> {
  const { volume = 0.85, muted = false } = options;
  if (muted || volume <= 0) {
    stopSpeech();
    return { source: 'muted' };
  }

  if (isOfficialAudioAvailable(letter)) {
    const res = await playLetterAudio(letter, volume, false);
    if (res.played) return { source: 'human_verified' };
  }

  const arabicScriptName = ARABIC_LETTER_PRONUNCIATION[letter.id] || letter.arabicCharacter;
  const result = speakArabicScript(arabicScriptName, { volume, muted, rate: 0.78 });
  if (result.spoken) return { source: 'computer_generated_arabic' };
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
