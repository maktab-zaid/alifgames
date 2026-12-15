import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Info, Timer } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { useQuestionEngine } from '../../hooks/useQuestionEngine';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { speakLetterTeachingAudio } from '../../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface HarfHuntGameProps {
  letters: QaidahLetter[];
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_ROUNDS = 10;

export const HarfHuntGame: React.FC<HarfHuntGameProps> = ({
  letters,
  volume,
  muted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [gridSize, setGridSize] = useState<4 | 6 | 9 | 12>(6);
  const [useTimer, setUseTimer] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [roundSeed, setRoundSeed] = useState(1);
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>('harf_hunt')
  );

  const rounds = useMemo(() => {
    const active = letters.filter((l) => l.active);
    const targets = [...active].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS);
    return targets.map((target) => {
      const others = active
        .filter((l) => l.id !== target.id && l.romanName !== target.romanName)
        .sort(() => Math.random() - 0.5)
        .slice(0, gridSize - 1);
      const grid = [target, ...others].sort(() => Math.random() - 0.5);
      return { target, grid };
    });
  }, [letters, gridSize, roundSeed]);

  const finishWithStats = (correctCount: number, incorrectCount: number) => {
    const accuracy = Math.round((correctCount / TOTAL_ROUNDS) * 100);
    const payload: GameResultPayload = {
      sessionKey: `harf_hunt_${roundSeed}_${Date.now()}`,
      gameId: 'harf_hunt',
      gameName: 'GAME 05 – Harf Hunt',
      totalQuestions: TOTAL_ROUNDS,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      accuracy,
      pointsEarned: correctCount * 10,
      starsEarned: calculateStars(accuracy),
    };
    saveScreenResult('harf_hunt', payload);
    setResult(payload);
    onComplete(payload);
  };

  const engine = useQuestionEngine({
    totalQuestions: TOTAL_ROUNDS,
    storageKey: 'harf_hunt',
    volume,
    muted,
    onFinish: finishWithStats,
  });

  const current = rounds[engine.index];

  useEffect(() => {
    if (current && !result) {
      speakLetterTeachingAudio(current.target, { volume, muted });
    }
  }, [engine.index, roundSeed, result]);

  useEffect(() => {
    if (!useTimer || result) return;
    if (secondsLeft <= 0) {
      finishWithStats(engine.correctSoFar, TOTAL_ROUNDS - engine.correctSoFar);
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [useTimer, secondsLeft, result]);

  const handleRetry = (nextSize = gridSize) => {
    clearScreenResult('harf_hunt');
    setGridSize(nextSize);
    setRoundSeed((s) => s + 1);
    setSecondsLeft(45);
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
          clearScreenResult('harf_hunt');
          onNext?.();
        }}
        onRetry={() => handleRetry(gridSize)}
        onBackToLevel={() => {
          clearScreenResult('harf_hunt');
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
            onClick={onBack}
            className="btn-3d inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] px-3.5 py-1.5 rounded-full shadow-md"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Level
          </button>
          {engine.index > 0 && (
            <button
              onClick={engine.goPrevious}
              className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-[#103B2E]"
            >
              ◀ Previous
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-600">Grid:</span>
          {([4, 6, 9, 12] as const).map((sz) => (
            <button
              key={sz}
              onClick={() => handleRetry(sz)}
              className={`px-2.5 py-1 rounded-lg font-bold border ${
                gridSize === sz
                  ? 'bg-[#145A42] text-white border-[#145A42]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {sz}
            </button>
          ))}

          <button
            onClick={() => setUseTimer((t) => !t)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold border ${
              useTimer
                ? 'bg-[#D6AD55] text-[#103B2E] border-[#D6AD55]'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            <Timer className="w-3.5 h-3.5" /> {useTimer ? `${secondsLeft}s` : 'Timer Off'}
          </button>
        </div>
      </div>

      <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            GAME 05 – HARF HUNT
          </span>
          <div className="flex items-center gap-1.5">
            {engine.isTimedOut && (
              <button
                type="button"
                onClick={engine.retryQuestion}
                className="text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white px-3 py-0.5 rounded-full border border-rose-300 shadow-sm animate-bounce"
              >
                🔄 Retry
              </button>
            )}
            <span
              className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                engine.secondsLeft <= 5
                  ? 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
              }`}
            >
              ⏱️ {engine.secondsLeft}s
            </span>
            <span className="text-xs font-extrabold text-[#145A42]">
              Round {engine.index + 1} / {rounds.length}
            </span>
          </div>
        </div>

        <div className="bg-[#E9F5EE] border border-[#145A42]/20 rounded-2xl p-4 text-center">
          <h2 className="text-2xl font-extrabold text-[#103B2E]">
            "{current.target.romanName} Ko Dhoondo"
          </h2>
        </div>

        <div
          dir="rtl"
          className={`grid gap-3 ${
            gridSize === 4
              ? 'grid-cols-2'
              : gridSize === 6
              ? 'grid-cols-3'
              : gridSize === 9
              ? 'grid-cols-3'
              : 'grid-cols-3 sm:grid-cols-4'
          }`}
        >
          {current.grid.map((cell) => {
            const picked = engine.feedback?.selectedValue === cell.id;
            const right = cell.id === current.target.id;
            let cls = 'border-slate-200 hover:border-[#145A42] bg-[#F7F9F6] hover:bg-[#E9F5EE]';
            if (engine.feedback) {
              if (right) cls = 'border-[#145A42] bg-emerald-100 text-[#103B2E] ring-2 ring-emerald-400';
              else if (picked) cls = 'border-amber-400 bg-amber-100 text-amber-950 animate-gentle-shake';
              else cls = 'border-slate-300 bg-white/95 text-[#103B2E] opacity-75';
            }

            return (
              <button
                key={cell.id}
                disabled={engine.isTransitioning}
                onClick={() => engine.submitAnswer(cell.id, cell.id === current.target.id)}
                className={`py-5 sm:py-6 rounded-2xl border-2 font-arabic text-4xl text-[#103B2E] transition active:scale-95 touch-manipulation ${cls}`}
              >
                {cell.arabicCharacter}
              </button>
            );
          })}
        </div>

        {engine.feedback && (
          <div
            className={`rounded-2xl p-3.5 text-sm font-bold text-center border flex items-center justify-center gap-2 ${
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
