import React, { useEffect } from 'react';
import { Award, RotateCcw, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { GameResultPayload } from '../../types/qaidah';
import { playTeachingAudioByKey } from '../../services/voiceService';

interface GameResultScreenProps {
  result: GameResultPayload;
  nextLabel?: string;
  volume?: number;
  muted?: boolean;
  onNext?: () => void;
  onRetry: () => void;
  onBackToLevel: () => void;
}

export function calculateStars(accuracy: number): number {
  if (accuracy >= 90) return 3;
  if (accuracy >= 80) return 2;
  if (accuracy >= 60) return 1;
  return 0;
}

export const GameResultScreen: React.FC<GameResultScreenProps> = ({
  result,
  nextLabel = 'Next Game',
  volume = 0.85,
  muted = false,
  onNext,
  onRetry,
  onBackToLevel,
}) => {
  useEffect(() => {
    playTeachingAudioByKey('voice_alhamdulillah_next_game', { volume, muted });
  }, []);
  const starMessage =
    result.starsEarned === 3
      ? 'Mumtaz! 3 Stars (90–100%)'
      : result.starsEarned === 2
      ? 'Bahut Khoob! 2 Stars (80–89%)'
      : result.starsEarned === 1
      ? 'Acchi Koshish! 1 Star (60–79%)'
      : 'Practice Recommended (Below 60%)';

  return (
    <div className="max-w-lg mx-auto card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] shadow-2xl p-4 sm:p-5 text-center animate-pop space-y-3">
      <div className="flex items-center justify-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-[#E9F5EE] border border-[#145A42]/20 flex items-center justify-center shrink-0">
          <Award className="w-4 h-4 text-[#145A42]" />
        </span>
        <div className="text-left">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#D6AD55] leading-none">
            Stage Complete
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#103B2E] leading-tight">
            {result.gameName}
          </h2>
        </div>
      </div>

      <div>
        <div className="text-3xl sm:text-4xl tracking-widest drop-shadow-sm leading-none">
          {result.starsEarned > 0 ? '⭐'.repeat(result.starsEarned) : '📖'}
        </div>
        <p className="text-xs font-bold text-[#145A42] mt-1">{starMessage}</p>
      </div>

      {/* Compact 3-Column Stats Strip */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-white/90 rounded-xl p-2 border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold">Score</div>
          <div className="text-sm sm:text-base font-extrabold text-[#103B2E]">
            {result.correctAnswers}/{result.totalQuestions}
          </div>
          <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1.5">
            <span className="text-emerald-700 inline-flex items-center gap-0.5">
              <CheckCircle2 className="w-3 h-3" /> {result.correctAnswers}
            </span>
            <span className="text-amber-700 inline-flex items-center gap-0.5">
              <XCircle className="w-3 h-3" /> {result.incorrectAnswers}
            </span>
          </div>
        </div>
        <div className="bg-white/90 rounded-xl p-2 border border-slate-200 flex flex-col justify-center">
          <div className="text-[10px] text-slate-500 font-semibold">Accuracy</div>
          <div className="text-base sm:text-lg font-extrabold text-[#145A42]">{result.accuracy}%</div>
        </div>
        <div className="bg-[#103B2E] text-white rounded-xl p-2 flex flex-col justify-center">
          <div className="text-[10px] text-emerald-100 font-semibold">Points</div>
          <div className="text-base sm:text-lg font-extrabold text-[#D6AD55]">+{result.pointsEarned}</div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        {onNext && (
          <button
            onClick={onNext}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#145A42] to-emerald-600 hover:from-[#103B2E] hover:to-[#145A42] text-white font-extrabold py-2.5 px-3 rounded-xl transition shadow-lg ring-2 ring-[#D6AD55]/80 animate-next-wiggle text-xs sm:text-sm"
          >
            <span className="animate-hand-point text-lg" aria-hidden="true">👆</span>
            <span>{nextLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        )}
        <button
          onClick={onRetry}
          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#E9F5EE] text-[#103B2E] border border-[#145A42]/25 font-bold py-2.5 px-3 rounded-xl transition text-xs sm:text-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Play Again
        </button>
      </div>

      <button
        onClick={onBackToLevel}
        className="text-xs font-bold text-slate-600 hover:text-[#145A42] underline"
      >
        Level Menu
      </button>
    </div>
  );
};
