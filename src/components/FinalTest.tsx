import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, RotateCcw, Trophy } from 'lucide-react';
import { QaidahLetter } from '../types/qaidah';

interface FinalTestProps {
  letters: QaidahLetter[];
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
  onSubmitTest,
  onBack,
}) => {
  const [seed, setSeed] = useState(1);

  const questions: TestQuestion[] = useMemo(() => {
    const active = letters.filter((l) => l.active);
    const shuffled = [...active].sort(() => Math.random() - 0.5).slice(0, TOTAL_Q);

    return shuffled.map((target, idx) => {
      const mode = idx % 3;
      if (mode === 0) {
        // Visual recognition: Arabic -> Roman Urdu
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
        // Identification: Roman Urdu -> Arabic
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
      // Sequence order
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

  const [index, setIndex] = useState(0);
  const [selectedVal, setSelectedVal] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [completedAt, setCompletedAt] = useState<string | null>(null);

  const current = questions[index];

  const handleAnswer = (val: string) => {
    if (selectedVal) return;
    setSelectedVal(val);
    if (val === current.correctValue) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (index < questions.length - 1) {
      setIndex((i) => i + 1);
      setSelectedVal(null);
    } else {
      const now = new Date().toLocaleDateString();
      setCompletedAt(now);
      onSubmitTest(`final_test_${seed}_${Date.now()}`, correctCount, questions.length);
    }
  };

  const handleRetry = () => {
    setSeed((s) => s + 1);
    setIndex(0);
    setSelectedVal(null);
    setCorrectCount(0);
    setCompletedAt(null);
  };

  if (completedAt) {
    const accuracy = Math.round((correctCount / questions.length) * 100);
    const passed = accuracy >= 80;
    const stars = passed ? 5 : accuracy >= 60 ? 2 : 0;

    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl border-2 border-[#D6AD55] shadow-xl p-6 md:p-8 text-center animate-pop space-y-5">
        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
            passed ? 'bg-[#E9F5EE] text-[#145A42]' : 'bg-amber-50 text-amber-700'
          }`}
        >
          <Trophy className="w-8 h-8" />
        </div>

        <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
          ALIF EXPLORER – FINAL CHALLENGE
        </span>

        {passed ? (
          <>
            <h2 className="text-2xl font-extrabold text-[#103B2E]">Congratulations!</h2>
            <p className="text-sm font-semibold text-[#145A42]">
              You have completed Level 01 – Alif Explorer.
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold text-amber-900">Keep Practicing!</h2>
            <p className="text-sm font-semibold text-amber-800">
              Abhi Thodi Aur Practice Ki Zaroorat Hai. Aap Dobara Koshish Kar Sakte Hain.
            </p>
          </>
        )}

        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
            <div className="text-xs text-slate-500">Score</div>
            <div className="text-xl font-extrabold text-[#103B2E]">
              {correctCount} / {questions.length}
            </div>
          </div>
          <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
            <div className="text-xs text-slate-500">Accuracy (80% Passing)</div>
            <div className="text-xl font-extrabold text-[#145A42]">{accuracy}%</div>
          </div>
          <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
            <div className="text-xs text-slate-500">Points Earned</div>
            <div className="text-xl font-extrabold text-[#103B2E]">+{correctCount * 10}</div>
          </div>
          <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
            <div className="text-xs text-slate-500">Stars & Date</div>
            <div className="text-sm font-extrabold text-[#D6AD55]">
              {stars} ⭐ • {completedAt}
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-xs font-bold text-slate-600">
          <Lock className="w-4 h-4 text-slate-400" />
          <span>Next Level Status: Level 02 – Locked (Level 01 Prototype Scope)</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {!passed && (
            <button
              onClick={handleRetry}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-3.5 rounded-xl"
            >
              <RotateCcw className="w-4 h-4" /> Retry Test
            </button>
          )}
          <button
            onClick={onBack}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#F7F9F6] hover:bg-slate-100 text-[#103B2E] border border-slate-200 font-bold py-3.5 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Level 01
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Level
        </button>
        <span className="text-xs font-extrabold bg-[#103B2E] text-[#D6AD55] px-3 py-1 rounded-full">
          Final Test: {index + 1} / {questions.length}
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            ALIF EXPLORER – FINAL CHALLENGE
          </span>
          <h2 className="text-xl font-extrabold text-[#103B2E] mt-1">{current.prompt}</h2>
        </div>

        {current.arabicDisplay && (
          <div dir="rtl" className="bg-[#F7F9F6] rounded-3xl border border-slate-200 py-8 text-center">
            <span className="font-arabic arabic-scalable-lg text-[#103B2E]">
              {current.arabicDisplay}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {current.options.map((opt) => {
            const picked = selectedVal === opt.value;
            const right = opt.value === current.correctValue;
            let style = 'bg-white border-slate-200 hover:border-[#145A42] text-[#103B2E]';
            if (selectedVal) {
              if (right) style = 'bg-[#E9F5EE] border-[#145A42]';
              else if (picked) style = 'bg-amber-50 border-amber-400';
              else style = 'bg-slate-50 border-slate-200 opacity-60';
            }

            return (
              <button
                key={opt.value}
                disabled={Boolean(selectedVal)}
                onClick={() => handleAnswer(opt.value)}
                className={`py-4 px-4 rounded-2xl border-2 font-bold transition ${
                  opt.isArabic ? 'font-arabic text-3xl' : 'text-base'
                } ${style}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {selectedVal && (
          <button
            onClick={handleNext}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-3.5 rounded-xl"
          >
            <span>{index < questions.length - 1 ? 'Next Question' : 'Submit Final Test'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
