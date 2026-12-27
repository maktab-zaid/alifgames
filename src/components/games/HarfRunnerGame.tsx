import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Brain,
  Heart,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameResultPayload, LearningMode, QaidahLetter } from '../../types/qaidah';
import { CelebrationOverlay } from '../CelebrationOverlay';
import {
  AdventureCollectibleItem,
  getAdventureModeParams,
  HARF_ADVENTURE_LEVELS,
} from '../../data/harfAdventureLevels';
import { HarfAdventure3DCanvas, PowerUpType } from './HarfAdventure3DCanvas';
import { playTeachingAudioByKey, stopSpeech } from '../../services/voiceService';
import {
  playCollectCorrectSfx,
  playLevelCompleteSfx,
  playPowerUpSfx,
  playWrongSfx,
} from '../../services/sfxService';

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

const MAX_LIVES = 5;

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

  // Dedicated Level Selection screen vs Active 3D Runner
  const [view, setView] = useState<'levels' | 'playing' | 'summary'>('levels');
  const [selectedLevelNum, setSelectedLevelNum] = useState<number>(() =>
    loadAdventureProgress(storageKey).unlockedLevel
  );

  // Independent SFX toggle (pronunciation uses global muted/volume)
  const [sfxEnabled, setSfxEnabled] = useState(true);

  // Active level gameplay state
  const [seqIndex, setSeqIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [score, setScore] = useState(0);
  const [runKnowledgePts, setRunKnowledgePts] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [hasShield, setHasShield] = useState(false);
  const [qalamBonusActive, setQalamBonusActive] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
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
  const scoreRef = useRef(0);
  const knowledgeRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const shieldRef = useRef(false);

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
  const nextTarget = seqIndex + 1 < targetSequence.length ? targetSequence[seqIndex + 1] : null;

  useEffect(() => {
    return () => stopSpeech();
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

  const startAdventureLevel = (lvlNum: number) => {
    stopSpeech();
    setSelectedLevelNum(lvlNum);
    seqIdxRef.current = 0;
    setSeqIndex(0);
    correctRef.current = 0;
    setCorrectCount(0);
    wrongRef.current = 0;
    setWrongCount(0);
    scoreRef.current = 0;
    setScore(0);
    knowledgeRef.current = 0;
    setRunKnowledgePts(0);
    livesRef.current = MAX_LIVES;
    setLives(MAX_LIVES);
    shieldRef.current = false;
    setHasShield(false);
    setQalamBonusActive(false);
    setToast(null);
    setSummaryData(null);
    setView('playing');
  };

  const finishLevel = useCallback(
    (passed: boolean) => {
      stopSpeech();
      const c = correctRef.current;
      const w = wrongRef.current;
      const acc = Math.round((c / Math.max(1, c + w)) * 100);
      const completionBonus = passed ? 40 : 0;
      const totalPts = scoreRef.current + completionBonus;
      const stars = !passed ? 0 : acc >= 90 ? 3 : acc >= 70 ? 2 : 1;
      const completionPct = Math.min(100, Math.round((c / Math.max(1, targetSequence.length)) * 100));

      if (passed) {
        playLevelCompleteSfx(sfxEnabled, volume);
      }

      setSummaryData({
        passed,
        collected: c,
        mistakes: w,
        totalPoints: totalPts,
        stars,
        knowledgeGained: knowledgeRef.current,
        sequenceText: levelConfig.items.map((i) => i.arabic).join(' → '),
      });
      setView('summary');

      const nextUnlocked = passed
        ? Math.min(HARF_ADVENTURE_LEVELS.length, Math.max(prog.unlockedLevel, selectedLevelNum + 1))
        : prog.unlockedLevel;

      const updated: AdventureModeProgress = {
        unlockedLevel: nextUnlocked,
        knowledgePoints: prog.knowledgePoints + knowledgeRef.current,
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
      const curTarget = targetSequence[seqIdxRef.current] || levelConfig.items[0];
      if (item.id === curTarget.id) {
        correctRef.current += 1;
        scoreRef.current += 20;
        knowledgeRef.current += 10;
        setCorrectCount(correctRef.current);
        setScore(scoreRef.current);
        setRunKnowledgePts(knowledgeRef.current);
        setCelebrationKey((k) => k + 1);
        setToast({ ok: true, text: `MashaAllah! ${item.label} (+20 pts)` });

        playCollectCorrectSfx(sfxEnabled, volume);
        if (item.audioKey) {
          stopSpeech();
          void playTeachingAudioByKey(item.audioKey, { volume, muted });
        }

        if (correctRef.current >= targetSequence.length) {
          window.setTimeout(() => finishLevel(true), 320);
        } else {
          const nextIdx = seqIdxRef.current + 1;
          seqIdxRef.current = nextIdx;
          setSeqIndex(nextIdx);
        }
      } else {
        // Protection Shield absorbs 1 wrong collision without counting it as correct
        if (shieldRef.current) {
          shieldRef.current = false;
          setHasShield(false);
          playPowerUpSfx(sfxEnabled, volume);
          setToast({
            ok: true,
            text: `🛡️ Shield Saved You! Target abhi bhi ${curTarget.arabic} (${curTarget.label}) hai.`,
          });
          return;
        }

        wrongRef.current += 1;
        livesRef.current = Math.max(0, livesRef.current - 1);
        scoreRef.current = Math.max(0, scoreRef.current - 5);
        setWrongCount(wrongRef.current);
        setLives(livesRef.current);
        setScore(scoreRef.current);
        playWrongSfx(sfxEnabled, volume);
        setToast({
          ok: false,
          text: `Yeh ${item.label} hai — ${curTarget.arabic} (${curTarget.label}) collect karein!`,
        });

        if (livesRef.current <= 0) {
          window.setTimeout(() => finishLevel(false), 320);
        }
      }
    },
    [finishLevel, levelConfig.items, muted, sfxEnabled, targetSequence, volume]
  );

  const handleCollectPowerUp = useCallback(
    (powerUp: PowerUpType) => {
      playPowerUpSfx(sfxEnabled, volume);
      if (powerUp === 'knowledge_stone') {
        knowledgeRef.current += 25;
        scoreRef.current += 15;
        setRunKnowledgePts(knowledgeRef.current);
        setScore(scoreRef.current);
        setToast({ ok: true, text: '💎 Knowledge Stone! +25 Knowledge Points' });
      } else if (powerUp === 'qalam') {
        scoreRef.current += 30;
        setScore(scoreRef.current);
        setQalamBonusActive(true);
        setToast({ ok: true, text: '🖋️ Qalam Bonus! +30 Points' });
      } else if (powerUp === 'shield') {
        shieldRef.current = true;
        setHasShield(true);
        setToast({ ok: true, text: '🛡️ Protection Shield Active!' });
      }
    },
    [sfxEnabled, volume]
  );

  const totalKnowledgeDisplay = prog.knowledgePoints + runKnowledgePts;
  const knowledgeRank = Math.floor(totalKnowledgeDisplay / 100) + 1;
  const knowledgeMeterPct = totalKnowledgeDisplay % 100;

  return (
    <div className="max-w-3xl mx-auto space-y-2">
      <CelebrationOverlay triggerKey={celebrationKey} reducedMotion={reducedMotion} />

      {/* Top HUD */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              stopSpeech();
              if (view === 'playing' || view === 'summary') setView('levels');
              else onBack();
            }}
            className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
            title={view === 'levels' ? 'Back to Home' : 'Back to Levels'}
            aria-label={view === 'levels' ? 'Back to Home' : 'Back to Levels'}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Independent SFX Toggle */}
          <button
            type="button"
            onClick={() => setSfxEnabled((v) => !v)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border inline-flex items-center gap-1 ${
              sfxEnabled
                ? 'bg-emerald-800 text-amber-200 border-[#D6AD55]'
                : 'bg-white/90 text-slate-500 border-slate-300'
            }`}
            title="Toggle Game Sound Effects"
          >
            {sfxEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>SFX</span>
          </button>
        </div>

        {/* Knowledge Growth Meter */}
        <div className="flex items-center gap-1.5 bg-white/95 border border-[#D6AD55] rounded-full px-2.5 py-1 shadow-sm">
          <Brain className="w-3.5 h-3.5 text-purple-600 shrink-0" />
          <div className="leading-none">
            <div className="text-[9px] font-extrabold text-[#103B2E]">
              Knowledge Lvl {knowledgeRank} ({totalKnowledgeDisplay})
            </div>
            <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-0.5">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-emerald-500 transition-all"
                style={{ width: `${knowledgeMeterPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* VIEW 1: DEDICATED LEVEL SELECTION SCREEN */}
      {view === 'levels' && (
        <div className="card-3d-royal text-white rounded-3xl p-3.5 sm:p-5 space-y-3 animate-pop max-h-[78dvh] flex flex-col">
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

          <div className="overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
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
      )}

      {/* VIEW 2: ACTIVE 3D ADVENTURE GAMEPLAY */}
      {view === 'playing' && (
        <div className="bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] rounded-3xl border-2 border-[#D6AD55] p-2.5 sm:p-3 space-y-2 shadow-xl">
          {/* Top Target & Next Target Banner */}
          <div className="bg-[#E9F5EE] border border-[#145A42]/30 rounded-2xl px-3 py-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                dir="rtl"
                className="w-11 h-11 rounded-xl bg-white border-2 border-[#145A42] flex items-center justify-center font-arabic text-3xl text-[#103B2E] shrink-0 shadow-sm"
              >
                {currentTarget.arabic}
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-[11px] font-extrabold text-[#103B2E] flex items-center gap-1.5 flex-wrap">
                  <span>
                    TARGET: {currentTarget.arabic} ({currentTarget.label})
                  </span>
                  <span className="bg-[#145A42] text-amber-200 px-1.5 py-0.5 rounded-full text-[9px]">
                    {correctCount}/{targetSequence.length}
                  </span>
                </div>
                <div className="text-[10px] font-bold text-slate-600 mt-0.5 flex items-center gap-2">
                  {nextTarget ? (
                    <span>
                      NEXT: <strong className="font-arabic text-sm text-[#145A42]">{nextTarget.arabic}</strong> ({nextTarget.label})
                    </span>
                  ) : (
                    <span>Final Target!</span>
                  )}
                  {hasShield && (
                    <span className="inline-flex items-center gap-0.5 text-sky-700 font-extrabold">
                      <Shield className="w-3 h-3" /> Shield
                    </span>
                  )}
                  {qalamBonusActive && (
                    <span className="inline-flex items-center gap-0.5 text-amber-700 font-extrabold">
                      <Sparkles className="w-3 h-3" /> Qalam
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-extrabold bg-white px-2 py-0.5 rounded-full border border-slate-200 text-[#103B2E]">
                ⭐ {score}
              </span>
              <span className="inline-flex items-center gap-0.5 bg-white px-1.5 py-0.5 rounded-full border border-rose-200">
                {Array.from({ length: MAX_LIVES }, (_, i) => (
                  <Heart
                    key={i}
                    className={`w-3 h-3 ${i < lives ? 'text-rose-500 fill-current' : 'text-slate-300'}`}
                  />
                ))}
              </span>
              {currentTarget.audioKey && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    void playTeachingAudioByKey(currentTarget.audioKey!, { volume, muted });
                  }}
                  className="w-8 h-8 rounded-full bg-[#145A42] text-white flex items-center justify-center shrink-0"
                  title="Suno"
                  aria-label="Suno"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <HarfAdventure3DCanvas
              levelConfig={levelConfig}
              currentTarget={currentTarget}
              speedUnitsPerSec={modeParams.speedUnitsPerSec}
              rowSpacing={modeParams.rowSpacing}
              distractorChance={modeParams.distractorChance}
              powerUpChance={modeParams.powerUpChance}
              paused={view !== 'playing'}
              sfxEnabled={sfxEnabled}
              sfxVolume={volume}
              hasShield={hasShield}
              onCollectItem={handleCollectItem}
              onCollectPowerUp={handleCollectPowerUp}
            />

            {toast && (
              <div
                className={`absolute top-2 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full text-[11px] font-extrabold shadow-md whitespace-nowrap pointer-events-none ${
                  toast.ok
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-100 text-amber-950 border border-amber-400'
                }`}
              >
                {toast.text}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-bold text-[#145A42] px-1">
            <span>👈 Swipe Left / Right 👉 to move • 👆 Swipe Up to Jump</span>
            <span className="font-extrabold">💎 Stone • 🖋️ Qalam • 🛡️ Shield</span>
          </div>
        </div>
      )}

      {/* VIEW 3: LEVEL COMPLETION SUMMARY */}
      {view === 'summary' && summaryData && (
        <div className="card-3d-royal text-white rounded-3xl p-4 sm:p-5 text-center space-y-3 animate-pop">
          <div className="text-3xl tracking-widest">
            {summaryData.stars > 0 ? '⭐'.repeat(summaryData.stars) : '📖'}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white">
              {summaryData.passed
                ? `MashaAllah! ${levelConfig.title} Complete`
                : 'Koi Baat Nahi! Dobara Koshish Karein'}
            </h2>
            <p className="text-xs font-bold text-amber-200 mt-0.5" dir="rtl">
              Sequence: {summaryData.sequenceText}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-center">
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
              <div className="text-base font-extrabold">+{summaryData.knowledgeGained}</div>
            </div>
            <div className="tile-3d-blue rounded-xl p-2 text-white">
              <div className="text-[10px] text-sky-100 font-bold">Points</div>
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
              <RotateCcw className="w-3.5 h-3.5" /> Play Again
            </button>
          </div>

          <button
            type="button"
            onClick={() => setView('levels')}
            className="text-xs font-bold text-sky-200 hover:text-white underline"
          >
            Level Selection Menu
          </button>
        </div>
      )}
    </div>
  );
};
