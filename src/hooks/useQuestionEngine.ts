import { useCallback, useEffect, useRef, useState } from 'react';
import { playCelebrationChime, playGentleHintTone } from '../services/voiceService';

export interface QuestionAnswerRecord {
  selectedValue: string;
  isCorrect: boolean;
}

interface UseQuestionEngineOptions {
  totalQuestions: number;
  storageKey?: string;
  volume?: number;
  muted?: boolean;
  learningMode?: 'kids' | 'standard' | 'advanced';
  onFinish: (correctCount: number, incorrectCount: number) => void;
}

export function useQuestionEngine({
  totalQuestions,
  storageKey,
  volume = 0.85,
  muted = false,
  learningMode = 'kids',
  onFinish,
}: UseQuestionEngineOptions) {
  const sessionKey = storageKey ? `qq_qstate_${storageKey}` : null;

  const [index, setIndex] = useState<number>(() => {
    if (!sessionKey) return 0;
    try {
      const raw = sessionStorage.getItem(sessionKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { index?: number };
        if (typeof parsed.index === 'number' && parsed.index >= 0 && parsed.index < totalQuestions) {
          return parsed.index;
        }
      }
    } catch {
      // ignore
    }
    return 0;
  });

  const [answers, setAnswers] = useState<Record<number, QuestionAnswerRecord>>(() => {
    if (!sessionKey) return {};
    try {
      const raw = sessionStorage.getItem(sessionKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { answers?: Record<number, QuestionAnswerRecord> };
        if (parsed.answers) return parsed.answers;
      }
    } catch {
      // ignore
    }
    return {};
  });

  const [autoNextEnabled, setAutoNextEnabled] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    message: string;
    selectedValue: string;
  } | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Clear browser focus on question change so previous option never stays highlighted
    try {
      (document.activeElement as HTMLElement | null)?.blur?.();
    } catch {
      // ignore
    }
    if (!sessionKey) return;
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ index, answers }));
    } catch {
      // ignore
    }
  }, [sessionKey, index, answers]);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimer();
  }, [clearPendingTimer]);

  const advanceOrFinish = useCallback(
    (latestAnswers: Record<number, QuestionAnswerRecord>) => {
      clearPendingTimer();
      setIsTransitioning(false);
      setFeedback(null);

      if (index < totalQuestions - 1) {
        setIndex((i) => i + 1);
      } else {
        if (sessionKey) {
          try {
            sessionStorage.removeItem(sessionKey);
          } catch {
            // ignore
          }
        }
        const vals = Object.values(latestAnswers);
        const correct = vals.filter((a) => a.isCorrect).length;
        const incorrect = totalQuestions - correct;
        onFinish(correct, incorrect);
      }
    },
    [clearPendingTimer, index, onFinish, sessionKey, totalQuestions]
  );

  const submitAnswer = useCallback(
    (selectedValue: string, isCorrect: boolean) => {
      if (isTransitioning) return;
      clearPendingTimer();

      const nextAnswers: Record<number, QuestionAnswerRecord> = {
        ...answers,
        [index]: { selectedValue, isCorrect },
      };
      setAnswers(nextAnswers);
      setIsTransitioning(true);

      if (isCorrect) {
        setCelebrationKey((k) => k + 1);
        playCelebrationChime(volume, muted);
        setFeedback({
          isCorrect: true,
          message: 'Bilkul Sahi! ⭐',
          selectedValue,
        });
      } else {
        playGentleHintTone(volume, muted);
        setFeedback({
          isCorrect: false,
          message: 'Koi Baat Nahi! Dobara Seekhenge.',
          selectedValue,
        });
      }

      if (autoNextEnabled) {
        const paceOffset =
          learningMode === 'kids' ? 350 : learningMode === 'advanced' ? -250 : 0;
        const delayMs = Math.max(450, (isCorrect ? 900 : 1400) + paceOffset);
        timerRef.current = window.setTimeout(() => {
          advanceOrFinish(nextAnswers);
        }, delayMs);
      } else {
        setIsTransitioning(false);
      }
    },
    [advanceOrFinish, answers, autoNextEnabled, clearPendingTimer, index, isTransitioning, learningMode, muted, volume]
  );

  const goPrevious = useCallback(() => {
    if (index <= 0) return;
    clearPendingTimer();
    setIsTransitioning(false);
    setFeedback(null);
    setIndex((i) => i - 1);
  }, [clearPendingTimer, index]);

  const goNextManual = useCallback(() => {
    advanceOrFinish(answers);
  }, [advanceOrFinish, answers]);

  const resetEngine = useCallback(() => {
    clearPendingTimer();
    if (sessionKey) {
      try {
        sessionStorage.removeItem(sessionKey);
      } catch {
        // ignore
      }
    }
    setIndex(0);
    setAnswers({});
    setIsTransitioning(false);
    setFeedback(null);
    setCelebrationKey(0);
  }, [clearPendingTimer, sessionKey]);

  const currentPreviousRecord = answers[index] || null;
  const correctSoFar = Object.values(answers).filter((a) => a.isCorrect).length;

  return {
    index,
    answers,
    currentPreviousRecord,
    correctSoFar,
    isTransitioning,
    feedback,
    celebrationKey,
    autoNextEnabled,
    setAutoNextEnabled,
    submitAnswer,
    goPrevious,
    goNextManual,
    resetEngine,
  };
}
