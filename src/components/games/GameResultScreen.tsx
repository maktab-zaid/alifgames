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
    <div className="max-w-xl mx-auto card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] shadow-2xl p-6 md:p-8 text-center animate-pop">
      <div className="w-16 h-16 rounded-2xl bg-[#E9F5EE] border border-[#145A42]/20 flex items-center justify-center mx-auto mb-4">
        <Award className="w-8 h-8 text-[#145A42]" />
      </div>

      <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
        Stage Complete
      </span>
      <h2 className="text-2xl font-extrabold text-[#103B2E] mt-1">{result.gameName}</h2>

      <div className="my-4 text-5xl tracking-widest drop-shadow-sm">
        {result.starsEarned > 0 ? '⭐'.repeat(result.starsEarned) : '📖'}
      </div>
      <p className="text-sm font-bold text-[#145A42] mb-6">{starMessage}</p>

      <div className="grid grid-cols-2 gap-3 text-left mb-6">
        <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
          <div className="text-xs text-slate-500">Total Questions</div>
          <div className="text-xl font-extrabold text-[#103B2E]">{result.totalQuestions}</div>
        </div>
        <div className="bg-[#F7F9F6] rounded-2xl p-3.5 border border-slate-200">
          <div className="text-xs text-slate-500">Accuracy</div>
          <div className="text-xl font-extrabold text-[#145A42]">{result.accuracy}%</div>
        </div>
        <div className="bg-[#E9F5EE] rounded-2xl p-3.5 border border-[#145A42]/20">
          <div className="flex items-center gap-1 text-xs text-[#145A42] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Correct Answers
          </div>
          <div className="text-xl font-extrabold text-[#103B2E]">{result.correctAnswers}</div>
        </div>
        <div className="bg-amber-50 rounded-2xl p-3.5 border border-amber-200">
          <div className="flex items-center gap-1 text-xs text-amber-800 font-semibold">
            <XCircle className="w-3.5 h-3.5" /> Incorrect Answers
          </div>
          <div className="text-xl font-extrabold text-amber-900">{result.incorrectAnswers}</div>
        </div>
      </div>

      <div className="bg-[#103B2E] text-white rounded-2xl p-4 mb-6 flex items-center justify-between">
        <span className="text-sm font-semibold">Points Earned</span>
        <span className="text-xl font-extrabold text-[#D6AD55]">+{result.pointsEarned} pts</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {onNext && (
          <button
            onClick={onNext}
            className="flex-1 relative inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#145A42] to-emerald-600 hover:from-[#103B2E] hover:to-[#145A42] text-white font-extrabold py-4 px-5 rounded-2xl transition shadow-xl ring-4 ring-[#D6AD55]/80 animate-next-wiggle"
          >
            <span className="animate-hand-point text-2xl" aria-hidden="true">👆</span>
            <span className="text-base">{nextLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
        <button
          onClick={onRetry}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#103B2E] border border-[#145A42]/20 font-bold py-3.5 rounded-xl transition"
        >
          <RotateCcw className="w-4 h-4" /> Play Again
        </button>
      </div>

      <button
        onClick={onBackToLevel}
        className="mt-4 text-xs font-bold text-slate-500 hover:text-[#145A42] underline"
      >
        Level Menu
      </button>
    </div>
  );
};
