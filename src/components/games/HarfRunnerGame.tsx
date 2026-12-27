import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Heart, Play, RotateCcw, Volume2 } from 'lucide-react';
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

interface RunnerWaveLetter {
  uid: number;
  letter: QaidahLetter;
  lane: 0 | 1 | 2; // 0 = Left, 1 = Center, 2 = Right
  depthPct: number; // 0 = horizon, 100 = bottom edge (runner at 80..90)
  collected: boolean;
}

const TARGETS_PER_STAGE = 5;
const MAX_LIVES = 3;

const STAGE_CONFIGS: Array<{
  stage: number;
  title: string;
  poolIds: string[];
  speed: number;
}> = [
  { stage: 1, title: 'Stage 1: Alif (ا)', poolIds: ['alif', 'baa', 'taa'], speed: 0.45 },
  { stage: 2, title: 'Stage 2: Baa (ب)', poolIds: ['baa', 'alif', 'taa', 'saa'], speed: 0.48 },
  { stage: 3, title: 'Stage 3: Taa (ت)', poolIds: ['taa', 'baa', 'saa', 'noon'], speed: 0.5 },
  { stage: 4, title: 'Stage 4: Saa (ث)', poolIds: ['saa', 'taa', 'baa', 'sheen'], speed: 0.52 },
  { stage: 5, title: 'Stage 5: Alif se Saa Mix', poolIds: ['alif', 'baa', 'taa', 'saa'], speed: 0.55 },
  { stage: 6, title: 'Stage 6: Jeem, Haa, Khaa', poolIds: ['jeem', 'haa', 'khaa', 'baa', 'taa'], speed: 0.58 },
  { stage: 7, title: 'Stage 7: Daal se Sheen', poolIds: ['daal', 'zaal', 'raa', 'zaa', 'seen', 'sheen'], speed: 0.6 },
  { stage: 8, title: 'Stage 8: Full Huruf Mix', poolIds: [], speed: 0.63 },
];

