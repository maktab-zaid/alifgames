import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Info, Volume2 } from 'lucide-react';
import { GameResultPayload, LearningMode, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { useQuestionEngine } from '../../hooks/useQuestionEngine';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { playTeachingAudioByKey } from '../../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface HarfDekhoGameProps {
  letters: QaidahLetter[];
  learningMode: LearningMode;
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_Q = 10;

export const HarfDekhoGame: React.FC<HarfDekhoGameProps> = ({
  letters,
  learningMode,
  volume,
  muted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(1);
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>('harf_dekho')
  );

  const questions = useMemo(() => {
    const active = letters.filter((l) => l.active);
    const shuffled = [...active].sort(() => Math.random() - 0.5).slice(0, TOTAL_Q);
    return shuffled.map((target) => {
      const distractors = active
        .filter((l) => l.id !== target.id && l.romanName !== target.romanName)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors].sort(() => Math.random() - 0.5);
      return { target, options };
    });
  }, [letters, roundSeed]);

  const engine = useQuestionEngine({
    totalQuestions: questions.length,
    storageKey: 'harf_dekho',
    volume,
    muted,
    learningMode,
    onFinish: (correctCount, incorrectCount) => {
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const payload: GameResultPayload = {
        sessionKey: `harf_dekho_${roundSeed}_${Date.now()}`,
        gameId: 'harf_dekho',
        gameName: 'GAME 01 – Harf Dekho',
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        accuracy,
        pointsEarned: correctCount * 10,
        starsEarned: calculateStars(accuracy),
      };
      saveScreenResult('harf_dekho', payload);
      setResult(payload);
      onComplete(payload);
    },
  });

  const current = questions[engine.index];

  useEffect(() => {
    if (!result) {
      playTeachingAudioByKey('inst_harf_dekho', { volume, muted });
    }
  }, [engine.index, roundSeed, result]);

  const handleRetry = () => {
    clearScreenResult('harf_dekho');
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
          clearScreenResult('harf_dekho');
          onNext?.();
        }}
        onRetry={handleRetry}
        onBackToLevel={() => {
          clearScreenResult('harf_dekho');
          onBack();
        }}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <CelebrationOverlay triggerKey={engine.celebrationKey} reducedMotion={reducedMotion} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              clearScreenResult('harf_dekho');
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
          <span className="text-xs font-extrabold bg-gradient-to-r from-emerald-100 to-sky-100 text-[#145A42] px-3 py-1 rounded-full border border-emerald-200">
            Question {engine.index + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="text-center">
          <span className="text-[11px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
            GAME 01 – HARF DEKHO
          </span>
          <div className="flex items-center justify-center gap-2 mt-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#103B2E]">Is Harf Ko Pehchano</h2>
            <button
              type="button"
              onClick={() => playTeachingAudioByKey('inst_harf_dekho', { volume, muted })}
              className="w-7 h-7 rounded-full bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] flex items-center justify-center shrink-0"
              title="Suno"
              aria-label="Suno"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {engine.currentPreviousRecord && !engine.feedback && (
          <div className="text-xs font-semibold text-center bg-slate-50 border border-slate-200 rounded-xl py-1.5 px-3 text-slate-600">
            Previous Answer:{' '}
            <strong>
              {engine.currentPreviousRecord.isCorrect ? 'Correct ✅' : 'Incorrect (Retry Allowed)'}
            </strong>
          </div>
        )}

        <div className="bg-gradient-to-br from-[#F7F9F6] to-amber-50/60 rounded-3xl border-2 border-[#D6AD55]/50 py-5 text-center">
          <div dir="rtl" className="font-arabic arabic-scalable-lg text-[#103B2E] leading-none">
            {current.target.arabicCharacter}
          </div>
          {learningMode === 'kids' && current.target.visualHint && (
            <p className="text-xs text-slate-500 mt-2">Hint: {current.target.visualHint}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {current.options.map((opt, idx) => {
            const letterLabel = ['A', 'B', 'C', 'D'][idx];
            const picked = engine.feedback?.selectedValue === opt.id;
            const rightOpt = opt.id === current.target.id;

            let btnStyle =
              'bg-white border-sky-200 hover:border-[#145A42] hover:bg-sky-50/40 text-[#103B2E]';
            if (engine.feedback) {
              if (rightOpt && (engine.feedback.isCorrect || engine.revealCorrect)) {
                btnStyle = 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E] ring-2 ring-[#145A42]/30';
              } else if (picked && !engine.feedback.isCorrect) {
                btnStyle = 'bg-amber-50 border-amber-300 text-amber-900 animate-gentle-shake';
              } else {
                btnStyle = 'bg-white/95 border-slate-300 text-[#103B2E]/80';
              }
            }

            return (
              <button
                key={`${engine.index}_${opt.id}`}
                type="button"
                disabled={engine.isTransitioning}
                onClick={() => engine.submitAnswer(opt.id, opt.id === current.target.id)}
                className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-left flex items-center gap-2.5 transition focus:outline-none ${btnStyle}`}
              >
                <span className="w-7 h-7 rounded-lg bg-[#F7F9F6] border border-slate-200 flex items-center justify-center text-xs font-extrabold">
                  {letterLabel}
                </span>
                <span className="text-base">{opt.romanName}</span>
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
              {!engine.feedback.isCorrect &&
                engine.revealCorrect &&
                `(Sahi Harf: ${current.target.romanName})`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
