import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, Info, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { LevelCurriculum } from '../types/qaidah';
import { useQuestionEngine } from '../hooks/useQuestionEngine';
import { CelebrationOverlay } from './CelebrationOverlay';
import { playTeachingAudioByKey } from '../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../services/storageService';

interface GenericFinalTestProps {
  level: LevelCurriculum;
  studentName: string;
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  onNextLevel?: () => void;
  onSubmitTest: (sessionKey: string, correctCount: number, totalCount: number) => void;
  onBack: () => void;
}

export const GenericFinalTest: React.FC<GenericFinalTestProps> = ({
  level,
  studentName,
  volume,
  muted,
  reducedMotion,
  onNextLevel,
  onSubmitTest,
  onBack,
}) => {
  const [seed, setSeed] = useState(1);
  const resultKey = `final_test_${level.id}`;
  const [completedStats, setCompletedStats] = useState<{
    correct: number;
    dateStr: string;
  } | null>(() => loadScreenResult<{ correct: number; dateStr: string }>(resultKey));

  const questions = useMemo(
    () =>
      level.levelNumber === 20
        ? level.finalTestQuestions
        : [...level.finalTestQuestions].sort(() => Math.random() - 0.5),
    [level, seed]
  );

  const engine = useQuestionEngine({
    totalQuestions: questions.length,
    storageKey: `final_test_${level.id}`,
    volume,
    muted,
    onFinish: (correctCount) => {
      const dateStr = new Date().toLocaleDateString();
      const stats = { correct: correctCount, dateStr };
      saveScreenResult(resultKey, stats);
      setCompletedStats(stats);
      onSubmitTest(`ft_${level.id}_${seed}_${Date.now()}`, correctCount, questions.length);
    },
  });

  const current = questions[engine.index];

  useEffect(() => {
    if (completedStats) {
      const passed = Math.round((completedStats.correct / questions.length) * 100) >= 50;
      if (passed && level.levelNumber < 20) {
        playTeachingAudioByKey('voice_alhamdulillah_next_level', { volume, muted });
      }
    } else if (current) {
      playTeachingAudioByKey(current.id, { volume, muted });
    }
  }, [Boolean(completedStats), engine.index, seed]);

  const handleRetry = () => {
    clearScreenResult(resultKey);
    setSeed((s) => s + 1);
    setCompletedStats(null);
    engine.resetEngine();
  };

  if (completedStats) {
    const accuracy = Math.round((completedStats.correct / questions.length) * 100);
    const passed = accuracy >= 50;
    const isGrandLevel20 = level.levelNumber === 20;

    return (
      <div className="max-w-xl mx-auto card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] shadow-2xl p-5 md:p-7 text-center animate-pop space-y-4">
        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
            passed ? 'bg-[#E9F5EE] text-[#145A42]' : 'bg-amber-50 text-amber-700'
          }`}
        >
          <Trophy className="w-8 h-8" />
        </div>

        <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
          LEVEL {String(level.levelNumber).padStart(2, '0')} – FINAL ASSESSMENT
        </span>

        {passed ? (
          <>
            <h2 className="text-2xl font-extrabold text-[#103B2E]">MashaAllah! Congratulations!</h2>
            <p className="text-sm font-semibold text-[#145A42]">
              {isGrandLevel20
                ? 'Aapne QURANI QAIDAH Foundation Course (Levels 01–20, Takhti 1–5) mukammal kar liya hai!'
                : `Aapne Level ${String(level.levelNumber).padStart(2, '0')} pass kar liya hai. Agla Level ab unlock ho gaya hai!`}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold text-amber-900">Keep Practicing!</h2>
            <p className="text-sm font-semibold text-amber-800">
              Abhi Thodi Aur Practice Ki Zaroorat Hai. Pass karne ke liye 50% zaroori hai.
            </p>
          </>
        )}

        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
            <div className="text-xs text-slate-500">Score</div>
            <div className="text-xl font-extrabold text-[#103B2E]">
              {completedStats.correct} / {questions.length}
            </div>
          </div>
          <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
            <div className="text-xs text-slate-500">Accuracy (50% Passing)</div>
            <div className="text-xl font-extrabold text-[#145A42]">{accuracy}%</div>
          </div>
        </div>

        {/* Foundation Completion Certificate for Level 20 */}
        {isGrandLevel20 && passed && (
          <div className="bg-gradient-to-br from-[#145A42] to-[#103B2E] text-white rounded-2xl p-5 border-2 border-[#D6AD55] space-y-2">
            <Award className="w-8 h-8 text-[#D6AD55] mx-auto" />
            <div className="text-xs uppercase tracking-widest text-[#D6AD55] font-bold">
              Foundation Completion Certificate
            </div>
            <div className="text-lg font-extrabold">{studentName || 'Student'}</div>
            <div className="text-xs text-emerald-100">
              Completed Qurani Qaidah Foundation Levels 01–20 (Takhti 1–5) • {completedStats.dateStr}
            </div>
            <div className="text-[11px] text-amber-200 pt-1">
              Note: Yeh digital certificate buniyadi pehchan ke liye hai; sahih Quranic Qirat ke liye qualified Qaidah teacher ke saamne padhna zaroori hai.
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          {passed && !isGrandLevel20 && onNextLevel && (
            <button
              onClick={() => {
                clearScreenResult(resultKey);
                onNextLevel();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#145A42] to-emerald-600 hover:from-[#103B2E] hover:to-[#145A42] text-white font-extrabold py-4 rounded-2xl shadow-xl ring-4 ring-[#D6AD55]/80 animate-next-wiggle"
            >
              <span className="animate-hand-point text-2xl" aria-hidden="true">👆</span>
              <span className="text-base">Next Level (Level {String(level.levelNumber + 1).padStart(2, '0')})</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={handleRetry}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#103B2E] border border-[#145A42]/20 font-bold py-3.5 rounded-xl"
          >
            <RotateCcw className="w-4 h-4" /> Play Again
          </button>
        </div>

        <button
          onClick={() => {
            clearScreenResult(resultKey);
            onBack();
          }}
          className="text-xs font-bold text-slate-500 hover:text-[#145A42] underline"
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

        <span className="text-xs font-extrabold bg-[#103B2E] text-[#D6AD55] px-3 py-1 rounded-full">
          Final Test: {engine.index + 1} / {questions.length}
        </span>
      </div>

      {current && (
        <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] rounded-3xl border-2 border-[#D6AD55] p-5 md:p-7 shadow-2xl space-y-5">
          <div className="text-center">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
              LEVEL {String(level.levelNumber).padStart(2, '0')} – FINAL ASSESSMENT
            </span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#103B2E]">{current.prompt}</h2>
              <button
                type="button"
                onClick={() => playTeachingAudioByKey(current.id, { volume, muted })}
                className="w-8 h-8 rounded-full bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] flex items-center justify-center shrink-0"
                title="Sawal Sunein"
                aria-label="Sawal Sunein"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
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
              <span>
                {engine.feedback.message}
                {(engine.feedback.isCorrect || engine.revealCorrect) && current.explanation
                  ? ` — ${current.explanation}`
                  : ''}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
