import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GameResultPayload, LearningMode, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';

interface HarfDekhoGameProps {
  letters: QaidahLetter[];
  learningMode: LearningMode;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_Q = 10;

export const HarfDekhoGame: React.FC<HarfDekhoGameProps> = ({
  letters,
  learningMode,
  onComplete,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(1);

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

  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<GameResultPayload | null>(null);

  const current = questions[index];

  const handleSelect = (chosen: QaidahLetter) => {
    if (selectedId) return;
    setSelectedId(chosen.id);
    if (chosen.id === current.target.id) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (index < questions.length - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
    } else {
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const payload: GameResultPayload = {
        sessionKey: `harf_dekho_${roundSeed}_${Date.now()}`,
        gameId: 'harf_dekho',
        gameName: 'GAME 01 – Harf Dekho',
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        incorrectAnswers: questions.length - correctCount,
        accuracy,
        pointsEarned: correctCount * 10,
        starsEarned: calculateStars(accuracy),
      };
      setResult(payload);
      onComplete(payload);
    }
  };

  const handleRetry = () => {
    setRoundSeed((s) => s + 1);
    setIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setResult(null);
  };

  if (result) {
    return <GameResultScreen result={result} onRetry={handleRetry} onBackToLevel={onBack} />;
  }

  const isCorrect = selectedId === current.target.id;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Level
        </button>
        <span className="text-xs font-extrabold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full">
          Question {index + 1} / {questions.length}
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            GAME 01 – HARF DEKHO
          </span>
          <h2 className="text-xl font-extrabold text-[#103B2E] mt-1">Is Harf Ko Pehchano</h2>
        </div>

        <div className="bg-[#F7F9F6] rounded-3xl border-2 border-[#D6AD55]/40 py-8 text-center">
          <div dir="rtl" className="font-arabic arabic-scalable-lg text-[#103B2E] leading-none">
            {current.target.arabicCharacter}
          </div>
          {learningMode === 'kids' && current.target.visualHint && (
            <p className="text-xs text-slate-500 mt-3">Hint: {current.target.visualHint}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt, idx) => {
            const letterLabel = ['A', 'B', 'C', 'D'][idx];
            const picked = selectedId === opt.id;
            const rightOpt = opt.id === current.target.id;

            let btnStyle = 'bg-white border-slate-200 hover:border-[#145A42] text-[#103B2E]';
            if (selectedId) {
              if (rightOpt) {
                btnStyle = 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E] ring-2 ring-[#145A42]/30';
              } else if (picked) {
                btnStyle = 'bg-amber-50 border-amber-400 text-amber-900';
              } else {
                btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
              }
            }

            return (
              <button
                key={opt.id}
                disabled={Boolean(selectedId)}
                onClick={() => handleSelect(opt)}
                className={`py-4 px-5 rounded-2xl border-2 font-bold text-left flex items-center gap-3 transition ${btnStyle}`}
              >
                <span className="w-7 h-7 rounded-lg bg-[#F7F9F6] border border-slate-200 flex items-center justify-center text-xs font-extrabold">
                  {letterLabel}
                </span>
                <span className="text-base">{opt.romanName}</span>
              </button>
            );
          })}
        </div>

        {selectedId && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-4 text-sm font-bold text-center border ${
                isCorrect
                  ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {isCorrect
                ? 'Bahut Khoob! Bilkul Sahi (+10 Points).'
                : `Koi Baat Nahi! Sahi jawab "${current.target.romanName}" hai.`}
            </div>

            <button
              onClick={handleNext}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-3.5 rounded-xl transition"
            >
              <span>{index < questions.length - 1 ? 'Next Question' : 'View Results'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
