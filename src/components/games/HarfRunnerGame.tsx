import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Heart, Lock, Play, RotateCcw, Star, Volume2 } from 'lucide-react';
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

interface StationaryRoadLetter {
  uid: number;
  letter: QaidahLetter;
  lane: 0 | 1 | 2;
  worldZ: number; // Stationary world coordinate along the road
  collected: boolean;
}

interface RunnerModeProgress {
  unlockedLevel: number; // 1..7
  levelStars: Record<number, number>;
  levelBestScore: Record<number, number>;
}

const MAX_LIVES = 5;

/**
 * 7 Progressive Levels covering the complete 28-letter Huruf-e-Tahajji sequence (ا to ي):
 * Level 1: ا ب ت ث
 * Level 2: ج ح خ د
 * Level 3: ذ ر ز س
 * Level 4: ش ص ض ط
 * Level 5: ظ ع غ ف
 * Level 6: ق ك ل م ن
 * Level 7: و ه ي
 */
const HARF_RUNNER_LEVELS: Array<{
  level: number;
  title: string;
  arabicPreview: string;
  letterIds: string[];
  similarDistractorIds: string[];
}> = [
  {
    level: 1,
    title: 'Level 1: Alif – Saa',
    arabicPreview: 'ا ب ت ث',
    letterIds: ['l01_alif', 'l01_baa', 'l01_taa', 'l01_saa'],
    similarDistractorIds: ['l01_noon', 'l01_yaa'],
  },
  {
    level: 2,
    title: 'Level 2: Jeem – Daal',
    arabicPreview: 'ج ح خ د',
    letterIds: ['l01_jeem', 'l01_haa', 'l01_khaa', 'l01_daal'],
    similarDistractorIds: ['l01_zaal', 'l01_baa'],
  },
  {
    level: 3,
    title: 'Level 3: Zaal – Seen',
    arabicPreview: 'ذ ر ز س',
    letterIds: ['l01_zaal', 'l01_raa', 'l01_zaa', 'l01_seen'],
    similarDistractorIds: ['l01_daal', 'l01_sheen'],
  },
  {
    level: 4,
    title: 'Level 4: Sheen – Tua',
    arabicPreview: 'ش ص ض ط',
    letterIds: ['l01_sheen', 'l01_saad', 'l01_daad', 'l01_tua'],
    similarDistractorIds: ['l01_seen', 'l01_zua'],
  },
  {
    level: 5,
    title: 'Level 5: Zua – Faa',
    arabicPreview: 'ظ ع غ ف',
    letterIds: ['l01_zua', 'l01_ain', 'l01_ghain', 'l01_faa'],
    similarDistractorIds: ['l01_tua', 'l01_qaaf'],
  },
  {
    level: 6,
    title: 'Level 6: Qaaf – Noon',
    arabicPreview: 'ق ك ل م ن',
    letterIds: ['l01_qaaf', 'l01_kaaf', 'l01_laam', 'l01_meem', 'l01_noon'],
    similarDistractorIds: ['l01_faa', 'l01_baa', 'l01_taa'],
  },
  {
    level: 7,
    title: 'Level 7: Waaw – Yaa',
    arabicPreview: 'و ه ي',
    letterIds: ['l01_waaw', 'l01_haa_end', 'l01_yaa'],
    similarDistractorIds: ['l01_faa', 'l01_taa', 'l01_noon'],
  },
];

function getModeSettings(mode: LearningMode) {
  if (mode === 'kids') {
    return { repsPerLetter: 5, speedZ: 0.42, rowSpacing: 52, distractorChance: 0.65 };
  }
  if (mode === 'standard') {
    return { repsPerLetter: 2, speedZ: 0.52, rowSpacing: 46, distractorChance: 0.85 };
  }
  return { repsPerLetter: 1, speedZ: 0.62, rowSpacing: 42, distractorChance: 0.95 };
}

function getLanePerspectiveX(lane: 0 | 1 | 2, relZ: number): number {
  const depthPct = Math.max(0, Math.min(100, 100 - relZ));
  const t = depthPct / 100;
  const horizonX = lane === 0 ? 39 : lane === 1 ? 50 : 61;
  const nearX = lane === 0 ? 20 : lane === 1 ? 50 : 80;
  return horizonX + (nearX - horizonX) * t;
}

