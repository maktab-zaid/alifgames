import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Info, Volume2 } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { useQuestionEngine } from '../../hooks/useQuestionEngine';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { playTeachingAudioByKey } from '../../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface MissingHarfGameProps {
  letters: QaidahLetter[];
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_Q = 10;

export const MissingHarfGame: React.FC<MissingHarfGameProps> = ({
  letters,
  volume,
  muted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [roundSeed, setRoundSeed] = useState(1);
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>('missing_harf')
  );

  const questions = useMemo(() => {
    const ordered = [...letters]
      .filter((l) => l.active)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const windowSize = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;
    const maxStart = Math.max(0, ordered.length - windowSize);

    const qs = [];
    for (let i = 0; i < TOTAL_Q; i++) {
      const start = Math.floor(Math.random() * (maxStart + 1));
      const slice = ordered.slice(start, start + windowSize);
      const missingPos = Math.floor(Math.random() * slice.length);
      const target = slice[missingPos];

      const distractors = ordered
        .filter((l) => l.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors].sort(() => Math.random() - 0.5);

      qs.push({ slice, missingPos, target, options });
    }
    return qs;
  }, [letters, difficulty, roundSeed]);

  const engine = useQuestionEngine({
    totalQuestions: questions.length,
    storageKey: 'missing_harf',
    volume,
    muted,
    onFinish: (correctCount, incorrectCount) => {
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const payload: GameResultPayload = {
        sessionKey: `missing_harf_${roundSeed}_${Date.now()}`,
        gameId: 'missing_harf',
        gameName: 'GAME 04 – Missing Harf',
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        accuracy,
        pointsEarned: correctCount * 10,
        starsEarned: calculateStars(accuracy),
      };
      saveScreenResult('missing_harf', payload);
      setResult(payload);
      onComplete(payload);
    },
  });

  const current = questions[engine.index];

  useEffect(() => {
    if (!result) {
      playTeachingAudioByKey('inst_missing_harf', { volume, muted });
    }
  }, [engine.index, roundSeed, result]);

  const handleRetry = (nextDiff = difficulty) => {
    clearScreenResult('missing_harf');
    setDifficulty(nextDiff);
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
          clearScreenResult('missing_harf');
          onNext?.();
        }}
        onRetry={() => handleRetry(difficulty)}
        onBackToLevel={() => {
          clearScreenResult('missing_harf');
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
              ◀ Previous Question
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['easy', 'medium', 'hard'] as const).map((d) => (
            <button
              key={d}
              onClick={() => handleRetry(d)}
              className={`px-3 py-1 rounded-lg font-bold capitalize border ${
                difficulty === d
                  ? 'bg-[#145A42] text-white border-[#145A42]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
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
            {engine.index + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            GAME 04 – MISSING HARF
          </span>
          <div className="flex items-center justify-center gap-2 mt-1">
            <h2 className="text-xl font-extrabold text-[#103B2E]">Kaunsa Harf Missing Hai?</h2>
            <button
              type="button"
              onClick={() => playTeachingAudioByKey('inst_missing_harf', { volume, muted })}
              className="w-7 h-7 rounded-full bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] flex items-center justify-center shrink-0"
              title="Suno"
              aria-label="Suno"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div
          dir="rtl"
          className="bg-[#F7F9F6] rounded-3xl border-2 border-[#D6AD55]/40 p-6 flex flex-wrap items-center justify-center gap-3 sm:gap-5"
        >
          {current.slice.map((item, idx) => {
            const isGap = idx === current.missingPos;
            return (
              <div
                key={`${item.id}_${idx}`}
                className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl flex items-center justify-center font-arabic text-4xl ${
                  isGap
                    ? 'bg-[#E9F5EE] border-2 border-dashed border-[#145A42] text-[#145A42]'
                    : 'bg-white border border-slate-200 text-[#103B2E]'
                }`}
              >
                {isGap ? (engine.feedback ? current.target.arabicCharacter : '؟') : item.arabicCharacter}
              </div>
            );
          })}
        </div>

        <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                className={`py-4 rounded-2xl border-2 font-arabic text-4xl text-[#103B2E] transition focus:outline-none ${style}`}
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
