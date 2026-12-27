import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { CelebrationOverlay } from '../CelebrationOverlay';
import {
  playBalloonPopSound,
  playGentleHintTone,
  speakLetterTeachingAudio,
  stopSpeech,
} from '../../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface HarfHuntGameProps {
  letters: QaidahLetter[];
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

interface FloatingBalloon {
  uid: number;
  letter: QaidahLetter;
  xPct: number;
  yPct: number;
  speed: number;
  colorClass: string;
}

const HARFS_PER_GAME = 5;
const POPS_PER_HARF = 5;

const BALLOON_COLORS = [
  'from-rose-400 to-red-600 border-rose-200 border-b-red-900',
  'from-sky-400 to-blue-600 border-sky-200 border-b-blue-900',
  'from-amber-400 to-orange-600 border-amber-200 border-b-orange-900',
  'from-emerald-400 to-green-600 border-emerald-200 border-b-green-900',
  'from-purple-400 to-violet-700 border-purple-200 border-b-violet-950',
];

export const HarfHuntGame: React.FC<HarfHuntGameProps> = ({
  letters,
  volume,
  muted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(1);
  const [harfIdx, setHarfIdx] = useState(0);
  const [popsForCurrent, setPopsForCurrent] = useState(0);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [balloons, setBalloons] = useState<FloatingBalloon[]>([]);
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>('harf_hunt')
  );

  const nextUidRef = useRef(1);
  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);

  // 5 target Harfs per game; cycling through all 28/29 letters across replays
  const targetHarfs = useMemo(() => {
    if (activeLetters.length === 0) return [];
    const offset = ((roundSeed - 1) * HARFS_PER_GAME) % activeLetters.length;
    const rotated = [...activeLetters.slice(offset), ...activeLetters.slice(0, offset)];
    return rotated.slice(0, Math.min(HARFS_PER_GAME, rotated.length));
  }, [activeLetters, roundSeed]);

  const currentTarget = targetHarfs[harfIdx] || targetHarfs[0];

  useEffect(() => {
    if (currentTarget && !result) {
      speakLetterTeachingAudio(currentTarget, { volume, muted });
    }
    return () => stopSpeech();
  }, [harfIdx, roundSeed, result]);

  const makeBalloon = (forceTarget: boolean): FloatingBalloon => {
    const pool = activeLetters.length > 0 ? activeLetters : targetHarfs;
    const pick =
      forceTarget && currentTarget
        ? currentTarget
        : pool[Math.floor(Math.random() * pool.length)] || currentTarget;
    const uid = nextUidRef.current++;
    return {
      uid,
      letter: pick,
      xPct: 10 + Math.random() * 78,
      yPct: 98 + Math.random() * 14,
      speed: 0.35 + Math.random() * 0.28,
      colorClass: BALLOON_COLORS[uid % BALLOON_COLORS.length],
    };
  };

  // Seed initial rising wave whenever target Harf changes (2-3 target balloons visible immediately)
  useEffect(() => {
    if (result || !currentTarget) return;
    const initial: FloatingBalloon[] = [
      { ...makeBalloon(true), yPct: 68, xPct: 22 },
      { ...makeBalloon(false), yPct: 76, xPct: 48 },
      { ...makeBalloon(true), yPct: 84, xPct: 74 },
      { ...makeBalloon(true), yPct: 94, xPct: 35 },
      { ...makeBalloon(false), yPct: 100, xPct: 62 },
      { ...makeBalloon(false), yPct: 108, xPct: 84 },
    ];
    setBalloons(initial);
  }, [harfIdx, roundSeed, Boolean(result), currentTarget?.id]);

  // Smooth slow upward balloon animation + keep 2-3 target balloons active on screen
  useEffect(() => {
    if (result || !currentTarget) return;
    const interval = window.setInterval(() => {
      setBalloons((prev) => {
        const moved = prev
          .map((b) => ({ ...b, yPct: b.yPct - b.speed }))
          .filter((b) => b.yPct > -18);

        let targetCount = moved.filter((b) => b.letter.id === currentTarget.id && b.yPct > 12).length;
        while (moved.length < 6) {
          const needTarget = targetCount < 3;
          if (needTarget) targetCount++;
          moved.push(makeBalloon(needTarget));
        }
        return moved;
      });
    }, 45);
    return () => window.clearInterval(interval);
  }, [result, currentTarget?.id]);

  const handlePopBalloon = (balloon: FloatingBalloon) => {
    if (!currentTarget || result) return;

    if (balloon.letter.id === currentTarget.id) {
      playBalloonPopSound(volume, muted);
      setBalloons((prev) => prev.filter((b) => b.uid !== balloon.uid));
      setCelebrationKey((k) => k + 1);
      const nextPops = popsForCurrent + 1;

      if (nextPops >= POPS_PER_HARF) {
        if (harfIdx + 1 < targetHarfs.length) {
          setFeedbackMsg(`MashaAllah! ${currentTarget.romanName} 5x Popped! Agla Harf!`);
          setPopsForCurrent(0);
          setHarfIdx((i) => i + 1);
          window.setTimeout(() => setFeedbackMsg(null), 900);
        } else {
          const totalPops = targetHarfs.length * POPS_PER_HARF;
          const accuracy = Math.round((totalPops / Math.max(1, totalPops + wrongTaps)) * 100);
          const payload: GameResultPayload = {
            sessionKey: `harf_hunt_${roundSeed}_${Date.now()}`,
            gameId: 'harf_hunt',
            gameName: 'GAME 05 – Balloon Harf Pop',
            totalQuestions: totalPops,
            correctAnswers: totalPops,
            incorrectAnswers: wrongTaps,
            accuracy,
            pointsEarned: totalPops * 10,
            starsEarned: calculateStars(accuracy),
          };
          stopSpeech();
          saveScreenResult('harf_hunt', payload);
          setResult(payload);
          onComplete(payload);
        }
      } else {
        setPopsForCurrent(nextPops);
        setFeedbackMsg(`Sahi! (${nextPops}/${POPS_PER_HARF})`);
        window.setTimeout(() => setFeedbackMsg(null), 550);
      }
    } else {
      setWrongTaps((w) => w + 1);
      playGentleHintTone(volume, muted);
      setFeedbackMsg(`Yeh ${balloon.letter.romanName} hai — "${currentTarget.romanName}" fodein!`);
      window.setTimeout(() => setFeedbackMsg(null), 850);
    }
  };

  const handleRetry = () => {
    clearScreenResult('harf_hunt');
    setRoundSeed((s) => s + 1);
    setHarfIdx(0);
    setPopsForCurrent(0);
    setWrongTaps(0);
    setFeedbackMsg(null);
    setResult(null);
  };

  if (result) {
    return (
      <GameResultScreen
        result={result}
        nextLabel={nextLabel}
        volume={volume}
        muted={muted}
        onNext={() => {
          clearScreenResult('harf_hunt');
          onNext?.();
        }}
        onRetry={handleRetry}
        onBackToLevel={() => {
          clearScreenResult('harf_hunt');
          onBack();
        }}
      />
    );
  }

  if (!currentTarget) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-2">
      <CelebrationOverlay triggerKey={celebrationKey} reducedMotion={reducedMotion} />

      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
          title="Back to Level"
          aria-label="Back to Level"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-extrabold tile-3d-purple text-amber-200 px-2.5 py-1 rounded-full">
            Harf {harfIdx + 1} / {targetHarfs.length}
          </span>
          <span className="text-[11px] font-extrabold tile-3d-teal text-white px-2.5 py-1 rounded-full">
            Pop: {popsForCurrent} / {POPS_PER_HARF}
          </span>
        </div>
      </div>

      <div className="card-3d-royal text-white rounded-3xl p-2.5 sm:p-4 space-y-2">
        {/* Top Target Harf Banner */}
        <div className="stage-3d-inset rounded-2xl px-3 py-2 flex items-center justify-between gap-2 text-[#103B2E]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              dir="rtl"
              className="w-12 h-12 rounded-2xl bg-[#E9F5EE] border-2 border-[#145A42] flex items-center justify-center font-arabic text-3xl text-[#103B2E] shrink-0"
            >
              {currentTarget.arabicCharacter}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700">
                Is Harf Ke Balloons Fodein (5x)
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#103B2E] truncate">
                "{currentTarget.romanName}"
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => speakLetterTeachingAudio(currentTarget, { volume, muted })}
            className="btn-3d w-9 h-9 rounded-full bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white flex items-center justify-center shrink-0"
            title="Suno"
            aria-label="Suno"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Rising Balloons Sky Arena */}
        <div className="relative h-[310px] sm:h-[360px] w-full rounded-2xl bg-gradient-to-b from-[#0b1f44] via-[#13326b] to-[#1e498d] border-2 border-sky-400/50 overflow-hidden select-none">
          {balloons.map((b) => (
            <button
              key={b.uid}
              type="button"
              onClick={() => handlePopBalloon(b)}
              style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-16 h-[78px] sm:w-[70px] sm:h-[84px] rounded-[50%_50%_50%_50%/55%_55%_45%_45%] bg-gradient-to-b ${b.colorClass} border-2 border-b-4 shadow-[0_10px_18px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center active:scale-110 transition-transform touch-manipulation cursor-pointer`}
            >
              <span className="w-3.5 h-5 rounded-full bg-white/40 absolute top-2 left-2.5 rotate-[-25deg] pointer-events-none" />
              <span dir="rtl" className="font-arabic text-3xl text-white drop-shadow leading-none">
                {b.letter.arabicCharacter}
              </span>
              <span className="w-2.5 h-1.5 bg-white/75 rounded-b-md absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
              <span className="w-0.5 h-4 bg-white/55 absolute -bottom-5 left-1/2 -translate-x-1/2" />
            </button>
          ))}

          {feedbackMsg && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/75 border border-amber-300 text-amber-100 text-[11px] font-extrabold px-3 py-1 rounded-full whitespace-nowrap shadow-lg">
              {feedbackMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
