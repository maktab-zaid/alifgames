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
          particleCount: 40,
          spread: 65,
          origin: { y: 0.65 },
          colors: ['#145A42', '#D6AD55', '#22c55e', '#f59e0b', '#ec4899'],
          disableForReducedMotion: true,
        });
      } catch {
        // ignore in headless environment
      }
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [triggerKey, reducedMotion]);

  if (!visible || triggerKey <= 0) return null;

  return (
    <div
      key={triggerKey}
      className="pointer-events-none fixed inset-x-0 top-24 z-50 flex items-center justify-center"
      aria-hidden="true"
    >
      <div className="flex gap-5 text-3xl sm:text-4xl select-none">
        <span className="star-jump-1">⭐</span>
        <span className="star-jump-2">🌟</span>
        <span className="star-jump-3">✨</span>
      </div>
    </div>
  );
};
