import { QaidahLetter } from '../types/qaidah';
import { isOfficialAudioAvailable, playLetterAudio } from './audioService';

/**
 * Centralized Pronunciation Dictionary (Controlled Roman Urdu Teaching Names)
 * Never passes raw Arabic Unicode characters directly to SpeechSynthesis.
 */
export const LETTER_PRONUNCIATION_DICT: Record<string, string> = {
  l01_alif: 'Alif',
  l01_baa: 'Baa',
  l01_taa: 'Taa',
  l01_saa: 'Saa',
  l01_jeem: 'Jeem',
  l01_haa: 'Haa',
  l01_khaa: 'Khaa',
  l01_daal: 'Daal',
  l01_zaal: 'Zaal',
  l01_raa: 'Raa',
  l01_zaa: 'Zaa',
  l01_seen: 'Seen',
  l01_sheen: 'Sheen',
  l01_saad: 'Saad',
  l01_daad: 'Daad',
  l01_tua: 'Tua',
  l01_zua: 'Zua',
  l01_ain: 'Ain',
  l01_ghain: 'Ghain',
  l01_faa: 'Faa',
  l01_qaaf: 'Qaaf',
  l01_kaaf: 'Kaaf',
  l01_laam: 'Laam',
  l01_meem: 'Meem',
  l01_noon: 'Noon',
  l01_waaw: 'Waaw',
  l01_haa_end: 'Haa',
  l01_yaa: 'Yaa',
};

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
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

function selectBestVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // Prefer Arabic or Urdu voice when available, then Indian English / English fallback
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0]
  );
}

export function speakControlledText(
  text: string,
  options: { volume?: number; muted?: boolean; rate?: number; onEnd?: () => void } = {}
): boolean {
  const { volume = 0.85, muted = false, rate = 0.88, onEnd } = options;
  if (muted || volume <= 0 || !isSpeechSupported() || !text.trim()) {
    return false;
  }

  try {
    // Stop previous speech before starting new speech (prevents overlapping voices)
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const bestVoice = selectBestVoice();
    if (bestVoice) {
      utterance.voice = bestVoice;
      utterance.lang = bestVoice.lang;
    } else {
      utterance.lang = 'en-IN';
    }
    utterance.volume = Math.max(0, Math.min(1, volume));
    utterance.rate = rate;
    if (onEnd) utterance.onend = onEnd;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays verified human-recorded audio if available, otherwise defaults to
 * controlled computer-generated pronunciation using LETTER_PRONUNCIATION_DICT.
 */
export async function speakLetterTeachingAudio(
  letter: QaidahLetter,
  options: { volume?: number; muted?: boolean } = {}
): Promise<{ source: 'human_verified' | 'computer_generated' | 'muted' | 'unsupported' }> {
  const { volume = 0.85, muted = false } = options;
  if (muted || volume <= 0) {
    stopSpeech();
    return { source: 'muted' };
  }

  if (isOfficialAudioAvailable(letter)) {
    const res = await playLetterAudio(letter, volume, false);
    if (res.played) return { source: 'human_verified' };
  }

  const spokenName = LETTER_PRONUNCIATION_DICT[letter.id] || letter.romanName;
  const ok = speakControlledText(spokenName, { volume, muted, rate: 0.82 });
  return { source: ok ? 'computer_generated' : 'unsupported' };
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
