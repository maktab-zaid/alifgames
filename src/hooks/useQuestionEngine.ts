import { useCallback, useEffect, useRef, useState } from 'react';
import { playGentleHintTone, playTeachingAudioByKey, stopSpeech } from '../services/voiceService';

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

interface PersistedQState {
  index?: number;
  answers?: Record<number, QuestionAnswerRecord>;
}

function readPersistedState(sessionKey: string | null): PersistedQState | null {
  if (!sessionKey) return null;
  try {
    const raw = sessionStorage.getItem(sessionKey);
    return raw ? (JSON.parse(raw) as PersistedQState) : null;
  } catch {
    return null;
  }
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
    const parsed = readPersistedState(sessionKey);
    if (parsed && typeof parsed.index === 'number' && parsed.index >= 0 && parsed.index < totalQuestions) {
      return parsed.index;
    }
    return 0;
  });

  const [answers, setAnswers] = useState<Record<number, QuestionAnswerRecord>>(() => {
    const parsed = readPersistedState(sessionKey);
    return parsed?.answers || {};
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
    try {
      (document.activeElement as HTMLElement | null)?.blur?.();
    } catch {
      // ignore
    }
    if (!sessionKey) return;
    try {
      sessionStorage.setItem(
        sessionKey,
        JSON.stringify({ index, answers })
      );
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
    return () => {
      clearPendingTimer();
      stopSpeech();
    };
  }, [clearPendingTimer]);

  const advanceOrFinish = useCallback(
    (latestAnswers: Record<number, QuestionAnswerRecord>) => {
      clearPendingTimer();
      stopSpeech();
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
        stopSpeech();
        const firstTry = attempts === 0;
        const alreadyAnswered = Boolean(answers[index]);
        const nextAnswers: Record<number, QuestionAnswerRecord> = alreadyAnswered
          ? answers
          : {
              ...answers,
              [index]: { selectedValue, isCorrect: firstTry },
            };
        if (!alreadyAnswered) {
          setAnswers(nextAnswers);
        }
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

      // Wrong answer: speak gentle retry voice without resetting the 20s timer.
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
    [
      advanceOrFinish,
      answers,
      attempts,
      autoNextEnabled,
      clearPendingTimer,
      index,
      isTransitioning,
      learningMode,
      muted,
      strictMastery,
      volume,
    ]
  );

  const goPrevious = useCallback(() => {
    if (index <= 0) return;
    clearPendingTimer();
    stopSpeech();
    setIsTransitioning(false);
    setFeedback(null);
    setAttempts(0);
    setRevealCorrect(false);
    setIndex((i) => i - 1);
  }, [clearPendingTimer, index]);

  const goNextManual = useCallback(() => {
    stopSpeech();
    advanceOrFinish(answers);
  }, [advanceOrFinish, answers]);

  const resetEngine = useCallback(() => {
    clearPendingTimer();
    stopSpeech();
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
