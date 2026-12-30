import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  HelpCircle,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GameResultPayload, LearningMode, QaidahLetter } from '../../types/qaidah';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { ArabicWritingPractice } from '../ArabicWritingPractice';
import {
  ADVENTURE_THEME_META,
  AdventureCollectibleItem,
  AdventureTheme,
  getAdventureModeParams,
  HARF_ADVENTURE_LEVELS,
} from '../../data/harfAdventureLevels';
import { HarfAdventure3DCanvas, PowerUpType } from './HarfAdventure3DCanvas';
import { preloadAudioKeys, unlockMobileAudio } from '../../services/audioService';
import { stopSpeech } from '../../services/voiceService';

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

interface AdventureModeProgress {
  unlockedLevel: number; // 1..14
  knowledgePoints: number;
  levelStars: Record<number, number>;
  levelBestScore: Record<number, number>;
  levelCompletionPct: Record<number, number>;
}

const STARTING_LIVES = 3;
const MAX_LIVES = 5;
const GUIDE_SEEN_KEY = 'qq_harf_adv_guide_seen_v1';

function loadAdventureProgress(key: string): AdventureModeProgress {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as AdventureModeProgress;
      return {
        unlockedLevel: Math.max(1, Math.min(14, Number(parsed.unlockedLevel || 1))),
        knowledgePoints: Math.max(0, Number(parsed.knowledgePoints || 0)),
        levelStars: parsed.levelStars || {},
        levelBestScore: parsed.levelBestScore || {},
        levelCompletionPct: parsed.levelCompletionPct || {},
      };
    }
  } catch {
    // ignore
  }
  return {
    unlockedLevel: 1,
    knowledgePoints: 0,
    levelStars: {},
    levelBestScore: {},
    levelCompletionPct: {},
  };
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
  const storageKey = `qq_harf_adv_prog_${studentId}_${learningMode}`;
  const [prog, setProg] = useState<AdventureModeProgress>(() => loadAdventureProgress(storageKey));

  const [view, setView] = useState<'levels' | 'playing' | 'summary'>('levels');
  const [selectedLevelNum, setSelectedLevelNum] = useState<number>(() =>
    loadAdventureProgress(storageKey).unlockedLevel
  );
  const [runNonce, setRunNonce] = useState(1);

  const sfxEnabled = false;
  const [isPaused, setIsPaused] = useState(false);
  const [showHelpGuide, setShowHelpGuide] = useState(false);
  const [qalamChallengeLetter, setQalamChallengeLetter] = useState<QaidahLetter | null>(null);

  // Active level gameplay state
  const [seqIndex, setSeqIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [runKnowledgePts, setRunKnowledgePts] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [hasShield, setHasShield] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [collectedPopup, setCollectedPopup] = useState<{
    key: number;
    arabic: string;
    label: string;
  } | null>(null);
  const [summaryData, setSummaryData] = useState<{
    passed: boolean;
    collected: number;
    mistakes: number;
    totalPoints: number;
    stars: number;
    knowledgeGained: number;
    sequenceText: string;
  } | null>(null);

  const seqIdxRef = useRef(0);
  const correctRef = useRef(0);
  const wrongRef = useRef(0);
  const knowledgeRef = useRef(0);
  const livesRef = useRef(STARTING_LIVES);
  const shieldRef = useRef(false);
  const hasSubmittedRef = useRef(false);
  const popupTimerRef = useRef<number | null>(null);

  const modeParams = useMemo(() => getAdventureModeParams(learningMode), [learningMode]);
  const levelConfig = useMemo(
    () => HARF_ADVENTURE_LEVELS[(selectedLevelNum - 1) % HARF_ADVENTURE_LEVELS.length],
    [selectedLevelNum]
  );

  const targetSequence = useMemo(() => {
    const seq: AdventureCollectibleItem[] = [];
    for (let rep = 0; rep < modeParams.repsPerItem; rep++) {
      for (const item of levelConfig.items) {
        seq.push(item);
      }
    }
    return seq;
  }, [levelConfig, modeParams.repsPerItem]);

  const currentTarget = targetSequence[seqIndex] || levelConfig.items[0];

  const totalStars = useMemo(
    () => Object.values(prog.levelStars).reduce((sum, s) => sum + (Number(s) || 0), 0),
    [prog.levelStars]
  );

  const enterFullscreenSafe = useCallback(() => {
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        void el.requestFullscreen().catch(() => {});
      }
    } catch {
      // ignore on unsupported browsers
    }
  }, []);

  const exitFullscreenSafe = useCallback(() => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const keys = levelConfig.items
      .map((item) => item.audioKey)
      .filter((k): k is string => Boolean(k));
    if (keys.length > 0) {
      void preloadAudioKeys(keys);
    }
  }, [levelConfig, learningMode]);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (popupTimerRef.current !== null) {
        window.clearTimeout(popupTimerRef.current);
      }
    };
  }, []);

  const persistProgress = useCallback(
    (next: AdventureModeProgress) => {
      setProg(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
    },
    [storageKey]
  );

  const dismissHelpGuide = () => {
    setShowHelpGuide(false);
    try {
      localStorage.setItem(GUIDE_SEEN_KEY, '1');
    } catch {
      // ignore
    }
  };

  const startAdventureLevel = (lvlNum: number) => {
    stopSpeech();
    unlockMobileAudio();
    enterFullscreenSafe();
    const targetLvl = HARF_ADVENTURE_LEVELS[(lvlNum - 1) % HARF_ADVENTURE_LEVELS.length];
    if (targetLvl) {
      void preloadAudioKeys(
        targetLvl.items.map((i) => i.audioKey).filter((k): k is string => Boolean(k))
      );
    }
    setIsPaused(false);
    setCollectedPopup(null);
    setSelectedLevelNum(lvlNum);
    setRunNonce((n) => n + 1);
    seqIdxRef.current = 0;
    setSeqIndex(0);
    correctRef.current = 0;
    setCorrectCount(0);
    wrongRef.current = 0;
    setWrongCount(0);
    knowledgeRef.current = 0;
    setRunKnowledgePts(0);
    livesRef.current = STARTING_LIVES;
    setLives(STARTING_LIVES);
    shieldRef.current = false;
    setHasShield(false);
    hasSubmittedRef.current = false;
    setQalamChallengeLetter(null);
    setToast(null);
    setSummaryData(null);
    setView('playing');

    try {
      if (!localStorage.getItem(GUIDE_SEEN_KEY)) {
        setShowHelpGuide(true);
      }
    } catch {
      // ignore
    }
  };

  const finishLevel = useCallback(
    (passed: boolean) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      stopSpeech();

      const c = correctRef.current;
      const w = wrongRef.current;
      const acc = Math.round((c / Math.max(1, c + w)) * 100);
      const completionBonus = passed ? 40 : 0;
      const totalPts = knowledgeRef.current + completionBonus;
      const stars = !passed ? 0 : acc >= 90 ? 3 : acc >= 70 ? 2 : 1;
      const completionPct = Math.min(100, Math.round((c / Math.max(1, targetSequence.length)) * 100));

      setSummaryData({
        passed,
        collected: c,
        mistakes: w,
        totalPoints: totalPts,
        stars,
        knowledgeGained: totalPts,
        sequenceText: levelConfig.items.map((i) => i.arabic).join(' → '),
      });
      setView('summary');

      const nextUnlocked = passed
        ? Math.min(HARF_ADVENTURE_LEVELS.length, Math.max(prog.unlockedLevel, selectedLevelNum + 1))
        : prog.unlockedLevel;

      const updated: AdventureModeProgress = {
        unlockedLevel: nextUnlocked,
        knowledgePoints: prog.knowledgePoints + totalPts,
        levelStars: {
          ...prog.levelStars,
          [selectedLevelNum]: Math.max(prog.levelStars[selectedLevelNum] || 0, stars),
        },
        levelBestScore: {
          ...prog.levelBestScore,
          [selectedLevelNum]: Math.max(prog.levelBestScore[selectedLevelNum] || 0, totalPts),
        },
        levelCompletionPct: {
          ...prog.levelCompletionPct,
          [selectedLevelNum]: Math.max(prog.levelCompletionPct[selectedLevelNum] || 0, completionPct),
        },
      };
      persistProgress(updated);

      if (c > 0) {
        onComplete({
          sessionKey: `harf_adv3d_l${selectedLevelNum}_${learningMode}_${Date.now()}`,
          gameId: 'harf_runner',
          gameName: `Harf Adventure 3D – Level ${selectedLevelNum}`,
          totalQuestions: targetSequence.length,
          correctAnswers: c,
          incorrectAnswers: w,
          accuracy: acc,
          pointsEarned: totalPts,
          starsEarned: stars,
        });
      }
    },
    [
      learningMode,
      levelConfig,
      onComplete,
      persistProgress,
      prog,
      selectedLevelNum,
      sfxEnabled,
      targetSequence.length,
      volume,
    ]
  );

  const handleCollectItem = useCallback(
    (item: AdventureCollectibleItem) => {
      if (hasSubmittedRef.current) return;
      const curTarget = targetSequence[seqIdxRef.current] || levelConfig.items[0];

      if (item.id === curTarget.id) {
        correctRef.current += 1;
        knowledgeRef.current += 20;
        setCorrectCount(correctRef.current);
        setRunKnowledgePts(knowledgeRef.current);
        setCelebrationKey((k) => k + 1);
        setToast({ ok: true, text: `🟩 ${item.label} (+20 Knowledge)` });

        // Trigger instant Big Letter Popup + trimmed Web Audio simultaneously on collection
        const popKey = Date.now() + Math.random();
        setCollectedPopup({ key: popKey, arabic: item.arabic, label: item.label });
        if (popupTimerRef.current !== null) {
          window.clearTimeout(popupTimerRef.current);
        }
        popupTimerRef.current = window.setTimeout(() => {
          setCollectedPopup(null);
          popupTimerRef.current = null;
        }, 680);

        if (correctRef.current >= targetSequence.length) {
          window.setTimeout(() => finishLevel(true), 320);
        } else {
          const nextIdx = seqIdxRef.current + 1;
          seqIdxRef.current = nextIdx;
          setSeqIndex(nextIdx);
        }
      } else {
        // Shield absorbs 1 wrong collision; never counts wrong letter as correct or advances sequence
        if (shieldRef.current) {
          shieldRef.current = false;
          setHasShield(false);
          setToast({
            ok: true,
            text: `🛡️ Shield ne bacha liya! Green Harf pakdein.`,
          });
          return;
        }

        wrongRef.current += 1;
        livesRef.current = Math.max(0, livesRef.current - 1);
        setWrongCount(wrongRef.current);
        setLives(livesRef.current);
        setToast({
          ok: false,
          text: `🟥 Galat Harf (${item.label})! -1 ❤️`,
        });

        if (livesRef.current <= 0) {
          window.setTimeout(() => finishLevel(false), 320);
        }
      }
    },
    [finishLevel, levelConfig.items, targetSequence]
  );

  const handleHitObstacle = useCallback(
    (theme: AdventureTheme) => {
      if (hasSubmittedRef.current) return;
      if (shieldRef.current) {
        shieldRef.current = false;
        setHasShield(false);
        setToast({ ok: true, text: '🛡️ Shield ne obstacle se bacha liya!' });
        return;
      }

      wrongRef.current += 1;
      livesRef.current = Math.max(0, livesRef.current - 1);
      setWrongCount(wrongRef.current);
      setLives(livesRef.current);
      const msgMap: Record<AdventureTheme, string> = {
        jungle: '🌿 Jhaad se takra gaye! -1 ❤️',
        train: '🚂 Train barrier se takkar! -1 ❤️',
        desert: '🏜️ Kaante lag gaye! -1 ❤️',
        road: '🛣️ Gaddhe mein gir gaye! -1 ❤️',
      };
      setToast({ ok: false, text: msgMap[theme] });

      if (livesRef.current <= 0) {
        window.setTimeout(() => finishLevel(false), 320);
      }
    },
    [finishLevel]
  );

  const handleCollectPowerUp = useCallback(
    (powerUp: PowerUpType) => {
      if (hasSubmittedRef.current) return;

      if (powerUp === 'heart') {
        if (livesRef.current < MAX_LIVES) {
          livesRef.current += 1;
          setLives(livesRef.current);
          setToast({ ok: true, text: '❤️ +1 Extra Life!' });
        } else {
          knowledgeRef.current += 10;
          setRunKnowledgePts(knowledgeRef.current);
          setToast({ ok: true, text: '❤️ Full Hearts! +10 Knowledge' });
        }
      } else if (powerUp === 'knowledge_stone') {
        knowledgeRef.current += 25;
        setRunKnowledgePts(knowledgeRef.current);
        setToast({ ok: true, text: '💎 Knowledge Stone! +25 Points' });
      } else if (powerUp === 'shield') {
        shieldRef.current = true;
        setHasShield(true);
        setToast({ ok: true, text: '🛡️ Shield Active! 1 Takkar se Bachav' });
      } else if (powerUp === 'qalam') {
        const curTarget = targetSequence[seqIdxRef.current] || levelConfig.items[0];
        const matchingLetter =
          letters.find((l) => l.id === curTarget.id) ||
          letters.find((l) => l.arabicCharacter === curTarget.arabic) ||
          letters[0];
        if (matchingLetter) {
          setQalamChallengeLetter(matchingLetter);
        } else {
          knowledgeRef.current += 40;
          setRunKnowledgePts(knowledgeRef.current);
          setToast({ ok: true, text: '🖋️ Qalam Bonus! +40 Points' });
        }
      }
    },
    [levelConfig.items, letters, targetSequence]
  );

  const isGamePaused =
    view !== 'playing' || isPaused || showHelpGuide || Boolean(qalamChallengeLetter);

  const handleBackAction = () => {
    stopSpeech();
    setIsPaused(false);
    if (view === 'playing' || view === 'summary') {
      setView('levels');
    } else {
      exitFullscreenSafe();
      onBack();
    }
  };

  return (
    <div className="fixed inset-0 z-[120] bg-[#071D15] flex items-center justify-center overflow-hidden">
      <div className="relative w-full h-[100dvh] max-w-[calc(100dvh*9/16)] overflow-hidden flex flex-col bg-gradient-to-b from-[#0E3628] to-[#071D15]">
        <CelebrationOverlay triggerKey={celebrationKey} reducedMotion={reducedMotion} />

        {/* VIEW 1: DEDICATED LEVEL SELECTION SCREEN */}
        {view === 'levels' && (
          <div className="flex-1 flex flex-col p-3 sm:p-4 gap-2.5 overflow-hidden">
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleBackAction}
                  className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
                  title="Back to Home"
                  aria-label="Back to Home"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowHelpGuide(true)}
                  className="w-8 h-8 rounded-full bg-white/95 text-[#145A42] border border-[#D6AD55] flex items-center justify-center shrink-0"
                  title="Help Guide"
                  aria-label="Help Guide"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-white/95 text-[#103B2E] px-2.5 py-1 rounded-full border border-[#D6AD55]">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-current" /> {totalStars}
                </span>
                <span className="text-[11px] font-extrabold bg-white/95 text-[#103B2E] px-2.5 py-1 rounded-full border border-[#D6AD55]">
                  💎 {prog.knowledgePoints}
                </span>
              </div>
            </div>

            <div className="card-3d-royal text-white rounded-3xl p-3.5 space-y-3 animate-pop flex-1 min-h-0 flex flex-col">
              <div className="flex items-center justify-between gap-2 shrink-0">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                    HARF ADVENTURE 3D • {learningMode.toUpperCase()} MODE
                  </span>
                  <h2 className="text-base sm:text-xl font-extrabold text-white leading-tight">
                    Select Level (01–14)
                  </h2>
                </div>
                <span className="text-[10px] font-extrabold tile-3d-purple px-2.5 py-1 rounded-full text-amber-200">
                  {modeParams.repsPerItem}x Repeat
                </span>
              </div>

              <div className="overflow-y-auto pr-1 grid grid-cols-2 gap-2 flex-1 min-h-0">
                {HARF_ADVENTURE_LEVELS.map((lv) => {
                  const unlocked = lv.level <= prog.unlockedLevel;
                  const stars = prog.levelStars[lv.level] || 0;
                  const best = prog.levelBestScore[lv.level] || 0;
                  const pct = prog.levelCompletionPct[lv.level] || 0;
                  return (
                    <button
                      key={lv.level}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => startAdventureLevel(lv.level)}
                      className={`option-3d-pill rounded-2xl p-2.5 text-left transition flex flex-col justify-between gap-1 ${
                        unlocked
                          ? 'bg-gradient-to-b from-white to-sky-50 border-sky-200 border-b-sky-400 text-[#103B2E]'
                          : 'bg-indigo-950/60 border-indigo-400/30 border-b-indigo-950 text-indigo-200/70 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#145A42]">
                          {unlocked ? `Lvl ${String(lv.level).padStart(2, '0')}` : 'Locked'}
                        </span>
                        {!unlocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <span className="text-xs leading-none">{stars > 0 ? '⭐'.repeat(stars) : '▶'}</span>
                        )}
                      </div>
                      <div className="font-arabic text-lg sm:text-xl font-bold leading-snug text-center py-0.5" dir="rtl">
                        {lv.topic}
                      </div>
                      <div className="text-[10px] font-bold truncate opacity-85">{lv.title}</div>
                      <div className="text-[9px] font-extrabold text-emerald-700 truncate">
                        {ADVENTURE_THEME_META[lv.theme].badge}
                      </div>
                      {unlocked && (
                        <div className="flex items-center justify-between text-[9px] font-extrabold text-sky-700 pt-0.5 border-t border-slate-200/70">
                          <span>Best: {best}</span>
                          <span>{pct}%</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: FULLSCREEN 9:16 3D ADVENTURE GAMEPLAY */}
        {view === 'playing' && (
          <div
            className="relative flex-1 w-full h-full overflow-hidden"
            onPointerDown={() => unlockMobileAudio()}
            onTouchStart={() => unlockMobileAudio()}
          >
            <div className="absolute inset-0">
              <HarfAdventure3DCanvas
                key={`adv3d_${selectedLevelNum}_${runNonce}`}
                levelConfig={levelConfig}
                currentTarget={currentTarget}
                speedUnitsPerSec={modeParams.speedUnitsPerSec}
                rowSpacing={modeParams.rowSpacing}
                distractorChance={modeParams.distractorChance}
                powerUpChance={modeParams.powerUpChance}
                paused={isGamePaused}
                sfxEnabled={sfxEnabled}
                sfxVolume={volume}
                hasShield={hasShield}
                lives={lives}
                maxLives={MAX_LIVES}
                onCollectItem={handleCollectItem}
                onCollectPowerUp={handleCollectPowerUp}
                onHitObstacle={handleHitObstacle}
              />
            </div>

            {/* TOP OVERLAY: ONLY BACK & PAUSE BUTTONS + READABLE HUD */}
            <div className="absolute top-2.5 left-2.5 right-2.5 z-30 flex items-start justify-between gap-2 pointer-events-none">
              <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
                <button
                  type="button"
                  onClick={handleBackAction}
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#103B2E] border-2 border-[#D6AD55] shadow-md flex items-center justify-center"
                  title="Back to Levels"
                  aria-label="Back to Levels"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused(true)}
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#103B2E] border-2 border-[#D6AD55] shadow-md flex items-center justify-center"
                  title="Pause Game"
                  aria-label="Pause Game"
                >
                  <Pause className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1 pointer-events-none">
                <span className="text-[10px] font-extrabold bg-emerald-950/85 text-amber-200 px-2 py-1 rounded-full border border-[#D6AD55]/80 shadow-sm">
                  Lvl {String(selectedLevelNum).padStart(2, '0')} • {correctCount}/{targetSequence.length}
                </span>

                {hasShield && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold bg-sky-500/95 text-white px-2 py-1 rounded-full border border-sky-200 shadow-sm">
                    <Shield className="w-3 h-3" /> Shield
                  </span>
                )}

                <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold bg-white/90 text-[#103B2E] px-2 py-1 rounded-full border border-[#D6AD55] shadow-sm">
                  ⭐ {totalStars}
                </span>

                <span className="text-[10px] font-extrabold bg-white/90 text-[#103B2E] px-2 py-1 rounded-full border border-[#D6AD55] shadow-sm">
                  💎 {runKnowledgePts}
                </span>

                <span className="inline-flex items-center gap-0.5 bg-white/90 px-2 py-1 rounded-full border border-rose-200 shadow-sm">
                  {Array.from({ length: MAX_LIVES }, (_, i) => (
                    <Heart
                      key={i}
                      className={`w-3 h-3 ${i < lives ? 'text-rose-500 fill-current' : 'text-slate-300'}`}
                    />
                  ))}
                </span>
              </div>
            </div>

            {toast && (
              <div
                className={`absolute top-16 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full text-[11px] font-extrabold shadow-md whitespace-nowrap pointer-events-none ${
                  toast.ok ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                }`}
              >
                {toast.text}
              </div>
            )}

            {/* INSTANT BIG LETTER POPUP (SYNCED WITH AUDIO ON COLLECTION) */}
            {collectedPopup && (
              <div
                key={collectedPopup.key}
                className="absolute inset-x-0 top-[20%] z-30 flex flex-col items-center justify-center pointer-events-none animate-harf-popup"
              >
                <div className="bg-gradient-to-b from-emerald-50 to-white/95 border-4 border-emerald-500 shadow-[0_14px_34px_rgba(16,185,129,0.45)] rounded-3xl px-7 py-3 flex flex-col items-center">
                  <span
                    className="font-arabic text-7xl sm:text-8xl font-black text-emerald-700 leading-none drop-shadow-sm"
                    dir="rtl"
                  >
                    {collectedPopup.arabic}
                  </span>
                  <span className="mt-1 text-xs font-extrabold uppercase tracking-wider text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    {collectedPopup.label}
                  </span>
                </div>
              </div>
            )}

            {/* UNOBTRUSIVE BOTTOM CONTROL HINT */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex justify-center pointer-events-none">
              <div className="bg-black/45 backdrop-blur-sm text-white/95 text-[10px] font-bold px-3 py-1 rounded-full border border-white/15">
                🟩 Pakdein • 🟥 Bachein • 👈 Swipe 👉 • 👆 Jump
              </div>
            </div>

            {/* PAUSE OVERLAY */}
            {isPaused && !showHelpGuide && !qalamChallengeLetter && (
              <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="max-w-xs w-full card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] border-2 border-[#D6AD55] rounded-3xl p-5 text-center space-y-3 shadow-2xl animate-pop">
                  <div className="text-2xl">⏸️</div>
                  <h3 className="text-lg font-extrabold">Game Paused</h3>
                  <button
                    type="button"
                    onClick={() => setIsPaused(false)}
                    className="btn-3d w-full bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold py-3 rounded-2xl text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" /> Resume
                  </button>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleBackAction}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                    >
                      All Levels
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: LEVEL COMPLETION / GAME OVER SUMMARY */}
        {view === 'summary' && summaryData && (
          <div className="flex-1 flex flex-col justify-center p-4">
            <div className="card-3d-royal text-white rounded-3xl p-5 text-center space-y-3 animate-pop">
              <div className="text-3xl tracking-widest">
                {summaryData.passed ? '⭐'.repeat(summaryData.stars) : '💔'}
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  {summaryData.passed
                    ? `MashaAllah! ${levelConfig.title} Complete`
                    : 'Game Over — Dobara Koshish Karein!'}
                </h2>
                <p className="text-xs font-bold text-amber-200 mt-0.5" dir="rtl">
                  Sequence: {summaryData.sequenceText}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="tile-3d-teal rounded-xl p-2 text-white">
                  <div className="text-[10px] text-emerald-100 font-bold">Collected</div>
                  <div className="text-base font-extrabold">
                    {summaryData.collected}/{targetSequence.length}
                  </div>
                </div>
                <div className="tile-3d-amber rounded-xl p-2 text-white">
                  <div className="text-[10px] text-amber-100 font-bold">Mistakes</div>
                  <div className="text-base font-extrabold">{summaryData.mistakes}</div>
                </div>
                <div className="tile-3d-purple rounded-xl p-2 text-white">
                  <div className="text-[10px] text-purple-100 font-bold">Knowledge</div>
                  <div className="text-base font-extrabold">{summaryData.totalPoints}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {summaryData.passed && selectedLevelNum < HARF_ADVENTURE_LEVELS.length ? (
                  <button
                    type="button"
                    onClick={() => startAdventureLevel(selectedLevelNum + 1)}
                    className="btn-3d bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-4 h-4 fill-current" /> Next Level ({selectedLevelNum + 1})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setView('levels')}
                    className="btn-3d bg-gradient-to-b from-sky-400 to-blue-600 border border-sky-200 border-b-blue-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm"
                  >
                    All Levels
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startAdventureLevel(selectedLevelNum)}
                  className="btn-3d bg-gradient-to-b from-amber-300 to-amber-500 border border-amber-100 border-b-amber-800 text-[#103B2E] font-extrabold py-2.5 px-3 rounded-2xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                </button>
              </div>
            </div>
          </div>
        )}

      {/* POWER-UP & COLOR HELP GUIDE MODAL */}
      {showHelpGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3"
          onClick={dismissHelpGuide}
        >
          <div
            className="max-w-sm w-full card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] border-2 border-[#D6AD55] rounded-3xl p-4 space-y-2.5 shadow-2xl animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Harf Adventure Guide 📖</h3>
              <button
                type="button"
                onClick={dismissHelpGuide}
                className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center"
                aria-label="Close Guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 text-xs font-bold">
              <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-2 flex items-center gap-2">
                <span className="text-lg">🟩</span>
                <span><strong>Green Harf</strong>: Sahi Harf hai — isse pakdein!</span>
              </div>
              <div className="bg-rose-50 border border-rose-300 rounded-xl p-2 flex items-center gap-2">
                <span className="text-lg">🟥</span>
                <span><strong>Red Harf</strong>: Galat Harf hai — isse bachein (-1 ❤️)!</span>
              </div>
              <div className="bg-pink-50 border border-pink-300 rounded-xl p-2 flex items-center gap-2">
                <span className="text-lg">❤️</span>
                <span><strong>Heart</strong>: +1 Extra Life milta hai (Max 5).</span>
              </div>
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-2 flex items-center gap-2">
                <span className="text-lg">💎</span>
                <span><strong>Knowledge Stone</strong>: +25 Knowledge Points milte hain.</span>
              </div>
              <div className="bg-sky-50 border border-sky-300 rounded-xl p-2 flex items-center gap-2">
                <span className="text-lg">🛡️</span>
                <span><strong>Shield</strong>: 1 Galat Harf ki takkar se bachata hai.</span>
              </div>
              <div className="bg-purple-50 border border-purple-300 rounded-xl p-2 flex items-center gap-2">
                <span className="text-lg">🖋️</span>
                <span><strong>Qalam</strong>: 1 Harf likhne ka bonus (+50 Points)!</span>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissHelpGuide}
              className="btn-3d w-full bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold py-2.5 rounded-2xl text-sm"
            >
              Samajh Gaya — Khelein! ▶
            </button>
          </div>
        </div>
      )}

      {/* QALAM 1-LETTER WRITING BONUS MODAL */}
      {qalamChallengeLetter && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="max-w-sm w-full bg-white rounded-3xl border-2 border-[#D6AD55] p-3 space-y-2 shadow-2xl animate-pop">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#145A42]">
                🖋️ Qalam Bonus (+50 Knowledge Points)!
              </span>
              <button
                type="button"
                onClick={() => {
                  knowledgeRef.current += 25;
                  setRunKnowledgePts(knowledgeRef.current);
                  setQalamChallengeLetter(null);
                  setToast({ ok: true, text: '🖋️ Qalam Bonus! +25 Points' });
                }}
                className="text-[11px] font-bold text-slate-500 underline"
              >
                Skip (+25)
              </button>
            </div>
            <ArabicWritingPractice
              letters={[qalamChallengeLetter]}
              learningMode={learningMode}
              volume={volume}
              muted={muted}
              disablePersistence
              onCompletedOne={() => {
                knowledgeRef.current += 50;
                setRunKnowledgePts(knowledgeRef.current);
                setToast({ ok: true, text: '🖋️ Qalam Writing Complete! +50 Points' });
              }}
              onExitWriteMode={() => setQalamChallengeLetter(null)}
            />
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
