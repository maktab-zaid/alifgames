import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';

interface MissingHarfGameProps {
  letters: QaidahLetter[];
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_Q = 10;

export const MissingHarfGame: React.FC<MissingHarfGameProps> = ({
  letters,
  onComplete,
  onBack,
}) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [roundSeed, setRoundSeed] = useState(1);

  /**
   * Generates valid questions strictly from the approved Hurufe Tahajji sequence.
   */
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

  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<GameResultPayload | null>(null);

  const current = questions[index];

  const handleSelect = (opt: QaidahLetter) => {
    if (selectedId) return;
    setSelectedId(opt.id);
    if (opt.id === current.target.id) {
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
        sessionKey: `missing_harf_${roundSeed}_${Date.now()}`,
        gameId: 'missing_harf',
        gameName: 'GAME 04 – Missing Harf',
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

  const handleRetry = (nextDiff = difficulty) => {
    setDifficulty(nextDiff);
    setRoundSeed((s) => s + 1);
    setIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setResult(null);
  };

  if (result) {
    return (
      <GameResultScreen
        result={result}
        onRetry={() => handleRetry(difficulty)}
        onBackToLevel={onBack}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Level
        </button>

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

        <span className="text-xs font-extrabold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full">
          {index + 1} / {questions.length}
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            GAME 04 – MISSING HARF
          </span>
          <h2 className="text-xl font-extrabold text-[#103B2E] mt-1">
            Kaunsa Harf Missing Hai?
          </h2>
        </div>

        {/* RTL Sequence */}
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
                {isGap ? (selectedId ? current.target.arabicCharacter : '؟') : item.arabicCharacter}
              </div>
            );
          })}
        </div>

        {/* 4 Arabic Options */}
        <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {current.options.map((opt) => {
            const picked = selectedId === opt.id;
            const right = opt.id === current.target.id;
            let style = 'bg-white border-slate-200 hover:border-[#145A42]';
            if (selectedId) {
              if (right) style = 'bg-[#E9F5EE] border-[#145A42]';
              else if (picked) style = 'bg-amber-50 border-amber-400';
              else style = 'bg-slate-50 border-slate-200 opacity-60';
            }

            return (
              <button
                key={opt.id}
                disabled={Boolean(selectedId)}
                onClick={() => handleSelect(opt)}
                className={`py-4 rounded-2xl border-2 font-arabic text-4xl text-[#103B2E] transition ${style}`}
              >
                {opt.arabicCharacter}
              </button>
            );
          })}
        </div>

        {selectedId && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-4 text-sm font-bold text-center border ${
                selectedId === current.target.id
                  ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {selectedId === current.target.id
                ? `Bahut Khoob! Missing harf "${current.target.romanName}" (${current.target.arabicCharacter}) hai.`
                : `Koi Baat Nahi! Sahi harf "${current.target.romanName}" (${current.target.arabicCharacter}) hai.`}
            </div>
            <button
              onClick={handleNext}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-3.5 rounded-xl"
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