// Perspective X centers (% of container width) at horizon (depth=0) vs foreground (depth=100)
function getLanePerspectiveX(lane: 0 | 1 | 2, depthPct: number): number {
  const t = Math.max(0, Math.min(1, depthPct / 100));
  const horizonX = lane === 0 ? 39 : lane === 1 ? 50 : 61;
  const nearX = lane === 0 ? 20 : lane === 1 ? 50 : 80;
  return horizonX + (nearX - horizonX) * t;
}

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

  // 0 = Left, 1 = Center, 2 = Right
  const [runnerLane, setRunnerLane] = useState<0 | 1 | 2>(1);
  const [items, setItems] = useState<RunnerWaveLetter[]>([]);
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
  const pointerStartXRef = useRef<number | null>(null);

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
    return Array.from({ length: TARGETS_PER_STAGE }, (_, i) => stagePool[i % stagePool.length]);
  }, [stagePool, stageNum]);

  const currentTarget = targetSequence[targetIdx] || stagePool[0];

  const moveLeft = () => {
    setRunnerLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
  };

  const moveRight = () => {
    setRunnerLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
  };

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

  // Desktop Left/Right keyboard controls ONLY (no Up/Down)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stageSummary) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLeft();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveRight();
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

  // Forward-running 3-lane wave loop with physical collision detection
  useEffect(() => {
    if (stageSummary || !currentTarget || stagePool.length === 0) return;

    const spawnWave = (depthPct: number): RunnerWaveLetter[] => {
      const targetObj = targetSequence[targetIdxRef.current] || stagePool[0];
      const distractors = stagePool.filter((l) => l.id !== targetObj.id);
      const targetLane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
      const lanes: Array<0 | 1 | 2> = [0, 1, 2];

      // Place target letter in one lane and distractor(s) in other lane(s)
      return lanes
        .filter((ln) => ln === targetLane || Math.random() < (stageNum <= 2 ? 0.55 : 0.85))
        .map((ln) => {
          const letter =
            ln === targetLane || distractors.length === 0
              ? targetObj
              : distractors[Math.floor(Math.random() * distractors.length)];
          return {
            uid: uidRef.current++,
            letter,
            lane: ln,
            depthPct,
            collected: false,
          };
        });
    };

    // Start first wave far ahead near horizon so children have plenty of time to swipe
    setItems(spawnWave(8));

    const timer = window.setInterval(() => {
      setItems((prev) => {
        const targetObj = targetSequence[targetIdxRef.current] || stagePool[0];
        const nextList: RunnerWaveLetter[] = [];

        for (const item of prev) {
          if (item.collected) continue;
          const nextDepth = item.depthPct + stageCfg.speed;

          // Physical collision zone around runner (depthPct 78..91 in matching lane)
          if (nextDepth >= 78 && nextDepth <= 91 && item.lane === laneRef.current) {
            if (item.letter.id === targetObj.id) {
              correctRef.current += 1;
              scoreRef.current += 15;
              setCorrectCount(correctRef.current);
              setScore(scoreRef.current);
              setCelebrationKey((k) => k + 1);
              setFeedback({ ok: true, text: `MashaAllah! ${item.letter.romanName} (+15)` });
              speakLetterTeachingAudio(item.letter, { volume, muted });

              if (correctRef.current >= TARGETS_PER_STAGE) {
                window.setTimeout(() => finishStage(true), 260);
              } else {
                const nextT = Math.min(TARGETS_PER_STAGE - 1, targetIdxRef.current + 1);
                targetIdxRef.current = nextT;
                setTargetIdx(nextT);
              }
            } else {
              wrongRef.current += 1;
              livesRef.current = Math.max(0, livesRef.current - 1);
              scoreRef.current = Math.max(0, scoreRef.current - 5);
              setWrongCount(wrongRef.current);
              setLives(livesRef.current);
              setScore(scoreRef.current);
              setFeedback({
                ok: false,
                text: `Yeh ${item.letter.romanName} hai — ${targetObj.romanName} wale lane mein jayein!`,
              });
              if (livesRef.current <= 0) {
                window.setTimeout(() => finishStage(false), 260);
              }
            }
            continue;
          }

          if (nextDepth < 104) {
            nextList.push({ ...item, depthPct: nextDepth });
          }
        }

        // Spawn next spaced wave near horizon once closest wave is >= 52% down the road
        const minDepth = nextList.reduce((m, it) => Math.min(m, it.depthPct), 100);
        if (nextList.length === 0 || minDepth >= 56) {
          nextList.push(...spawnWave(4));
        }

        return nextList;
      });
    }, 40);

    return () => window.clearInterval(timer);
  }, [stageNum, Boolean(stageSummary), stagePool.length]);

  if (!currentTarget) return null;

  const runnerX = getLanePerspectiveX(runnerLane, 84);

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

          {/* Third-Person Forward-Running 3-Lane Road (Horizontal Left/Right Swipes ONLY) */}
          <div
            className="relative h-[270px] sm:h-[310px] w-full rounded-2xl overflow-hidden border-2 border-[#D6AD55]/60 select-none bg-gradient-to-b from-sky-200 via-teal-100 to-emerald-50"
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              pointerStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (pointerStartXRef.current === null) return;
              const dx = e.clientX - pointerStartXRef.current;
              pointerStartXRef.current = null;
              if (dx < -22) moveLeft();
              else if (dx > 22) moveRight();
            }}
            onTouchStart={(e) => {
              pointerStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (pointerStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? pointerStartXRef.current;
              const dx = endX - pointerStartXRef.current;
              pointerStartXRef.current = null;
              if (dx < -22) moveLeft();
              else if (dx > 22) moveRight();
            }}
          >
            {/* Peaceful Islamic Horizon Scenery */}
            <div className="absolute inset-x-0 top-0 h-[26%] pointer-events-none">
              <div className="absolute top-2 right-5 text-amber-400 text-lg">🌙</div>
              <div className="absolute top-3 left-6 text-white/85 text-xl">☁️</div>
              <div className="absolute bottom-0 left-12 text-emerald-700/25 text-2xl">🕌</div>
              <div className="absolute bottom-0 right-14 text-emerald-700/25 text-xl">🌴</div>
            </div>

            {/* 3-Lane Perspective White/Sandy Road SVG */}
            <svg viewBox="0 0 360 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-[74%] pointer-events-none">
              {/* Soft Sandy Grass Verge */}
              <rect x="0" y="0" width="360" height="220" fill="#d9ead3" />
              {/* Perspective White/Sandy Road */}
              <polygon points="118,0 242,0 342,220 18,220" fill="#fbf3dc" stroke="#d6ad55" strokeWidth="3" />
              {/* Left-Center & Center-Right Lane Dividers */}
              <line x1="159" y1="0" x2="126" y2="220" stroke="#d97706" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.55" />
              <line x1="201" y1="0" x2="234" y2="220" stroke="#d97706" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.55" />
            </svg>

            {/* Incoming Arabic Letters on the 3 Lanes */}
            {items.map((it) => {
              const x = getLanePerspectiveX(it.lane, it.depthPct);
              const y = 26 + (it.depthPct / 100) * 72;
              const scale = 0.55 + (it.depthPct / 100) * 0.65;
              return (
                <div
                  key={it.uid}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: `translate(-50%, -50%) scale(${scale})`,
                  }}
                  className="absolute pointer-events-none z-10"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#D6AD55] shadow-md flex items-center justify-center">
                    <span dir="rtl" className="font-arabic text-3xl text-[#103B2E] leading-none">
                      {it.letter.arabicCharacter}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Cute 2D Cartoon Child Running Forward (Third-Person Rear/3-4 View) */}
            <div
              style={{ left: `${runnerX}%`, top: '84%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out pointer-events-none z-20"
            >
              <svg viewBox="0 0 52 58" className="w-12 h-14 drop-shadow-md">
                {/* Kufi Cap */}
                <path d="M16 14 C16 6, 36 6, 36 14 Z" fill="#145A42" />
                {/* Head */}
                <circle cx="26" cy="17" r="9" fill="#fde2c4" stroke="#d9a066" strokeWidth="1.2" />
                {/* Hair back/sides */}
                <path d="M17 16 C17 22, 35 22, 35 16" fill="#334155" opacity="0.25" />
                {/* Backpack / Tunic */}
                <rect x="17" y="25" width="18" height="17" rx="6" fill="#10b981" stroke="#065f46" strokeWidth="1.4" />
                <rect x="20" y="28" width="12" height="9" rx="3" fill="#059669" />
                {/* Running Legs */}
                <line x1="21" y1="42" x2="17" y2="54" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="31" y1="42" x2="35" y2="51" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </div>

            {feedback && (
              <div
                className={`absolute top-2 left-1/2 -translate-x-1/2 z-30 px-3 py-0.5 rounded-full text-[11px] font-extrabold shadow whitespace-nowrap pointer-events-none ${
                  feedback.ok ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-950 border border-amber-400'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </div>

          {/* Horizontal Swipe Hint + Lane Indicator */}
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#145A42] px-1">
            <span>👈 Swipe Left / Right 👉 to switch lanes</span>
            <span className="font-extrabold">
              Lane: {runnerLane === 0 ? 'Left' : runnerLane === 1 ? 'Center' : 'Right'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
