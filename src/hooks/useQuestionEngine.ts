import { useCallback, useEffect, useRef, useState } from 'react';
import { getOrCreateVisitorId } from '../services/leaderboardService';
import { playGentleHintTone, playTeachingAudioByKey, stopSpeech } from '../services/voiceService';

export interface QuestionAnswerRecord {
  selectedValue: string;
  isCorrect: boolean;
}

const QUESTION_DURATION_SEC = 20;

interface UseQuestionEngineOptions {
  totalQuestions: number;
  storageKey?: string;
  volume?: number;
  muted?: boolean;
  learningMode?: 'kids' | 'standard' | 'advanced';
  strictMastery?: boolean;
  enableTimer?: boolean;
  onFinish: (correctCount: number, incorrectCount: number) => void;
}

interface PersistedQState {
  index?: number;
  answers?: Record<number, QuestionAnswerRecord>;
  startedAt?: number;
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
  enableTimer = true,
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

  const [questionStartedAt, setQuestionStartedAt] = useState<number>(() => {
    const parsed = readPersistedState(sessionKey);
    if (parsed && typeof parsed.startedAt === 'number' && parsed.startedAt > 0) {
      return parsed.startedAt;
    }
    return Date.now();
  });

  const computeRemainingSec = useCallback((startedAtMs: number) => {
    const elapsedSec = Math.floor((Date.now() - startedAtMs) / 1000);
    return Math.max(0, QUESTION_DURATION_SEC - elapsedSec);
  }, []);

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    enableTimer ? computeRemainingSec(questionStartedAt) : QUESTION_DURATION_SEC
  );
  const [isTimedOut, setIsTimedOut] = useState<boolean>(() =>
    enableTimer ? computeRemainingSec(questionStartedAt) <= 0 : false
  );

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
        JSON.stringify({ index, answers, startedAt: questionStartedAt })
      );
    } catch {
      // ignore
    }
  }, [sessionKey, index, answers, questionStartedAt]);

  // Server-verified timer resume across refreshes (prevents timer reset)
  useEffect(() => {
    if (!sessionKey || !enableTimer) return;
    let cancelled = false;
    const guestId = getOrCreateVisitorId();
    void fetch('/api/progress/timer', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionKey, questionIndex: index, guestId }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; remainingSec?: number } | null) => {
        if (cancelled || !data?.ok || typeof data.remainingSec !== 'number') return;
        const clamped = Math.max(0, Math.min(QUESTION_DURATION_SEC, data.remainingSec));
        const alignedStart = Date.now() - (QUESTION_DURATION_SEC - clamped) * 1000;
        setQuestionStartedAt((prev) => Math.min(prev, alignedStart));
        setSecondsLeft((prev) => Math.min(prev, clamped));
        if (clamped <= 0) setIsTimedOut(true);
      })
      .catch(() => {
        // Offline / local fallback already handled by sessionStorage
      });
    return () => {
      cancelled = true;
    };
  }, [sessionKey, index, enableTimer]);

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
      setIsTimedOut(false);

      if (index < totalQuestions - 1) {
        const now = Date.now();
        setQuestionStartedAt(now);
        setSecondsLeft(QUESTION_DURATION_SEC);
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

  // 20-Second Per-Question Countdown (stays on same question on timeout; never resets on re-render or wrong answer)
  useEffect(() => {
    if (!enableTimer || isTransitioning || feedback?.isCorrect || isTimedOut) return;

    const tick = () => {
      const rem = computeRemainingSec(questionStartedAt);
      setSecondsLeft(rem);
      if (rem <= 0) {
        clearPendingTimer();
        stopSpeech();
        setIsTimedOut(true);
        setIsTransitioning(false);
        setRevealCorrect(false);
        setFeedback({
          isCorrect: false,
          message: '⏱️ Time Up (20s)! Upar Retry button dabakar phir koshish karein.',
          selectedValue: '__timeout__',
        });
      }
    };

    tick();
    const interval = window.setInterval(tick, 500);
    return () => window.clearInterval(interval);
  }, [
    enableTimer,
    questionStartedAt,
    isTransitioning,
    feedback?.isCorrect,
    isTimedOut,
    computeRemainingSec,
    clearPendingTimer,
  ]);

  const submitAnswer = useCallback(
    (selectedValue: string, isCorrect: boolean) => {
      if (isTransitioning || isTimedOut || answers[index]?.isCorrect) return;
      clearPendingTimer();

      if (isCorrect) {
        stopSpeech();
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
      isTimedOut,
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
    setIsTimedOut(false);
    setQuestionStartedAt(Date.now());
    setSecondsLeft(QUESTION_DURATION_SEC);
    setIndex((i) => i - 1);
  }, [clearPendingTimer, index]);

  const goNextManual = useCallback(() => {
    stopSpeech();
    advanceOrFinish(answers);
  }, [advanceOrFinish, answers]);

  const retryQuestion = useCallback(() => {
    clearPendingTimer();
    stopSpeech();
    const now = Date.now();
    setIsTimedOut(false);
    setIsTransitioning(false);
    setFeedback(null);
    setRevealCorrect(false);
    setAttempts((a) => a + 1);
    setQuestionStartedAt(now);
    setSecondsLeft(QUESTION_DURATION_SEC);
    if (sessionKey && enableTimer) {
      const guestId = getOrCreateVisitorId();
      void fetch('/api/progress/timer', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionKey, questionIndex: index, guestId, reset: true }),
      }).catch(() => {});
    }
  }, [clearPendingTimer, enableTimer, index, sessionKey]);

  const resetEngine = useCallback(() => {
    clearPendingTimer();
    stopSpeech();
    if (sessionKey) {
      try {
        sessionStorage.removeItem(sessionKey);
      } catch {
        // ignore
      }
      if (enableTimer) {
        const guestId = getOrCreateVisitorId();
        void fetch('/api/progress/timer', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionKey, questionIndex: 0, guestId, reset: true }),
        }).catch(() => {});
      }
    }
    setIndex(0);
    setAnswers({});
    setIsTransitioning(false);
    setFeedback(null);
    setAttempts(0);
    setRevealCorrect(false);
    setIsTimedOut(false);
    setQuestionStartedAt(Date.now());
    setSecondsLeft(QUESTION_DURATION_SEC);
    setCelebrationKey(0);
  }, [clearPendingTimer, enableTimer, sessionKey]);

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
    secondsLeft,
    isTimedOut,
    autoNextEnabled,
    setAutoNextEnabled,
    submitAnswer,
    retryQuestion,
    goPrevious,
    goNextManual,
    resetEngine,
  };
}
