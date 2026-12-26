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
    <div className="max-w-lg mx-auto card-3d-royal text-white rounded-3xl p-4 sm:p-5 text-center animate-pop space-y-3">
      <div className="flex items-center justify-center gap-2">
        <span className="w-9 h-9 rounded-2xl tile-3d-purple flex items-center justify-center shrink-0">
          <Award className="w-5 h-5 text-amber-200" />
        </span>
        <div className="text-left">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 leading-none">
            Stage Complete ✨
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-white leading-tight drop-shadow">
            {result.gameName}
          </h2>
        </div>
      </div>

      <div className="tile-3d-purple rounded-2xl py-2 px-3 inline-flex flex-col items-center">
        <div className="text-3xl sm:text-4xl tracking-widest drop-shadow leading-none">
          {result.starsEarned > 0 ? '⭐'.repeat(result.starsEarned) : '📖'}
        </div>
        <p className="text-xs font-extrabold text-amber-200 mt-1">{starMessage}</p>
      </div>

      {/* Sample-Inspired 3D Glossy Stat Tiles */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="tile-3d-blue rounded-2xl p-2 text-white">
          <div className="text-[10px] text-sky-100 font-bold uppercase">Score</div>
          <div className="text-base sm:text-lg font-extrabold leading-tight">
            {result.correctAnswers}/{result.totalQuestions}
          </div>
          <div className="text-[10px] text-sky-100 flex items-center justify-center gap-1.5 mt-0.5">
            <span className="inline-flex items-center gap-0.5 font-bold">
              <CheckCircle2 className="w-3 h-3" /> {result.correctAnswers}
            </span>
            <span className="inline-flex items-center gap-0.5 font-bold">
              <XCircle className="w-3 h-3" /> {result.incorrectAnswers}
            </span>
          </div>
        </div>
        <div className="tile-3d-teal rounded-2xl p-2 text-white flex flex-col justify-center">
          <div className="text-[10px] text-emerald-100 font-bold uppercase">Accuracy</div>
          <div className="text-lg sm:text-xl font-extrabold leading-tight">{result.accuracy}%</div>
        </div>
        <div className="tile-3d-amber rounded-2xl p-2 text-white flex flex-col justify-center">
          <div className="text-[10px] text-amber-100 font-bold uppercase">Points</div>
          <div className="text-lg sm:text-xl font-extrabold leading-tight">+{result.pointsEarned}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        {onNext ? (
          <button
            onClick={onNext}
            className="btn-3d inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        ) : (
          <button
            onClick={onBackToLevel}
            className="btn-3d inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-sky-400 to-blue-600 border border-sky-200 border-b-blue-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm"
          >
            <span>Level Menu</span>
          </button>
        )}
        <button
          onClick={onRetry}
          className="btn-3d inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-amber-300 to-amber-500 border border-amber-100 border-b-amber-800 text-[#103B2E] font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" /> Play Again
        </button>
      </div>

      {onNext && (
        <button
          onClick={onBackToLevel}
          className="text-xs font-bold text-sky-200 hover:text-white underline"
        >
          Level Menu
        </button>
      )}
    </div>
  );
};
