import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Info, RotateCcw, Volume2 } from 'lucide-react';
import { GameResultPayload, LearningMode, LevelActivity } from '../../types/qaidah';
import { useQuestionEngine } from '../../hooks/useQuestionEngine';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { playCelebrationChime, playGentleHintTone, playTeachingAudioByKey, stopSpeech } from '../../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface UniversalQuizGameProps {
  levelTitle: string;
  activity: LevelActivity;
  learningMode?: LearningMode;
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (sessionKey: string, correctCount: number, totalCount: number, starsEarned: number) => void;
  onBack: () => void;
}

export const UniversalQuizGame: React.FC<UniversalQuizGameProps> = ({
  levelTitle,
  activity,
  learningMode = 'kids',
  volume,
  muted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(1);
  const resultKey = `uq_${activity.id}`;
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>(resultKey)
  );

  // Matching mode state
  const pairs = useMemo(() => activity.matchingPairs || [], [activity.matchingPairs]);
  const leftPairs = useMemo(() => [...pairs].sort(() => Math.random() - 0.5), [pairs, roundSeed]);
  const rightPairs = useMemo(() => [...pairs].sort(() => Math.random() - 0.5), [pairs, roundSeed]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMatchCount, setWrongMatchCount] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [matchCelebKey, setMatchCelebKey] = useState(0);

  // MCQ / Audio MCQ mode state (expand short pools to 8-question practice rounds)
  const questions = useMemo(() => {
    const base = [...activity.questions];
    if (base.length === 0) return base;
    const expanded: typeof base = [];
    while (expanded.length < Math.max(8, base.length)) {
      const batch = [...base].sort(() => Math.random() - 0.5).map((q) => ({
        ...q,
        options: [...q.options].sort(() => Math.random() - 0.5),
      }));
      expanded.push(...batch);
    }
    return expanded.slice(0, Math.max(8, base.length));
  }, [activity.questions, roundSeed]);

  const engine = useQuestionEngine({
    totalQuestions: Math.max(1, questions.length),
    storageKey: activity.id,
    volume,
    muted,
    learningMode,
    onFinish: (correctCount, incorrectCount) => {
      stopSpeech();
      const total = questions.length;
      const accuracy = Math.round((correctCount / Math.max(1, total)) * 100);
      const stars = calculateStars(accuracy);
      const sessionKey = `${activity.id}_${roundSeed}_${Date.now()}`;
      const payload: GameResultPayload = {
        sessionKey,
        gameId: 'harf_dekho',
        gameName: `${levelTitle} – ${activity.title}`,
        totalQuestions: total,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        accuracy,
        pointsEarned: correctCount * 10,
        starsEarned: stars,
      };
      saveScreenResult(resultKey, payload);
      setResult(payload);
      onComplete(sessionKey, correctCount, total, stars);
    },
  });

  const currentQ = questions[engine.index];

  useEffect(() => {
    if (result) return;
    if (activity.mode === 'matching') {
      playTeachingAudioByKey(`inst_${activity.id}`, { volume, muted });
    } else if (currentQ) {
      playTeachingAudioByKey(currentQ.id, { volume, muted });
    }
    return () => stopSpeech();
  }, [activity.mode, activity.id, engine.index, roundSeed, result, volume, muted]);

  const handleMatchAttempt = (leftId: string, rightId: string) => {
    if (matchedIds.includes(leftId) || matchedIds.includes(rightId)) return;
    if (leftId === rightId) {
      const next = [...matchedIds, leftId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setMatchCelebKey((k) => k + 1);
      playCelebrationChime(volume, muted);
      setMatchFeedback({ ok: true, text: 'MashaAllah! Bahut Khoob! Bilkul Sahi.' });
      if (next.length === pairs.length) {
        const totalAttempts = pairs.length + wrongMatchCount;
        const accuracy = Math.round((pairs.length / Math.max(1, totalAttempts)) * 100);
        const stars = calculateStars(accuracy);
        const sessionKey = `${activity.id}_${roundSeed}_${Date.now()}`;
        const payload: GameResultPayload = {
          sessionKey,
          gameId: 'harf_matching',
          gameName: `${levelTitle} – ${activity.title}`,
          totalQuestions: pairs.length,
          correctAnswers: pairs.length,
          incorrectAnswers: wrongMatchCount,
          accuracy,
          pointsEarned: pairs.length * 10,
          starsEarned: stars,
        };
        setTimeout(() => {
          saveScreenResult(resultKey, payload);
          setResult(payload);
          onComplete(sessionKey, pairs.length, pairs.length, stars);
        }, 900);
      }
    } else {
      setWrongMatchCount((w) => w + 1);
      setSelectedLeft(null);
      playGentleHintTone(volume, muted);
      setMatchFeedback({ ok: false, text: 'Koi Baat Nahi! Dobara Seekhenge.' });
    }
  };

  const handleRetry = () => {
    clearScreenResult(resultKey);
    setRoundSeed((s) => s + 1);
    setResult(null);
    setSelectedLeft(null);
    setMatchedIds([]);
    setWrongMatchCount(0);
    setMatchFeedback(null);
    setMatchCelebKey(0);
    engine.resetEngine();
  };

  if (result) {
    return (
      <GameResultScreen
        result={result}
        nextLabel={nextLabel}
        volume={volume}
        muted={muted}
        onNext={() => {
          clearScreenResult(resultKey);
          onNext?.();
        }}
        onRetry={handleRetry}
        onBackToLevel={() => {
          clearScreenResult(resultKey);
          onBack();
        }}
      />
    );
  }

  if (activity.mode === 'matching') {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <CelebrationOverlay triggerKey={matchCelebKey} reducedMotion={reducedMotion} />
        <button
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="btn-3d inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] px-3.5 py-1.5 rounded-full shadow-md"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Level
        </button>

        <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 shadow-2xl space-y-4">
          <div className="text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D6AD55]">
              {activity.title} ({matchedIds.length}/{pairs.length})
            </span>
            <div className="flex items-center justify-center gap-2 mt-0.5">
              <h2 className="text-base sm:text-lg font-extrabold text-[#103B2E]">{activity.instructions}</h2>
              <button
                type="button"
                onClick={() => playTeachingAudioByKey(`inst_${activity.id}`, { volume, muted })}
                className="w-7 h-7 rounded-full bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] flex items-center justify-center shrink-0"
                title="Suno"
                aria-label="Suno"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 items-start">
            <div className="space-y-2">
              <div className="h-5 flex items-center justify-center text-[11px] font-extrabold text-[#145A42] uppercase whitespace-nowrap">
                Arabic
              </div>
              {leftPairs.map((p) => {
                const done = matchedIds.includes(p.id);
                const sel = selectedLeft === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    draggable={!done}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', p.id);
                      setSelectedLeft(p.id);
                    }}
                    onClick={() => !done && setSelectedLeft(p.id)}
                    disabled={done}
                    className={`w-full h-14 sm:h-16 px-3 rounded-2xl border-2 font-arabic text-2xl sm:text-3xl flex items-center justify-center transition touch-manipulation focus:outline-none ${
                      done
                        ? 'bg-[#E9F5EE] border-[#145A42]/40 text-[#145A42] opacity-70'
                        : sel
                        ? 'bg-[#E9F5EE] border-[#145A42] ring-2 ring-[#D6AD55]'
                        : 'bg-[#F7F9F6] border-slate-200 hover:border-[#145A42]'
                    }`}
                  >
                    {p.arabic}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="h-5 flex items-center justify-center text-[11px] font-extrabold text-[#145A42] uppercase whitespace-nowrap">
                Jawab
              </div>
              {rightPairs.map((p) => {
                const done = matchedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dragged = e.dataTransfer.getData('text/plain');
                      if (dragged) handleMatchAttempt(dragged, p.id);
                    }}
                    onClick={() => selectedLeft && handleMatchAttempt(selectedLeft, p.id)}
                    disabled={done}
                    className={`w-full h-14 sm:h-16 px-3 rounded-2xl border-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition touch-manipulation focus:outline-none ${
                      done
                        ? 'bg-[#E9F5EE] border-[#145A42]/40 text-[#145A42]'
                        : 'bg-white border-slate-200 hover:border-[#D6AD55] text-[#103B2E]'
                    }`}
                  >
                    {done && <CheckCircle2 className="w-4 h-4 text-[#145A42] shrink-0" />}
                    <span className="line-clamp-2 text-center leading-tight">{p.roman}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {matchFeedback && (
            <div
              className={`rounded-2xl p-3.5 text-sm font-bold text-center border ${
                matchFeedback.ok
                  ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                  : 'bg-amber-50 border-amber-300 text-amber-900 animate-gentle-shake'
              }`}
            >
              {matchFeedback.text}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <CelebrationOverlay triggerKey={engine.celebrationKey} reducedMotion={reducedMotion} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              stopSpeech();
              onBack();
            }}
            className="btn-3d inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] px-3.5 py-1.5 rounded-full shadow-md"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Level
          </button>
          {engine.index > 0 && (
            <button
              onClick={engine.goPrevious}
              className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-[#103B2E]"
            >
              ◀ Previous Question
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {engine.isTimedOut && (
            <button
              type="button"
              onClick={engine.retryQuestion}
              className="text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white px-3 py-1 rounded-full border border-rose-300 shadow-sm animate-bounce"
            >
              🔄 Retry
            </button>
          )}
          <span
            className={`text-xs font-extrabold px-2.5 py-1 rounded-full border ${
              engine.secondsLeft <= 5
                ? 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse'
                : 'bg-amber-100 text-amber-900 border-amber-300'
            }`}
          >
            ⏱️ {engine.secondsLeft}s
          </span>
          <span className="text-xs font-extrabold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full">
            Question {engine.index + 1} / {questions.length}
          </span>
        </div>
      </div>

      {currentQ && (
        <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 shadow-2xl space-y-4">
          <div className="text-center">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
              {activity.title}
            </span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#103B2E]">{currentQ.prompt}</h2>
              <button
                type="button"
                onClick={() => playTeachingAudioByKey(currentQ.id, { volume, muted })}
                className="w-8 h-8 rounded-full bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] flex items-center justify-center shrink-0"
                title="Sawal Sunein"
                aria-label="Sawal Sunein"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {currentQ.arabicDisplay && (
            <div dir="rtl" className="bg-white/90 rounded-2xl border-2 border-[#D6AD55]/40 py-3 sm:py-5 px-3 text-center">
              <span className="font-arabic text-3xl sm:text-5xl whitespace-nowrap leading-normal text-[#103B2E]">
                {currentQ.arabicDisplay}
              </span>
            </div>
          )}

          {currentQ.spokenArabic && (
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => playTeachingAudioByKey(currentQ.id, { volume, muted })}
                className="inline-flex items-center gap-2 bg-[#145A42] text-white text-xs font-bold px-4 py-2.5 rounded-xl"
              >
                <Volume2 className="w-4 h-4" /> Suno / Replay Audio
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options.map((opt) => {
              const picked = engine.feedback?.selectedValue === opt.value;
              const right = opt.value === currentQ.correctValue;
              let cls = 'bg-white border-slate-200 hover:border-[#145A42] text-[#103B2E]';
              if (engine.feedback) {
                if (right && (engine.feedback.isCorrect || engine.revealCorrect))
                  cls = 'bg-emerald-100 border-[#145A42] text-[#103B2E] ring-2 ring-emerald-400';
                else if (picked && !engine.feedback.isCorrect)
                  cls = 'bg-amber-100 border-amber-400 text-amber-950 animate-gentle-shake';
                else cls = 'bg-white/95 border-slate-300 text-[#103B2E] opacity-75';
              }

              return (
                <button
                  key={`${engine.index}_${opt.value}`}
                  type="button"
                  disabled={engine.isTransitioning}
                  onClick={() => engine.submitAnswer(opt.value, opt.value === currentQ.correctValue)}
                  className={`py-4 px-5 rounded-2xl border-2 font-bold transition focus:outline-none ${
                    opt.isArabic ? 'font-arabic text-3xl' : 'text-base'
                  } ${cls}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {engine.feedback && (
            <div
              className={`rounded-2xl p-4 text-sm font-bold text-center border flex items-center justify-center gap-2 ${
                engine.feedback.isCorrect
                  ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {!engine.feedback.isCorrect && <Info className="w-4 h-4 shrink-0 text-amber-600" />}
              <span>
                {engine.feedback.message}
                {(engine.feedback.isCorrect || engine.revealCorrect) && currentQ.explanation
                  ? ` — ${currentQ.explanation}`
                  : ''}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
