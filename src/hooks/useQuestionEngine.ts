import { useCallback, useEffect, useRef, useState } from 'react';
import { playGentleHintTone, playTeachingAudioByKey } from '../services/voiceService';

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
  strictMastery?: boolean;
  onFinish: (correctCount: number, incorrectCount: number) => void;
}

export function useQuestionEngine({
  totalQuestions,
  storageKey,
  volume = 0.85,
  muted = false,
  learningMode = 'kids',
  strictMastery = true,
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
  const [attempts, setAttempts] = useState(0);
  const [revealCorrect, setRevealCorrect] = useState(false);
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
      setAttempts(0);
      setRevealCorrect(false);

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

      if (isCorrect) {
        const firstTry = attempts === 0;
        const nextAnswers: Record<number, QuestionAnswerRecord> = {
          ...answers,
          [index]: { selectedValue, isCorrect: firstTry },
        };
        setAnswers(nextAnswers);
        setIsTransitioning(true);
        setRevealCorrect(true);
        setCelebrationKey((k) => k + 1);
        setFeedback({
          isCorrect: true,
          message: firstTry ? 'Bilkul Sahi! ⭐' : 'Sahi! (Retry par 0 points)',
          selectedValue,
        });

        if (autoNextEnabled) {
          const paceOffset =
            learningMode === 'kids' ? 350 : learningMode === 'advanced' ? -250 : 0;
          const delayMs = Math.max(450, 900 + paceOffset);
          timerRef.current = window.setTimeout(() => {
            advanceOrFinish(nextAnswers);
          }, delayMs);
        } else {
          setIsTransitioning(false);
        }
        return;
      }

      // Wrong answer: speak gentle retry voice.
      // In strictMastery mode, stay on the same question until the child answers correctly!
      playTeachingAudioByKey('voice_wrong_gentle', { volume, muted }).then((res) => {
        if (res.source !== 'recorded_audio') {
          playGentleHintTone(volume, muted);
        }
      });

      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setIsTransitioning(true);

      if (strictMastery || nextAttempts < 3) {
        setRevealCorrect(false);
        setFeedback({
          isCorrect: false,
          message: strictMastery
            ? `Galat! Dobara koshish karein (Try #${nextAttempts})`
            : `Koi baat nahi, dobara koshish karein! (${nextAttempts}/3)`,
          selectedValue,
        });
        timerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
          setFeedback(null);
        }, 950);
        return;
      }

      // 3rd wrong attempt: show correct answer, award 0 points, and advance
      const nextAnswers: Record<number, QuestionAnswerRecord> = {
        ...answers,
        [index]: { selectedValue, isCorrect: false },
      };
      setAnswers(nextAnswers);
      setRevealCorrect(true);
      setFeedback({
        isCorrect: false,
        message: 'Koi baat nahi! Sahi jawab dekhein aur aage badhein.',
        selectedValue,
      });

      if (autoNextEnabled) {
        const paceOffset =
          learningMode === 'kids' ? 350 : learningMode === 'advanced' ? -250 : 0;
        const delayMs = Math.max(800, 1500 + paceOffset);
        timerRef.current = window.setTimeout(() => {
          advanceOrFinish(nextAnswers);
        }, delayMs);
      } else {
        setIsTransitioning(false);
      }
    },
    [advanceOrFinish, answers, attempts, autoNextEnabled, clearPendingTimer, index, isTransitioning, learningMode, muted, strictMastery, volume]
  );

  const goPrevious = useCallback(() => {
    if (index <= 0) return;
    clearPendingTimer();
    setIsTransitioning(false);
    setFeedback(null);
    setAttempts(0);
    setRevealCorrect(false);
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
    setAttempts(0);
    setRevealCorrect(false);
    setCelebrationKey(0);
  }, [clearPendingTimer, sessionKey]);

  const currentPreviousRecord = answers[index] || null;
  const correctSoFar = Object.values(answers).filter((a) => a.isCorrect).length;

  return {
    index,
    answers,
    attempts,
    revealCorrect,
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
