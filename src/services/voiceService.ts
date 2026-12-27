import { QaidahLetter } from '../types/qaidah';
import {
  pauseActiveAudio,
  playRecordedAudioByKey,
  resumeActiveAudio,
  stopActiveAudio,
} from './audioService';

/**
 * Centralized Audio Playback Service (Admin-Recorded / Uploaded R2 Audio ONLY).
 * Browser TTS and English Spelling Fallback are strictly disabled.
 */

export function stopSpeech(): void {
  stopActiveAudio();
}

export function pauseSpeech(): void {
  pauseActiveAudio();
}

export function resumeSpeech(): void {
  resumeActiveAudio();
}

export async function playTeachingAudioByKey(
  itemKey: string,
  options: { volume?: number; muted?: boolean; onEnded?: () => void } = {}
): Promise<{ source: 'recorded_audio' | 'not_uploaded' | 'muted' }> {
  const res = await playRecordedAudioByKey(itemKey, options);
  if (res.played) return { source: 'recorded_audio' };
  if (res.reason === 'muted') return { source: 'muted' };
  return { source: 'not_uploaded' };
}

export async function speakLetterTeachingAudio(
  letter: QaidahLetter,
  options: { volume?: number; muted?: boolean; userInitiated?: boolean; onEnded?: () => void } = {}
): Promise<{ source: 'recorded_audio' | 'not_uploaded' | 'muted' }> {
  return playTeachingAudioByKey(letter.id, options);
}

export function playCelebrationChime(_volume = 0.7, _muted = false): void {
  // Right-answer sound disabled per user request: only stars animation is shown on correct answers.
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

export function playBalloonPopSound(volume = 0.75, muted = false): void {
  if (muted || volume <= 0) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Short pitch-drop "pop" body
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
    gain.gain.setValueAtTime(Math.min(1, volume) * 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);

    // Crisp air burst snap
    const bufSize = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(Math.min(1, volume) * 0.25, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // ignore
  }
}
