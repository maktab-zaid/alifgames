import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Heart, Play, RotateCcw, Star, Volume2 } from 'lucide-react';
import { GameResultPayload, LearningMode, QaidahLetter } from '../../types/qaidah';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { speakLetterTeachingAudio, stopSpeech } from '../../services/voiceService';

interface HarfRunnerGameProps {
  letters: QaidahLetter[];
  learningMode: LearningMode;
  studentId: string;
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

interface RunnerItem {
  uid: number;
  letter: QaidahLetter;
  lane: 0 | 1 | 2;
  xPct: number;
  collected: boolean;
}

const TARGETS_PER_STAGE = 5;
const MAX_LIVES = 3;

const STAGE_CONFIGS: Array<{
  stage: number;
  title: string;
  subtitle: string;
  poolIds: string[];
  speed: number;
}> = [
  { stage: 1, title: 'Stage 1: Alif (ا)', subtitle: 'Sirf Alif ko pehchanein aur collect karein', poolIds: ['alif', 'baa', 'taa'], speed: 0.42 },
  { stage: 2, title: 'Stage 2: Baa (ب)', subtitle: 'Neeche 1 nuqte wala Baa dhoondhein', poolIds: ['baa', 'alif', 'taa', 'saa'], speed: 0.45 },
  { stage: 3, title: 'Stage 3: Taa (ت)', subtitle: 'Upar 2 nuqte wala Taa collect karein', poolIds: ['taa', 'baa', 'saa', 'noon'], speed: 0.47 },
  { stage: 4, title: 'Stage 4: Saa (ث)', subtitle: 'Upar 3 nuqte wala Saa collect karein', poolIds: ['saa', 'taa', 'baa', 'sheen'], speed: 0.48 },
  { stage: 5, title: 'Stage 5: Alif se Saa Mix', subtitle: 'Pehle 4 Huruf (ا ب ت ث) ki mix practice', poolIds: ['alif', 'baa', 'taa', 'saa'], speed: 0.5 },
  { stage: 6, title: 'Stage 6: Jeem, Haa, Khaa', subtitle: 'Ek jaise dikhne wale Huruf (ج ح خ)', poolIds: ['jeem', 'haa', 'khaa', 'baa', 'taa'], speed: 0.52 },
  { stage: 7, title: 'Stage 7: Daal se Sheen', subtitle: 'د ذ ر ز س ش ki pehchan', poolIds: ['daal', 'zaal', 'raa', 'zaa', 'seen', 'sheen'], speed: 0.54 },
  { stage: 8, title: 'Stage 8: Full Huruf Mix', subtitle: 'Tamam Huruf-e-Tahajji ka challenge!', poolIds: [], speed: 0.56 },
];

export const HarfRunnerGame: React.FC<HarfRunnerGameProps> = ({
  letters,
  learningMode,
  studentId,
  volume,
  muted,
  reducedMotion,
  onComplete,
  onBack,
}) => {
  const stageStorageKey = `qq_harf_runner_stage_${studentId}_${learningMode}`;
  const [stageNum, setStageNum] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(stageStorageKey) || '1');
      return saved >= 1 && saved <= STAGE_CONFIGS.length ? saved : 1;
    } catch {
      return 1;
    }
  });

  const [runnerLane, setRunnerLane] = useState<0 | 1 | 2>(1);
  const [items, setItems] = useState<RunnerItem[]>([]);
  const [targetIdx, setTargetIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [stageSummary, setStageSummary] = useState<{
    passed: boolean;
    correct: number;
    wrong: number;
    score: number;
    accuracy: number;
  } | null>(null);

  const laneRef = useRef<0 | 1 | 2>(1);
  const targetIdxRef = useRef(0);
  const correctRef = useRef(0);
  const wrongRef = useRef(0);
  const scoreRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const uidRef = useRef(1);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    laneRef.current = runnerLane;
  }, [runnerLane]);

  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);
  const stageCfg = STAGE_CONFIGS[(stageNum - 1) % STAGE_CONFIGS.length];

  const stagePool = useMemo(() => {
    if (stageCfg.poolIds.length === 0) return activeLetters;
    const filtered = activeLetters.filter((l) => stageCfg.poolIds.includes(l.id));
    return filtered.length > 0 ? filtered : activeLetters;
  }, [activeLetters, stageCfg]);

  const targetSequence = useMemo(() => {
    if (stagePool.length === 0) return [];
    const primary = stagePool[0];
    if (stageNum <= 4) {
      return Array.from({ length: TARGETS_PER_STAGE }, () => primary);
    }
    return Array.from(
      { length: TARGETS_PER_STAGE },
      (_, i) => stagePool[i % stagePool.length]
    );
  }, [stagePool, stageNum]);

  const currentTarget = targetSequence[targetIdx] || stagePool[0];

  const resetStageState = (nextStage: number) => {
    stopSpeech();
    setStageNum(nextStage);
    try {
      localStorage.setItem(stageStorageKey, String(nextStage));
    } catch {
      // ignore
    }
    setRunnerLane(1);
    laneRef.current = 1;
    setTargetIdx(0);
    targetIdxRef.current = 0;
    setCorrectCount(0);
    correctRef.current = 0;
    setWrongCount(0);
    wrongRef.current = 0;
    setScore(0);
    scoreRef.current = 0;
    setLives(MAX_LIVES);
    livesRef.current = MAX_LIVES;
    setFeedback(null);
    setStageSummary(null);
    setItems([]);
  };

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  // Keyboard controls for desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stageSummary) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setRunnerLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setRunnerLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stageSummary]);

  const finishStage = (passed: boolean) => {
    stopSpeech();
    const c = correctRef.current;
    const w = wrongRef.current;
    const s = scoreRef.current;
    const acc = Math.round((c / Math.max(1, c + w)) * 100);
    setStageSummary({ passed, correct: c, wrong: w, score: s, accuracy: acc });

    if (c > 0) {
      onComplete({
        sessionKey: `harf_runner_s${stageNum}_${Date.now()}`,
        gameId: 'harf_runner',
        gameName: `Harf Runner – Stage ${stageNum}`,
        totalQuestions: TARGETS_PER_STAGE,
        correctAnswers: c,
        incorrectAnswers: w,
        accuracy: acc,
        pointsEarned: s,
        starsEarned: passed ? (acc >= 90 ? 3 : acc >= 75 ? 2 : 1) : 0,
      });
    }
  };

  // Runner game loop
  useEffect(() => {
    if (stageSummary || !currentTarget || stagePool.length === 0) return;

    const makeWaveItem = (xPct: number, forceTarget: boolean, avoidLane?: 0 | 1 | 2): RunnerItem => {
      const targetObj = targetSequence[targetIdxRef.current] || stagePool[0];
      const distractors = stagePool.filter((l) => l.id !== targetObj.id);
      const letter =
        forceTarget || distractors.length === 0
          ? targetObj
          : distractors[Math.floor(Math.random() * distractors.length)];
      const lanes: Array<0 | 1 | 2> = [0, 1, 2].filter((ln) => ln !== avoidLane) as Array<0 | 1 | 2>;
      const lane = lanes[Math.floor(Math.random() * lanes.length)] ?? 1;
      return {
        uid: uidRef.current++,
        letter,
        lane,
        xPct,
        collected: false,
      };
    };

    // Seed initial spaced letters ahead of runner
    setItems([
      makeWaveItem(62, true),
      makeWaveItem(88, false),
      makeWaveItem(114, true),
    ]);

    const timer = window.setInterval(() => {
      setItems((prev) => {
        const targetObj = targetSequence[targetIdxRef.current] || stagePool[0];
        const nextList: RunnerItem[] = [];

        for (const item of prev) {
          if (item.collected) continue;
          const nextX = item.xPct - stageCfg.speed;

          // Runner hitbox around xPct 12..22 on matching lane
          if (nextX >= 10 && nextX <= 22 && item.lane === laneRef.current) {
            if (item.letter.id === targetObj.id) {
              // Correct collection (never counted twice because we skip pushing it)
              correctRef.current += 1;
              scoreRef.current += 15;
              setCorrectCount(correctRef.current);
              setScore(scoreRef.current);
              setCelebrationKey((k) => k + 1);
              setFeedback({ ok: true, text: `MashaAllah! ${item.letter.romanName} (+15)` });
              speakLetterTeachingAudio(item.letter, { volume, muted });

              if (correctRef.current >= TARGETS_PER_STAGE) {
                window.setTimeout(() => finishStage(true), 250);
              } else {
                const nextT = Math.min(TARGETS_PER_STAGE - 1, targetIdxRef.current + 1);
                targetIdxRef.current = nextT;
                setTargetIdx(nextT);
              }
            } else {
              // Wrong collection (gentle deduction, keep same target)
              wrongRef.current += 1;
              livesRef.current = Math.max(0, livesRef.current - 1);
              scoreRef.current = Math.max(0, scoreRef.current - 5);
              setWrongCount(wrongRef.current);
              setLives(livesRef.current);
              setScore(scoreRef.current);
              setFeedback({
                ok: false,
                text: `Yeh ${item.letter.romanName} hai — ${targetObj.romanName} collect karein!`,
              });
              if (livesRef.current <= 0) {
                window.setTimeout(() => finishStage(false), 250);
              }
            }
            continue;
          }

          if (nextX > -8) {
            nextList.push({ ...item, xPct: nextX });
          }
        }

        // Maintain spaced upcoming letters ahead
        const maxRight = nextList.reduce((m, it) => Math.max(m, it.xPct), 45);
        if (nextList.length < 3) {
          const hasTarget = nextList.some((it) => it.letter.id === targetObj.id);
          nextList.push(makeWaveItem(Math.max(95, maxRight + 28), !hasTarget));
        }

        return nextList;
      });
    }, 40);

    return () => window.clearInterval(timer);
  }, [stageNum, Boolean(stageSummary), stagePool.length]);

  if (!currentTarget) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-2">
      <CelebrationOverlay triggerKey={celebrationKey} reducedMotion={reducedMotion} />

      {/* Top Compact HUD */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
          title="Back to Home"
          aria-label="Back to Home"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          <span className="text-[11px] font-extrabold bg-emerald-800 text-amber-200 px-2.5 py-0.5 rounded-full border border-[#D6AD55]">
            Stage {stageNum}/{STAGE_CONFIGS.length}
          </span>
          <span className="text-[11px] font-extrabold bg-white/95 text-[#103B2E] px-2.5 py-0.5 rounded-full border border-slate-200">
            ⭐ {score}
          </span>
          <span className="inline-flex items-center gap-0.5 bg-white/95 px-2 py-0.5 rounded-full border border-rose-200">
            {Array.from({ length: MAX_LIVES }, (_, i) => (
              <Heart
                key={i}
                className={`w-3.5 h-3.5 ${i < lives ? 'text-rose-500 fill-current' : 'text-slate-300'}`}
              />
            ))}
          </span>
        </div>
      </div>

      {stageSummary ? (
        <div className="bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 text-center space-y-3 shadow-xl animate-pop">
          <div className="text-2xl">{stageSummary.passed ? '🏆' : '📖'}</div>
          <div>
            <h2 className="text-lg font-extrabold">
              {stageSummary.passed ? `MashaAllah! Stage ${stageNum} Complete` : 'Koi Baat Nahi! Dobara Koshish Karein'}
            </h2>
            <p className="text-xs text-slate-600">{stageCfg.title}</p>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">Correct</div>
              <div className="text-base font-extrabold text-emerald-700">{stageSummary.correct}</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">Wrong</div>
              <div className="text-base font-extrabold text-amber-700">{stageSummary.wrong}</div>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">Accuracy</div>
              <div className="text-base font-extrabold text-sky-700">{stageSummary.accuracy}%</div>
            </div>
            <div className="bg-[#103B2E] text-white rounded-xl p-2">
              <div className="text-[10px] text-emerald-100 font-bold">Score</div>
              <div className="text-base font-extrabold text-[#D6AD55]">{stageSummary.score}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {stageSummary.passed && stageNum < STAGE_CONFIGS.length ? (
              <button
                type="button"
                onClick={() => resetStageState(stageNum + 1)}
                className="btn-3d bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4 fill-current" /> Next Stage
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="btn-3d bg-gradient-to-b from-sky-400 to-blue-600 border border-sky-200 border-b-blue-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm"
              >
                Home
              </button>
            )}
            <button
              type="button"
              onClick={() => resetStageState(stageNum)}
              className="btn-3d bg-gradient-to-b from-amber-300 to-amber-500 border border-amber-100 border-b-amber-800 text-[#103B2E] font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Play Again
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] rounded-3xl border-2 border-[#D6AD55] p-2.5 sm:p-3.5 space-y-2 shadow-xl">
          {/* Target Letter Banner */}
          <div className="bg-[#E9F5EE] border border-[#145A42]/30 rounded-2xl px-3 py-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                dir="rtl"
                className="w-11 h-11 rounded-xl bg-white border-2 border-[#145A42] flex items-center justify-center font-arabic text-3xl text-[#103B2E] shrink-0"
              >
                {currentTarget.arabicCharacter}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#145A42]">
                  Find &amp; Collect ({correctCount}/{TARGETS_PER_STAGE})
                </div>
                <div className="text-sm sm:text-base font-extrabold text-[#103B2E] truncate">
                  {currentTarget.arabicCharacter} ({currentTarget.romanName})
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speakLetterTeachingAudio(currentTarget, { volume, muted })}
              className="w-8 h-8 rounded-full bg-[#145A42] text-white flex items-center justify-center shrink-0"
              title="Suno"
              aria-label="Suno"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* Peaceful 2D Islamic Scenery + 3-Lane Sandy Road */}
          <div
            className="relative h-[240px] sm:h-[270px] w-full rounded-2xl overflow-hidden border-2 border-[#D6AD55]/60 select-none"
            style={{ touchAction: 'none' }}
            onTouchStart={(e) => {
              touchStartYRef.current = e.touches[0]?.clientY ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartYRef.current === null) return;
              const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
              const dy = endY - touchStartYRef.current;
              if (dy < -24) setRunnerLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
              else if (dy > 24) setRunnerLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
              touchStartYRef.current = null;
            }}
          >
            {/* Soft Sky & Islamic Silhouette Scenery */}
            <div className="absolute inset-x-0 top-0 h-[28%] bg-gradient-to-b from-sky-200 via-teal-100 to-emerald-50">
              <div className="absolute top-2 right-5 text-amber-400 text-lg">🌙</div>
              <div className="absolute top-3 left-6 text-white/80 text-xl">☁️</div>
              <div className="absolute bottom-0 left-10 text-emerald-700/25 text-2xl">🕌</div>
              <div className="absolute bottom-0 right-16 text-emerald-700/25 text-xl">🌴</div>
            </div>

            {/* White / Sandy 3-Lane Road */}
            <div className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-b from-[#fef9ec] via-[#f7edd4] to-[#efe0bd] grid grid-rows-3">
              {([0, 1, 2] as const).map((laneIdx) => (
                <button
                  key={laneIdx}
                  type="button"
                  onClick={() => setRunnerLane(laneIdx)}
                  className={`relative w-full h-full border-t border-dashed border-amber-400/50 text-left focus:outline-none ${
                    runnerLane === laneIdx ? 'bg-emerald-500/10' : ''
                  }`}
                  aria-label={`Lane ${laneIdx + 1}`}
                />
              ))}

              {/* Cute 2D Cartoon Runner Character */}
              <div
                style={{ top: `${runnerLane * 33.33 + 16.5}%`, left: '15%' }}
                className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 pointer-events-none z-20"
              >
                <div className="w-11 h-12 flex flex-col items-center justify-center">
                  <svg viewBox="0 0 48 52" className="w-11 h-12 drop-shadow-sm">
                    {/* Kufi Cap */}
                    <path d="M15 12 C15 6, 33 6, 33 12 Z" fill="#145A42" />
                    {/* Cartoon Head */}
                    <circle cx="24" cy="16" r="8" fill="#fde2c4" stroke="#d9a066" strokeWidth="1" />
                    <circle cx="27" cy="15" r="1.2" fill="#103B2E" />
                    {/* Smile */}
                    <path d="M24 19 Q27 21 29 19" stroke="#9a3412" strokeWidth="1.3" fill="none" strokeLinecap="round" />
                    {/* Tunic */}
                    <path d="M17 24 L31 24 L33 38 L15 38 Z" fill="#10b981" stroke="#065f46" strokeWidth="1.2" />
                    {/* Running Legs */}
                    <line x1="20" y1="38" x2="15" y2="48" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                    <line x1="28" y1="38" x2="34" y2="46" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </div>
              </div>

              {/* Spaced Arabic Letters Ahead on Road */}
              {items.map((it) => (
                <div
                  key={it.uid}
                  style={{ left: `${it.xPct}%`, top: `${it.lane * 33.33 + 16.5}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10"
                >
                  <div className="w-11 h-11 rounded-2xl bg-white border-2 border-[#D6AD55] shadow-md flex items-center justify-center">
                    <span dir="rtl" className="font-arabic text-2xl text-[#103B2E] leading-none">
                      {it.letter.arabicCharacter}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {feedback && (
              <div
                className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 z-30 px-3 py-0.5 rounded-full text-[11px] font-extrabold shadow whitespace-nowrap ${
                  feedback.ok ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-950 border border-amber-400'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </div>

          {/* Easy Mobile Lane Controls */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-600">
              Tap lane, swipe, or use buttons:
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRunnerLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0))}
                className="btn-3d bg-sky-500 border border-sky-300 border-b-blue-800 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1"
              >
                <ChevronUp className="w-4 h-4" /> Up
              </button>
              <button
                type="button"
                onClick={() => setRunnerLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2))}
                className="btn-3d bg-sky-500 border border-sky-300 border-b-blue-800 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1"
              >
                <ChevronDown className="w-4 h-4" /> Down
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
