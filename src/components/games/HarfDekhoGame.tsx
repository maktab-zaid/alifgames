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
            className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
            title="Back to Level"
            aria-label="Back to Level"
          >
            <ArrowLeft className="w-4 h-4" />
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

        <span className="text-xs font-extrabold bg-gradient-to-r from-emerald-100 to-sky-100 text-[#145A42] px-3 py-1 rounded-full border border-emerald-200">
          Question {engine.index + 1} / {questions.length}
        </span>
      </div>

      <div className="card-3d-royal text-white rounded-3xl p-3.5 sm:p-5 space-y-3">
        <div className="text-center">
          <span className="text-[10px] font-extrabold uppercase tracking-wider tile-3d-purple text-amber-200 px-3 py-0.5 rounded-full inline-block">
            GAME 01 – HARF DEKHO
          </span>
          <div className="flex items-center justify-center gap-2 mt-1.5">
            <h2 className="text-base sm:text-xl font-extrabold text-white drop-shadow">Is Harf Ko Pehchano</h2>
            <button
              type="button"
              onClick={() => playTeachingAudioByKey('inst_harf_dekho', { volume, muted })}
              className="w-7 h-7 rounded-full tile-3d-teal text-white flex items-center justify-center shrink-0"
              title="Suno"
              aria-label="Suno"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {engine.currentPreviousRecord && !engine.feedback && (
          <div className="text-[11px] font-bold text-center bg-white/10 border border-white/20 rounded-xl py-1 px-3 text-sky-100">
            Previous Answer:{' '}
            <strong>
              {engine.currentPreviousRecord.isCorrect ? 'Correct ✅' : 'Incorrect (Retry Allowed)'}
            </strong>
          </div>
        )}

        <div className="stage-3d-inset rounded-2xl py-3 sm:py-4 text-center">
          <div dir="rtl" className="font-arabic text-5xl sm:text-6xl text-[#103B2E] leading-none">
            {current.target.arabicCharacter}
          </div>
          {learningMode === 'kids' && current.target.visualHint && (
            <p className="text-[11px] font-bold text-sky-700 mt-1">💡 {current.target.visualHint}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {current.options.map((opt, idx) => {
            const letterLabel = ['A', 'B', 'C', 'D'][idx];
            const picked = engine.feedback?.selectedValue === opt.id;
            const rightOpt = opt.id === current.target.id;

            let btnStyle =
              'bg-gradient-to-b from-purple-500 to-indigo-700 border-purple-300 border-b-indigo-950 text-white';
            if (engine.feedback) {
              if (rightOpt && (engine.feedback.isCorrect || engine.revealCorrect)) {
                btnStyle = 'bg-gradient-to-b from-emerald-400 to-green-600 border-emerald-200 border-b-green-900 text-white ring-2 ring-amber-300';
              } else if (picked && !engine.feedback.isCorrect) {
                btnStyle = 'bg-gradient-to-b from-amber-400 to-orange-600 border-amber-200 border-b-orange-900 text-white animate-gentle-shake';
              } else {
                btnStyle = 'bg-indigo-950/70 border-indigo-400/50 border-b-indigo-950 text-indigo-100 opacity-85';
              }
            }

            return (
              <button
                key={`${engine.index}_${opt.id}`}
                type="button"
                disabled={engine.isTransitioning}
                onClick={() => engine.submitAnswer(opt.id, opt.id === current.target.id)}
                className={`option-3d-pill py-3 px-3 sm:px-4 rounded-2xl font-extrabold text-left flex items-center gap-2 focus:outline-none ${btnStyle}`}
              >
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/20 border border-white/30 flex items-center justify-center text-xs font-extrabold shrink-0">
                  {letterLabel}
                </span>
                <span className="text-sm sm:text-base truncate">{opt.romanName}</span>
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