function loadRunnerProgress(key: string): RunnerModeProgress {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as RunnerModeProgress;
      return {
        unlockedLevel: Math.max(1, Math.min(7, Number(parsed.unlockedLevel || 1))),
        levelStars: parsed.levelStars || {},
        levelBestScore: parsed.levelBestScore || {},
      };
    }
  } catch {
    // ignore
  }
  return { unlockedLevel: 1, levelStars: {}, levelBestScore: {} };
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
  const progressKey = `qq_harf_runner_prog_${studentId}_${learningMode}`;
  const [runnerProg, setRunnerProg] = useState<RunnerModeProgress>(() =>
    loadRunnerProgress(progressKey)
  );
  const [levelNum, setLevelNum] = useState<number>(() => loadRunnerProgress(progressKey).unlockedLevel);
  const [showLevelPicker, setShowLevelPicker] = useState(false);

  // Player state (3 lanes + forward playerZ + upward jump)
  const [runnerLane, setRunnerLane] = useState<0 | 1 | 2>(1);
  const [isJumping, setIsJumping] = useState(false);
  const [playerZ, setPlayerZ] = useState(0);
  const [roadLetters, setRoadLetters] = useState<StationaryRoadLetter[]>([]);

  // Sequence & Score state
  const [seqIndex, setSeqIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [levelResult, setLevelResult] = useState<{
    passed: boolean;
    correct: number;
    wrong: number;
    score: number;
    accuracy: number;
    stars: number;
    sequenceText: string;
  } | null>(null);

  const laneRef = useRef<0 | 1 | 2>(1);
  const isJumpingRef = useRef(false);
  const playerZRef = useRef(0);
  const seqIdxRef = useRef(0);
  const correctRef = useRef(0);
  const wrongRef = useRef(0);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const uidRef = useRef(1);
  const jumpTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    laneRef.current = runnerLane;
  }, [runnerLane]);

  const modeCfg = useMemo(() => getModeSettings(learningMode), [learningMode]);
  const levelCfg = HARF_RUNNER_LEVELS[(levelNum - 1) % HARF_RUNNER_LEVELS.length];
  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);

  const levelLetters = useMemo(() => {
    const mapped = levelCfg.letterIds
      .map((id) => activeLetters.find((l) => l.id === id))
      .filter((l): l is QaidahLetter => Boolean(l));
    return mapped.length > 0 ? mapped : activeLetters.slice(0, 4);
  }, [activeLetters, levelCfg]);

  const distractorPool = useMemo(() => {
    const ids = new Set([...levelCfg.letterIds, ...levelCfg.similarDistractorIds]);
    const pool = activeLetters.filter((l) => ids.has(l.id));
    return pool.length > 1 ? pool : activeLetters;
  }, [activeLetters, levelCfg]);

  // Sequence repetition by mode:
  // Kids: 5x each letter in sequence; Standard: 2x; Advanced: 1x (with harder distractors)
  const targetSequence = useMemo(() => {
    const list: QaidahLetter[] = [];
    for (let rep = 0; rep < modeCfg.repsPerLetter; rep++) {
      for (const l of levelLetters) {
        list.push(l);
      }
    }
    return list;
  }, [levelLetters, modeCfg.repsPerLetter]);

  const currentTarget = targetSequence[seqIndex] || levelLetters[0];
  const nextTarget =
    seqIndex + 1 < targetSequence.length ? targetSequence[seqIndex + 1] : null;

  const moveLeft = () => {
    setRunnerLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
  };

  const moveRight = () => {
    setRunnerLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
  };

  const triggerJump = () => {
    if (isJumpingRef.current || levelResult) return;
    isJumpingRef.current = true;
    setIsJumping(true);
    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    jumpTimerRef.current = window.setTimeout(() => {
      isJumpingRef.current = false;
      setIsJumping(false);
    }, 560);
  };

  const createStationaryRow = (
    worldZ: number,
    targetLetter: QaidahLetter
  ): StationaryRoadLetter[] => {
    const targetLane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
    const otherLetters = distractorPool.filter((l) => l.id !== targetLetter.id);
    const lanes: Array<0 | 1 | 2> = [0, 1, 2];

    return lanes
      .filter((ln) => ln === targetLane || Math.random() < modeCfg.distractorChance)
      .map((ln) => {
        const letter =
          ln === targetLane || otherLetters.length === 0
            ? targetLetter
            : otherLetters[Math.floor(Math.random() * otherLetters.length)];
        return {
          uid: uidRef.current++,
          letter,
          lane: ln,
          worldZ,
          collected: false,
        };
      });
  };

  const startLevel = (lvl: number) => {
    stopSpeech();
    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    isJumpingRef.current = false;
    setIsJumping(false);
    setLevelNum(lvl);
    setShowLevelPicker(false);
    setRunnerLane(1);
    laneRef.current = 1;
    playerZRef.current = 0;
    setPlayerZ(0);
    seqIdxRef.current = 0;
    setSeqIndex(0);
    correctRef.current = 0;
    setCorrectCount(0);
    wrongRef.current = 0;
    setWrongCount(0);
    scoreRef.current = 0;
    setScore(0);
    streakRef.current = 0;
    setStreak(0);
    livesRef.current = MAX_LIVES;
    setLives(MAX_LIVES);
    setFeedback(null);
    setLevelResult(null);
    setRoadLetters([]);
  };

  useEffect(() => {
    return () => {
      stopSpeech();
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    };
  }, []);

  // Desktop keyboard controls: Left, Right, Up/Space (Jump). No Down control.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (levelResult || showLevelPicker) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLeft();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveRight();
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [Boolean(levelResult), showLevelPicker]);

  const finishLevel = (passed: boolean) => {
    stopSpeech();
    const c = correctRef.current;
    const w = wrongRef.current;
    const totalNeeded = targetSequence.length;
    const accuracy = Math.round((c / Math.max(1, c + w)) * 100);
    const completionBonus = passed ? 30 : 0;
    const totalPts = scoreRef.current + completionBonus;
    const stars = !passed ? 0 : accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;

    setLevelResult({
      passed,
      correct: c,
      wrong: w,
      score: totalPts,
      accuracy,
      stars,
      sequenceText: levelLetters.map((l) => l.arabicCharacter).join(' → '),
    });

    if (passed) {
      const nextUnlocked = Math.min(7, Math.max(runnerProg.unlockedLevel, levelNum + 1));
      const updatedProg: RunnerModeProgress = {
        unlockedLevel: nextUnlocked,
        levelStars: {
          ...runnerProg.levelStars,
          [levelNum]: Math.max(runnerProg.levelStars[levelNum] || 0, stars),
        },
        levelBestScore: {
          ...runnerProg.levelBestScore,
          [levelNum]: Math.max(runnerProg.levelBestScore[levelNum] || 0, totalPts),
        },
      };
      setRunnerProg(updatedProg);
      try {
        localStorage.setItem(progressKey, JSON.stringify(updatedProg));
      } catch {
        // ignore
      }
    }

    if (c > 0) {
      onComplete({
        sessionKey: `harf_runner_l${levelNum}_${learningMode}_${Date.now()}`,
        gameId: 'harf_runner',
        gameName: `Harf Runner – Level ${levelNum}`,
        totalQuestions: totalNeeded,
        correctAnswers: c,
        incorrectAnswers: w,
        accuracy,
        pointsEarned: totalPts,
        starsEarned: stars,
      });
    }
  };

  // Core Loop: Player runs forward (playerZ increases) toward stationary letters on the road
  useEffect(() => {
    if (levelResult || showLevelPicker || targetSequence.length === 0) return;

    // Place initial stationary rows far ahead on the road
    const initialRows: StationaryRoadLetter[] = [
      ...createStationaryRow(58, targetSequence[0]),
      ...createStationaryRow(58 + modeCfg.rowSpacing, targetSequence[Math.min(1, targetSequence.length - 1)]),
      ...createStationaryRow(58 + modeCfg.rowSpacing * 2, targetSequence[Math.min(2, targetSequence.length - 1)]),
    ];
    setRoadLetters(initialRows);

    const interval = window.setInterval(() => {
      const nextZ = playerZRef.current + modeCfg.speedZ;
      playerZRef.current = nextZ;
      setPlayerZ(nextZ);

      setRoadLetters((prev) => {
        const curTarget = targetSequence[seqIdxRef.current] || levelLetters[0];
        const remaining: StationaryRoadLetter[] = [];

        for (const item of prev) {
          if (item.collected) continue;
          const relZ = item.worldZ - nextZ;

          // Actual physical collision: player reaches stationary letter's worldZ in same lane & not jumping
          if (relZ >= -4 && relZ <= 9 && item.lane === laneRef.current && !isJumpingRef.current) {
            item.collected = true;
            if (item.letter.id === curTarget.id) {
              correctRef.current += 1;
              streakRef.current += 1;
              const pts = 20 + (streakRef.current >= 2 ? 5 : 0);
              scoreRef.current += pts;
              setCorrectCount(correctRef.current);
              setStreak(streakRef.current);
              setScore(scoreRef.current);
              setCelebrationKey((k) => k + 1);
              setFeedback({ ok: true, text: `MashaAllah! ${item.letter.romanName} (+${pts})` });
              speakLetterTeachingAudio(item.letter, { volume, muted });

              if (correctRef.current >= targetSequence.length) {
                window.setTimeout(() => finishLevel(true), 260);
              } else {
                const nextIdx = seqIdxRef.current + 1;
                seqIdxRef.current = nextIdx;
                setSeqIndex(nextIdx);
              }
            } else {
              wrongRef.current += 1;
              streakRef.current = 0;
              livesRef.current = Math.max(0, livesRef.current - 1);
              scoreRef.current = Math.max(0, scoreRef.current - 5);
              setWrongCount(wrongRef.current);
              setStreak(0);
              setLives(livesRef.current);
              setScore(scoreRef.current);
              setFeedback({
                ok: false,
                text: `Yeh ${item.letter.romanName} hai — ${curTarget.romanName} (${curTarget.arabicCharacter}) collect karein!`,
              });
              if (livesRef.current <= 0) {
                window.setTimeout(() => finishLevel(false), 260);
              }
            }
            continue;
          }

          if (relZ > -14) {
            remaining.push(item);
          }
        }

        // Ensure stationary letters continue appearing ahead on the road for the current target
        const farthestZ = remaining.reduce((m, it) => Math.max(m, it.worldZ), nextZ + 35);
        if (farthestZ - nextZ < modeCfg.rowSpacing * 2.2) {
          const activeTarget = targetSequence[seqIdxRef.current] || levelLetters[0];
          remaining.push(...createStationaryRow(farthestZ + modeCfg.rowSpacing, activeTarget));
        }

        return remaining;
      });
    }, 40);

    return () => window.clearInterval(interval);
  }, [levelNum, learningMode, Boolean(levelResult), showLevelPicker, targetSequence.length]);

  if (!currentTarget) return null;

  const runnerX = getLanePerspectiveX(runnerLane, 4);
  const roadScrollPct = (playerZ * 2.4) % 40;

  return (
    <div className="max-w-3xl mx-auto space-y-2">
      <CelebrationOverlay triggerKey={celebrationKey} reducedMotion={reducedMotion} />

      {/* Top HUD */}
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
          <button
            type="button"
            onClick={() => setShowLevelPicker((v) => !v)}
            className="text-[11px] font-extrabold bg-emerald-800 text-amber-200 px-2.5 py-0.5 rounded-full border border-[#D6AD55]"
          >
            Lvl {levelNum}/7 ({learningMode.toUpperCase()}) ▾
          </button>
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

      {/* Level Selector Drawer */}
      {showLevelPicker && (
        <div className="bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-2xl border-2 border-[#D6AD55] p-3 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>Select Harf Runner Level (1–7)</span>
            <button type="button" onClick={() => setShowLevelPicker(false)} className="text-slate-500 underline">
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {HARF_RUNNER_LEVELS.map((lv) => {
              const unlocked = lv.level <= runnerProg.unlockedLevel;
              const stars = runnerProg.levelStars[lv.level] || 0;
              return (
                <button
                  key={lv.level}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => startLevel(lv.level)}
                  className={`rounded-xl p-2 border text-left transition ${
                    lv.level === levelNum
                      ? 'bg-[#145A42] text-white border-[#145A42]'
                      : unlocked
                      ? 'bg-white border-slate-200 hover:border-[#145A42]'
                      : 'bg-slate-100 border-slate-200 text-slate-400 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-extrabold">
                    <span>Level {lv.level}</span>
                    {!unlocked ? <Lock className="w-3 h-3" /> : <span>{'⭐'.repeat(stars)}</span>}
                  </div>
                  <div className="font-arabic text-base mt-0.5" dir="rtl">
                    {lv.arabicPreview}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {levelResult ? (
        <div className="bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-4 sm:p-5 text-center space-y-3 shadow-xl animate-pop">
          <div className="text-3xl tracking-widest">
            {levelResult.stars > 0 ? '⭐'.repeat(levelResult.stars) : '📖'}
          </div>
          <div>
            <h2 className="text-lg font-extrabold">
              {levelResult.passed ? `MashaAllah! Level ${levelNum} Complete` : 'Koi Baat Nahi! Dobara Koshish Karein'}
            </h2>
            <p className="text-xs font-bold text-[#145A42] mt-0.5" dir="rtl">
              Sequence: {levelResult.sequenceText}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">Collected</div>
              <div className="text-base font-extrabold text-emerald-700">
                {levelResult.correct}/{targetSequence.length}
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">Mistakes</div>
              <div className="text-base font-extrabold text-amber-700">{levelResult.wrong}</div>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">Accuracy</div>
              <div className="text-base font-extrabold text-sky-700">{levelResult.accuracy}%</div>
            </div>
            <div className="bg-[#103B2E] text-white rounded-xl p-2">
              <div className="text-[10px] text-emerald-100 font-bold">Points</div>
              <div className="text-base font-extrabold text-[#D6AD55]">{levelResult.score}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {levelResult.passed && levelNum < 7 ? (
              <button
                type="button"
                onClick={() => startLevel(levelNum + 1)}
                className="btn-3d bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4 fill-current" /> Next Level ({levelNum + 1})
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
              onClick={() => startLevel(levelNum)}
              className="btn-3d bg-gradient-to-b from-amber-300 to-amber-500 border border-amber-100 border-b-amber-800 text-[#103B2E] font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Play Again
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] rounded-3xl border-2 border-[#D6AD55] p-2.5 sm:p-3.5 space-y-2 shadow-xl">
          {/* Prominent Target & Next Sequence Banner */}
          <div className="bg-[#E9F5EE] border border-[#145A42]/30 rounded-2xl px-3 py-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                dir="rtl"
                className="w-11 h-11 rounded-xl bg-white border-2 border-[#145A42] flex items-center justify-center font-arabic text-3xl text-[#103B2E] shrink-0 shadow-sm"
              >
                {currentTarget.arabicCharacter}
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-[11px] font-extrabold text-[#103B2E] flex items-center gap-2">
                  <span>
                    Target: {currentTarget.arabicCharacter} ({currentTarget.romanName})
                  </span>
                  <span className="bg-[#145A42] text-amber-200 px-1.5 py-0.5 rounded-full text-[9px]">
                    {correctCount}/{targetSequence.length}
                  </span>
                </div>
                <div className="text-[10px] font-bold text-slate-600 mt-0.5">
                  {nextTarget ? (
                    <span>
                      Next: <strong className="font-arabic text-sm text-[#145A42]">{nextTarget.arabicCharacter}</strong> ({nextTarget.romanName})
                    </span>
                  ) : (
                    <span>Final Letter of {levelCfg.title}!</span>
                  )}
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

          {/* Third-Person Forward-Running Road (Swipe Left, Right, and Up to Jump) */}
          <div
            className="relative h-[270px] sm:h-[310px] w-full rounded-2xl overflow-hidden border-2 border-[#D6AD55]/60 select-none bg-gradient-to-b from-sky-200 via-teal-100 to-emerald-50"
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              touchStartRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              if (!touchStartRef.current) return;
              const dx = e.clientX - touchStartRef.current.x;
              const dy = e.clientY - touchStartRef.current.y;
              touchStartRef.current = null;
              if (Math.abs(dy) > Math.abs(dx) && dy < -22) {
                triggerJump();
              } else if (dx < -22) {
                moveLeft();
              } else if (dx > 22) {
                moveRight();
              }
            }}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              if (!touchStartRef.current) return;
              const t = e.changedTouches[0];
              if (!t) return;
              const dx = t.clientX - touchStartRef.current.x;
              const dy = t.clientY - touchStartRef.current.y;
              touchStartRef.current = null;
              if (Math.abs(dy) > Math.abs(dx) && dy < -22) {
                triggerJump();
              } else if (dx < -22) {
                moveLeft();
              } else if (dx > 22) {
                moveRight();
              }
            }}
          >
            {/* Peaceful Islamic Horizon Scenery */}
            <div className="absolute inset-x-0 top-0 h-[26%] pointer-events-none">
              <div className="absolute top-2 right-5 text-amber-400 text-lg">🌙</div>
              <div className="absolute top-3 left-6 text-white/85 text-xl">☁️</div>
              <div className="absolute bottom-0 left-12 text-emerald-700/25 text-2xl">🕌</div>
              <div className="absolute bottom-0 right-14 text-emerald-700/25 text-xl">🌴</div>
            </div>

            {/* 3-Lane Perspective White/Sandy Road */}
            <svg viewBox="0 0 360 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-[74%] pointer-events-none">
              <rect x="0" y="0" width="360" height="220" fill="#d9ead3" />
              <polygon points="118,0 242,0 342,220 18,220" fill="#fbf3dc" stroke="#d6ad55" strokeWidth="3" />
              <line
                x1="159"
                y1="0"
                x2="126"
                y2="220"
                stroke="#d97706"
                strokeWidth="2.5"
                strokeDasharray="14 14"
                strokeDashoffset={-roadScrollPct}
                opacity="0.55"
              />
              <line
                x1="201"
                y1="0"
                x2="234"
                y2="220"
                stroke="#d97706"
                strokeWidth="2.5"
                strokeDasharray="14 14"
                strokeDashoffset={-roadScrollPct}
                opacity="0.55"
              />
            </svg>

            {/* Stationary Arabic Letters rendered relative to playerZ */}
            {roadLetters.map((it) => {
              const relZ = it.worldZ - playerZ;
              if (relZ > 102 || relZ < -12) return null;
              const depthPct = Math.max(0, Math.min(100, 100 - relZ));
              const x = getLanePerspectiveX(it.lane, relZ);
              const y = 26 + (depthPct / 100) * 70;
              const scale = 0.5 + (depthPct / 100) * 0.65;
              const isCurrent = it.letter.id === currentTarget.id;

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
                  <div
                    className={`w-12 h-12 rounded-2xl bg-white border-2 shadow-md flex items-center justify-center ${
                      isCurrent ? 'border-emerald-500 ring-2 ring-amber-300' : 'border-[#D6AD55]'
                    }`}
                  >
                    <span dir="rtl" className="font-arabic text-3xl text-[#103B2E] leading-none">
                      {it.letter.arabicCharacter}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Cute 2D Cartoon Child Running Forward (with Jump arc) */}
            <div
              style={{
                left: `${runnerX}%`,
                top: isJumping ? '66%' : '84%',
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out pointer-events-none z-20 ${
                isJumping ? 'scale-110' : ''
              }`}
            >
              <div
                className={`w-9 h-2.5 mx-auto rounded-full bg-black/20 transition-all ${
                  isJumping ? 'translate-y-11 scale-75 opacity-40' : 'translate-y-12'
                }`}
              />
              <svg viewBox="0 0 52 58" className="w-12 h-14 drop-shadow-md -mt-2">
                <path d="M16 14 C16 6, 36 6, 36 14 Z" fill="#145A42" />
                <circle cx="26" cy="17" r="9" fill="#fde2c4" stroke="#d9a066" strokeWidth="1.2" />
                <path d="M17 16 C17 22, 35 22, 35 16" fill="#334155" opacity="0.25" />
                <rect x="17" y="25" width="18" height="17" rx="6" fill="#10b981" stroke="#065f46" strokeWidth="1.4" />
                <rect x="20" y="28" width="12" height="9" rx="3" fill="#059669" />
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

          {/* Controls Hint + Lane/Jump Indicator */}
          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-bold text-[#145A42] px-1">
            <span>👈 Left / 👉 Right to steer • 👆 Swipe Up to Jump</span>
            <span className="font-extrabold">
              {isJumping ? 'Jumping ⬆️' : `Lane: ${runnerLane === 0 ? 'Left' : runnerLane === 1 ? 'Center' : 'Right'}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
