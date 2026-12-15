import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Info, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { speakLetterTeachingAudio, stopSpeech } from '../../services/voiceService';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { useQuestionEngine } from '../../hooks/useQuestionEngine';
import { CelebrationOverlay } from '../CelebrationOverlay';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface AudioPehchanoGameProps {
  letters: QaidahLetter[];
  initialVolume: number;
  initialMuted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_Q = 10;

export const AudioPehchanoGame: React.FC<AudioPehchanoGameProps> = ({
  letters,
  initialVolume,
  initialMuted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(1);
  const [volume, setVolume] = useState(initialVolume);
  const [muted, setMuted] = useState(initialMuted);
  const [audioSource, setAudioSource] = useState<
    'loading' | 'recorded_audio' | 'not_uploaded' | 'muted'
  >('loading');
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>('audio_pehchano')
  );

  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);

  const questions = useMemo(() => {
    const shuffled = [...activeLetters].sort(() => Math.random() - 0.5).slice(0, TOTAL_Q);
    return shuffled.map((target) => {
      const distractors = activeLetters
        .filter((l) => l.id !== target.id && l.romanName !== target.romanName)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors].sort(() => Math.random() - 0.5);
      return { target, options };
    });
  }, [activeLetters, roundSeed]);

  const engine = useQuestionEngine({
    totalQuestions: questions.length,
    storageKey: 'audio_pehchano',
    volume,
    muted,
    onFinish: (correctCount, incorrectCount) => {
      stopSpeech();
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const payload: GameResultPayload = {
        sessionKey: `audio_pehchano_${roundSeed}_${Date.now()}`,
        gameId: 'audio_pehchano',
        gameName: 'GAME 02 – Audio Pehchano',
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        accuracy,
        pointsEarned: correctCount * 10,
        starsEarned: calculateStars(accuracy),
      };
      saveScreenResult('audio_pehchano', payload);
      setResult(payload);
      onComplete(payload);
    },
  });

  const current = questions[engine.index];

  const playCurrentAudio = async (userInitiated = false) => {
    if (!current) return;
    setAudioSource('loading');
    const res = await speakLetterTeachingAudio(current.target, { volume, muted, userInitiated });
    setAudioSource(res.source);
  };

  useEffect(() => {
    if (!result && current) {
      playCurrentAudio(false);
    }
  }, [engine.index, roundSeed, result]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const handleRetry = () => {
    clearScreenResult('audio_pehchano');
    setRoundSeed((s) => s + 1);
    setResult(null);
    engine.resetEngine();
  };

  if (result) {
    return (
      <GameResultScreen
        result={result}
        nextLabel={nextLabel}
        volume={volume}
        muted={muted}
        onNext={() => {
          clearScreenResult('audio_pehchano');
          onNext?.();
        }}
        onRetry={handleRetry}
        onBackToLevel={() => {
          clearScreenResult('audio_pehchano');
          onBack();
        }}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <CelebrationOverlay triggerKey={engine.celebrationKey} reducedMotion={reducedMotion} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              stopSpeech();
              onBack();
            }}
            className="btn-3d inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] px-3.5 py-1.5 rounded-full shadow-md"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Level
          </button>
          {engine.index > 0 && (
            <button
              onClick={engine.goPrevious}
              className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-[#103B2E]"
            >
              ◀ Previous Question
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {engine.isTimedOut && (
            <button
              type="button"
              onClick={engine.retryQuestion}
              className="text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white px-3 py-1 rounded-full border border-rose-300 shadow-sm animate-bounce"
            >
              🔄 Retry
            </button>
          )}
          <span
            className={`text-xs font-extrabold px-2.5 py-1 rounded-full border ${
              engine.secondsLeft <= 5
                ? 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse'
                : 'bg-amber-100 text-amber-900 border-amber-300'
            }`}
          >
            ⏱️ {engine.secondsLeft}s
          </span>
          <span className="text-xs font-extrabold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full">
            Question {engine.index + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            GAME 02 – AUDIO PEHCHANO
          </span>
          <h2 className="text-xl font-extrabold text-[#103B2E] mt-1">
            Audio Sunein aur Sahi Harf Chunein
          </h2>
        </div>

        <div className="bg-[#F7F9F6] rounded-3xl border border-slate-200 p-6 text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => playCurrentAudio(true)}
              className="inline-flex items-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold px-6 py-3.5 rounded-2xl shadow transition"
            >
              <Volume2 className="w-5 h-5" />
              <span>Play Audio</span>
            </button>

            <button
              type="button"
              onClick={() => playCurrentAudio(true)}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#103B2E] border border-slate-200 font-bold px-4 py-3.5 rounded-2xl transition"
            >
              <RotateCcw className="w-4 h-4" /> Replay
            </button>

            <button
              type="button"
              onClick={() => {
                const nextMuted = !muted;
                setMuted(nextMuted);
                if (nextMuted) stopSpeech();
              }}
              className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-3.5 py-3.5 rounded-2xl text-xs font-bold"
            >
              {muted ? <VolumeX className="w-4 h-4 text-amber-600" /> : <Volume2 className="w-4 h-4 text-[#145A42]" />}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
            <span>Volume:</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="accent-[#145A42] w-28"
            />
          </div>

          {audioSource === 'recorded_audio' && (
            <div className="text-[11px] font-semibold">
              <span className="text-emerald-700">Admin Recorded Audio Playing ✅</span>
            </div>
          )}
          {audioSource === 'muted' && (
            <div className="text-[11px] font-semibold">
              <span className="text-amber-700">Audio is muted — click Unmute to listen.</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3" dir="rtl">
          {current.options.map((opt) => {
            const picked = engine.feedback?.selectedValue === opt.id;
            const right = opt.id === current.target.id;
            let style = 'bg-white border-slate-200 hover:border-[#145A42]';
            if (engine.feedback) {
              if (right && (engine.feedback.isCorrect || engine.revealCorrect))
                style = 'bg-emerald-100 border-[#145A42] text-[#103B2E] ring-2 ring-emerald-400';
              else if (picked && !engine.feedback.isCorrect)
                style = 'bg-amber-100 border-amber-400 text-amber-950 animate-gentle-shake';
              else style = 'bg-white/95 border-slate-300 text-[#103B2E] opacity-75';
            }

            return (
              <button
                key={`${engine.index}_${opt.id}`}
                type="button"
                disabled={engine.isTransitioning}
                onClick={() => engine.submitAnswer(opt.id, opt.id === current.target.id)}
                className={`py-5 rounded-2xl border-2 font-arabic text-4xl text-[#103B2E] transition focus:outline-none ${style}`}
              >
                {opt.arabicCharacter}
              </button>
            );
          })}
        </div>

        {engine.feedback && (
          <div
            className={`rounded-2xl p-4 text-sm font-bold text-center border flex items-center justify-center gap-2 ${
              engine.feedback.isCorrect
                ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            {!engine.feedback.isCorrect && <Info className="w-4 h-4 shrink-0 text-amber-600" />}
            <span>
              {engine.feedback.message}{' '}
              {!engine.feedback.isCorrect && `(${current.target.romanName}: ${current.target.arabicCharacter})`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
