import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';

interface CelebrationOverlayProps {
  /** Increment this number each time a correct answer occurs */
  triggerKey: number;
  message?: string;
  reducedMotion?: boolean;
}

/**
 * Lightweight birthday-style Stars + Confetti celebration.
 * Shows only jumping stars & confetti and disappears immediately (~700ms).
 */
export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  triggerKey,
  reducedMotion = false,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (triggerKey <= 0) return;

    setVisible(true);
    if (!reducedMotion) {
      try {
        confetti({
          particleCount: 18,
          spread: 45,
          origin: { x: 0.88, y: 0.88 },
          colors: ['#145A42', '#D6AD55', '#22c55e', '#f59e0b', '#ec4899'],
          disableForReducedMotion: true,
        });
      } catch {
        // ignore in headless environment
      }
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [triggerKey, reducedMotion]);

  if (!visible || triggerKey <= 0) return null;

  return (
    <div
      key={triggerKey}
      className="pointer-events-none fixed bottom-4 right-4 z-40 flex items-center justify-end"
      aria-hidden="true"
    >
      <div className="flex gap-2.5 text-2xl sm:text-3xl select-none bg-white/85 backdrop-blur-sm border border-[#D6AD55]/50 rounded-full px-3.5 py-1.5 shadow-md">
        <span className="star-jump-1">⭐</span>
        <span className="star-jump-2">🌟</span>
        <span className="star-jump-3">✨</span>
      </div>
    </div>
  );
};
