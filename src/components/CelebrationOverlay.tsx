import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Sparkles } from 'lucide-react';

interface CelebrationOverlayProps {
  /** Increment this number each time a correct answer occurs */
  triggerKey: number;
  message?: string;
  reducedMotion?: boolean;
}

/**
 * Birthday-style lightweight celebration animation (~900ms).
 * Non-blocking (pointer-events-none) so Auto Next is never delayed.
 */
export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  triggerKey,
  message = 'MashaAllah! Bahut Khoob! Bilkul Sahi.',
  reducedMotion = false,
}) => {
  useEffect(() => {
    if (triggerKey <= 0 || reducedMotion) return;
    try {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#145A42', '#D6AD55', '#22c55e', '#f59e0b', '#ec4899'],
        disableForReducedMotion: true,
      });
    } catch {
      // ignore if canvas-confetti fails in headless environment
    }
  }, [triggerKey, reducedMotion]);

  if (triggerKey <= 0) return null;

  return (
    <div
      key={triggerKey}
      className="pointer-events-none fixed inset-x-0 top-20 z-40 flex flex-col items-center justify-center px-4"
    >
      <div className="bg-white/95 border-2 border-[#D6AD55] shadow-xl rounded-2xl px-5 py-3 flex items-center gap-3 animate-pop">
        <div className="w-10 h-10 rounded-xl bg-[#E9F5EE] flex items-center justify-center text-[#145A42] animate-bounce">
          <Trophy className="w-5 h-5 text-[#D6AD55]" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-[#103B2E] flex items-center gap-1.5">
            <span>{message}</span>
            <Sparkles className="w-4 h-4 text-[#D6AD55]" />
          </div>
          <div className="text-xs font-bold text-[#145A42]">+10 Points ⭐</div>
        </div>
      </div>

      {!reducedMotion && (
        <div className="flex gap-6 mt-2 text-xl select-none">
          <span className="star-jump-1">⭐</span>
          <span className="star-jump-2">🌟</span>
          <span className="star-jump-3">✨</span>
        </div>
      )}
    </div>
  );
};
