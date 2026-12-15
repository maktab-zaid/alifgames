import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Info, Lock, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { QaidahLetter } from '../types/qaidah';
import { useQuestionEngine } from '../hooks/useQuestionEngine';
import { CelebrationOverlay } from './CelebrationOverlay';
import { playTeachingAudioByKey, stopSpeech } from '../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../services/storageService';

interface FinalTestProps {
  letters: QaidahLetter[];
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  onNextLevel?: () => void;
  onSubmitTest: (sessionKey: string, correctCount: number, totalCount: number) => void;
  onBack: () => void;
}

interface TestQuestion {
  id: string;
  prompt: string;
  arabicDisplay?: string;
  options: Array<{ label: string; isArabic?: boolean; value: string }>;
  correctValue: string;
}

const TOTAL_Q = 10;

export const FinalTest: React.FC<FinalTestProps> = ({
  letters,
  volume,
  muted,
  reducedMotion,
  onNextLevel,
  onSubmitTest,
  onBack,
}) => {
  const [seed, setSeed] = useState(1);
  const [completedStats, setCompletedStats] = useState<{
    correct: number;
    dateStr: string;
  } | null>(() => loadScreenResult<{ correct: number; dateStr: string }>('final_test_01'));

  const questions: TestQuestion[] = useMemo(() => {
    const active = letters.filter((l) => l.active);
    const shuffled = [...active].sort(() => Math.random() - 0.5).slice(0, TOTAL_Q);

    return shuffled.map((target, idx) => {
      const mode = idx % 3;
      if (mode === 0) {
        const dist = active
          .filter((l) => l.id !== target.id && l.romanName !== target.romanName)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        const opts = [target, ...dist].sort(() => Math.random() - 0.5);
        return {
          id: `ft_${idx}`,
          prompt: 'Is Harf Ka Sahi Naam Chunein:',
          arabicDisplay: target.arabicCharacter,
          options: opts.map((o) => ({ label: o.romanName, value: o.id })),
          correctValue: target.id,
        };
      }
      if (mode === 1) {
        const dist = active
          .filter((l) => l.id !== target.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        const opts = [target, ...dist].sort(() => Math.random() - 0.5);
        return {
          id: `ft_${idx}`,
          prompt: `"${target.romanName}" Ka Sahi Arabic Harf Chunein:`,
          options: opts.map((o) => ({ label: o.arabicCharacter, isArabic: true, value: o.id })),
          correctValue: target.id,
        };
      }
      const pos = active.findIndex((l) => l.id === target.id);
      const validPos = Math.min(active.length - 2, Math.max(1, pos));
      const prevL = active[validPos - 1];
      const midL = active[validPos];
      const nextL = active[validPos + 1];
      const dist = active
        .filter((l) => l.id !== midL.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const opts = [midL, ...dist].sort(() => Math.random() - 0.5);
      return {
        id: `ft_${idx}`,
        prompt: 'Hurufe Tahajji Ki Tarteeb Mukammal Karein:',
        arabicDisplay: `${prevL.arabicCharacter}  ___  ${nextL.arabicCharacter}`,
        options: opts.map((o) => ({ label: o.arabicCharacter, isArabic: true, value: o.id })),
        correctValue: midL.id,
      };
    });
  }, [letters, seed]);

  const engine = useQuestionEngine({
    totalQuestions: questions.length,
    storageKey: 'final_test_l01',
    volume,
    muted,
    onFinish: (correctCount) => {
      const dateStr = new Date().toLocaleDateString();
      const stats = { correct: correctCount, dateStr };
      saveScreenResult('final_test_01', stats);
      setCompletedStats(stats);
      onSubmitTest(`final_test_${seed}_${Date.now()}`, correctCount, questions.length);
    },
  });

  const current = questions[engine.index];

  useEffect(() => {
    if (!completedStats) {
      playTeachingAudioByKey('inst_final_test_01', { volume, muted });
    } else if (Math.round((completedStats.correct / questions.length) * 100) >= 80) {
      playTeachingAudioByKey('voice_alhamdulillah_next_level', { volume, muted });
    }
    return () => stopSpeech();
  }, [Boolean(completedStats), engine.index, seed]);

  const handleRetry = () => {
    clearScreenResult('final_test_01');
    setSeed((s) => s + 1);
    setCompletedStats(null);
    engine.resetEngine();
  };

  if (completedStats) {
    const accuracy = Math.round((completedStats.correct / questions.length) * 100);
    const passed = accuracy >= 80;
    const stars = passed ? 5 : 0;

    return (
      <div className="max-w-lg mx-auto card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] shadow-2xl p-4 sm:p-5 text-center animate-pop space-y-3">
        <div className="flex items-center justify-center gap-2">
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              passed ? 'bg-[#E9F5EE] text-[#145A42]' : 'bg-amber-50 text-amber-700'
            }`}
          >
            <Trophy className="w-4 h-4" />
          </span>
          <div className="text-left">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#D6AD55] leading-none">
              ALIF EXPLORER – FINAL CHALLENGE
            </div>
            <h2 className={`text-base sm:text-lg font-extrabold leading-tight ${passed ? 'text-[#103B2E]' : 'text-amber-900'}`}>
              {passed ? 'Congratulations! Level 01 Complete' : 'Keep Practicing!'}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-white/90 rounded-xl p-2 border border-slate-200">
            <div className="text-[10px] text-slate-500 font-semibold">Score</div>
            <div className="text-sm sm:text-base font-extrabold text-[#103B2E]">
              {completedStats.correct}/{questions.length}
            </div>
          </div>
          <div className="bg-white/90 rounded-xl p-2 border border-slate-200">
            <div className="text-[10px] text-slate-500 font-semibold">Accuracy (80%)</div>
            <div className="text-sm sm:text-base font-extrabold text-[#145A42]">{accuracy}%</div>
          </div>
          <div className="bg-[#103B2E] text-white rounded-xl p-2">
            <div className="text-[10px] text-emerald-100 font-semibold">Earned</div>
            <div className="text-sm sm:text-base font-extrabold text-[#D6AD55]">
              {stars} ⭐ • +{completedStats.correct * 10}
            </div>
          </div>
        </div>

        <div className={`border rounded-xl p-2 flex items-center justify-center gap-1.5 text-xs font-bold ${
          passed
            ? 'bg-[#E9F5EE] border-[#145A42]/30 text-[#145A42]'
            : 'bg-white/80 border-slate-200 text-slate-600'
        }`}>
          {!passed && <Lock className="w-3.5 h-3.5 text-slate-400" />}
          <span>{passed ? 'Level 02 Unlocked! ✅' : '80%+ accuracy par Level 02 unlock hoga'}</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          {passed && onNextLevel && (
            <button
              onClick={() => {
                clearScreenResult('final_test_01');
                onNextLevel();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#145A42] to-emerald-600 hover:from-[#103B2E] hover:to-[#145A42] text-white font-extrabold py-2.5 px-3 rounded-xl shadow-lg ring-2 ring-[#D6AD55]/80 animate-next-wiggle text-xs sm:text-sm"
            >
              <span className="animate-hand-point text-lg" aria-hidden="true">👆</span>
              <span>Next Level (Level 02)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleRetry}
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#E9F5EE] text-[#103B2E] border border-[#145A42]/25 font-bold py-2.5 px-3 rounded-xl text-xs sm:text-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Play Again
          </button>
        </div>

        <button
          onClick={() => {
            clearScreenResult('final_test_01');
            onBack();
          }}
          className="text-xs font-bold text-slate-600 hover:text-[#145A42] underline"
        >
          Level Menu
        </button>
      </div>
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
            <ArrowLeft className="w-4 h-4" /> Back to Levels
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
          <span className="text-xs font-extrabold bg-[#103B2E] text-[#D6AD55] px-3 py-1 rounded-full">
            Final Test: {engine.index + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 shadow-2xl space-y-3.5">
        <div className="text-center">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D6AD55]">
            ALIF EXPLORER – FINAL CHALLENGE
          </span>
          <div className="flex items-center justify-center gap-2 mt-0.5">
            <h2 className="text-base sm:text-xl font-extrabold text-[#103B2E] leading-snug">{current.prompt}</h2>
            <button
              type="button"
              onClick={() => playTeachingAudioByKey('inst_final_test_01', { volume, muted })}
              className="w-8 h-8 rounded-full bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] flex items-center justify-center shrink-0"
              title="Suno"
              aria-label="Suno"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {current.arabicDisplay && (
          <div dir="rtl" className="bg-white/90 rounded-2xl border border-[#D6AD55]/50 py-3 sm:py-5 px-3 text-center">
            <span className="font-arabic text-3xl sm:text-5xl whitespace-nowrap leading-normal text-[#103B2E]">
              {current.arabicDisplay}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {current.options.map((opt) => {
            const picked = engine.feedback?.selectedValue === opt.value;
            const right = opt.value === current.correctValue;
            let style = 'bg-white border-slate-300 hover:border-[#145A42] text-[#103B2E]';
            if (engine.feedback) {
              if (right && (engine.feedback.isCorrect || engine.revealCorrect))
                style = 'bg-emerald-100 border-[#145A42] text-[#103B2E] ring-2 ring-emerald-400';
              else if (picked && !engine.feedback.isCorrect)
                style = 'bg-amber-100 border-amber-400 text-amber-950 animate-gentle-shake';
              else style = 'bg-white/95 border-slate-300 text-[#103B2E] opacity-75';
            }

            return (
              <button
                key={`${engine.index}_${opt.value}`}
                type="button"
                disabled={engine.isTransitioning}
                onClick={() => engine.submitAnswer(opt.value, opt.value === current.correctValue)}
                className={`py-3 sm:py-3.5 px-3 rounded-2xl border-2 font-extrabold transition focus:outline-none shadow-sm ${
                  opt.isArabic ? 'font-arabic text-2xl sm:text-3xl' : 'text-sm sm:text-base'
                } ${style}`}
              >
                {opt.label}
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
            <span>{engine.feedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};
