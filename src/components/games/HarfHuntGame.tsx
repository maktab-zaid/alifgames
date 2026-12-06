import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Timer } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';

interface HarfHuntGameProps {
  letters: QaidahLetter[];
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_ROUNDS = 10;

export const HarfHuntGame: React.FC<HarfHuntGameProps> = ({
  letters,
  onComplete,
  onBack,
}) => {
  const [gridSize, setGridSize] = useState<4 | 6 | 9 | 12>(6);
  const [useTimer, setUseTimer] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [roundSeed, setRoundSeed] = useState(1);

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

  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [hintMsg, setHintMsg] = useState('');
  const [result, setResult] = useState<GameResultPayload | null>(null);

  const current = rounds[index];

  const finishGame = (finalCorrect: number, finalWrong: number) => {
    const accuracy = Math.round((finalCorrect / TOTAL_ROUNDS) * 100);
    const payload: GameResultPayload = {
      sessionKey: `harf_hunt_${roundSeed}_${Date.now()}`,
      gameId: 'harf_hunt',
      gameName: 'GAME 05 – Harf Hunt',
      totalQuestions: TOTAL_ROUNDS,
      correctAnswers: finalCorrect,
      incorrectAnswers: finalWrong,
      accuracy,
      pointsEarned: finalCorrect * 10,
      starsEarned: calculateStars(accuracy),
    };
    setResult(payload);
    onComplete(payload);
  };

  useEffect(() => {
    if (!useTimer || result) return;
    if (secondsLeft <= 0) {
      finishGame(correctCount, wrongCount);
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [useTimer, secondsLeft, result]);

  const handlePick = (picked: QaidahLetter) => {
    if (!current || result) return;
    if (picked.id === current.target.id) {
      const nextCorrect = correctCount + 1;
      setCorrectCount(nextCorrect);
      setHintMsg('');
      if (index < rounds.length - 1) {
        setIndex((i) => i + 1);
      } else {
        finishGame(nextCorrect, wrongCount);
      }
    } else {
      setWrongCount((w) => w + 1);
      setHintMsg(
        `Hint: "${current.target.romanName}" dhoondh rahe hain — ${
          current.target.visualHint || 'Dhyan se dekhein!'
        }`
      );
    }
  };

  const handleRetry = (nextSize = gridSize) => {
    setGridSize(nextSize);
    setRoundSeed((s) => s + 1);
    setIndex(0);
    setCorrectCount(0);
    setWrongCount(0);
    setSecondsLeft(45);
    setHintMsg('');
    setResult(null);
  };

  if (result) {
    return (
      <GameResultScreen
        result={result}
        onRetry={() => handleRetry(gridSize)}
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

      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            GAME 05 – HARF HUNT
          </span>
          <span className="text-xs font-extrabold text-[#145A42]">
            Round {index + 1} / {rounds.length}
          </span>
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
          {current.grid.map((cell) => (
            <button
              key={cell.id}
              onClick={() => handlePick(cell)}
              className="py-5 sm:py-6 rounded-2xl border-2 border-slate-200 hover:border-[#145A42] bg-[#F7F9F6] hover:bg-[#E9F5EE] font-arabic text-4xl text-[#103B2E] transition active:scale-95 touch-manipulation"
            >
              {cell.arabicCharacter}
            </button>
          ))}
        </div>

        {hintMsg && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-semibold rounded-2xl p-3.5 text-center">
            {hintMsg}
          </div>
        )}
      </div>
    </div>
  );
};
