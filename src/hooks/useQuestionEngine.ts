import { useCallback, useEffect, useRef, useState } from 'react';
import { playCelebrationChime, playGentleHintTone } from '../services/voiceService';

export interface QuestionAnswerRecord {
  selectedValue: string;
  isCorrect: boolean;
}

interface UseQuestionEngineOptions {
  totalQuestions: number;
  volume?: number;
  muted?: boolean;
  onFinish: (correctCount: number, incorrectCount: number) => void;
}

export function useQuestionEngine({
  totalQuestions,
  volume = 0.85,
  muted = false,
  onFinish,
}: UseQuestionEngineOptions) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, QuestionAnswerRecord>>({});
  const [autoNextEnabled, setAutoNextEnabled] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    message: string;
    selectedValue: string;
  } | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const timerRef = useRef<number | null>(null);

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
        const vals = Object.values(latestAnswers);
        const correct = vals.filter((a) => a.isCorrect).length;
        const incorrect = totalQuestions - correct;
        onFinish(correct, incorrect);
      }
    },
    [clearPendingTimer, index, onFinish, totalQuestions]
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
          message: 'MashaAllah! Bahut Khoob! Bilkul Sahi.',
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
        const delayMs = isCorrect ? 1000 : 1500;
        timerRef.current = window.setTimeout(() => {
          advanceOrFinish(nextAnswers);
        }, delayMs);
      } else {
        setIsTransitioning(false);
      }
    },
    [advanceOrFinish, answers, autoNextEnabled, clearPendingTimer, index, isTransitioning, muted, volume]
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
    setIndex(0);
    setAnswers({});
    setIsTransitioning(false);
    setFeedback(null);
    setCelebrationKey(0);
  }, [clearPendingTimer]);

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
