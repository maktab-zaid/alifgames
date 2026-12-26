import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Info, Volume2 } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { playCelebrationChime, playGentleHintTone, playTeachingAudioByKey } from '../../services/voiceService';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface HarfMatchingGameProps {
  letters: QaidahLetter[];
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

export const HarfMatchingGame: React.FC<HarfMatchingGameProps> = ({
  letters,
  volume,
  muted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [pairCount, setPairCount] = useState<number>(6);
  const [roundSeed, setRoundSeed] = useState(1);

  const roundLetters = useMemo(() => {
    const active = letters.filter((l) => l.active);
    const uniqueByName: QaidahLetter[] = [];
    const seen = new Set<string>();
    for (const l of [...active].sort(() => Math.random() - 0.5)) {
      if (!seen.has(l.romanName)) {
        seen.add(l.romanName);
        uniqueByName.push(l);
      }
      if (uniqueByName.length >= pairCount) break;
    }
    return uniqueByName;
  }, [letters, pairCount, roundSeed]);

  const leftColumn = useMemo(
    () => [...roundLetters].sort(() => Math.random() - 0.5),
    [roundLetters]
  );
  const rightColumn = useMemo(
    () => [...roundLetters].sort(() => Math.random() - 0.5),
    [roundLetters]
  );

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>('harf_matching')
  );

  useEffect(() => {
    if (!result) {
      playTeachingAudioByKey('inst_harf_matching', { volume, muted });
    }
  }, [roundSeed]);

  const tryMatch = (leftId: string, rightId: string) => {
    if (matchedIds.includes(leftId) || matchedIds.includes(rightId)) return;

    if (leftId === rightId) {
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setCelebrationKey((k) => k + 1);
      playCelebrationChime(volume, muted);
      setFeedback({ ok: true, text: 'MashaAllah! Bahut Khoob! Bilkul Sahi.' });

      if (nextMatched.length === roundLetters.length) {
        const totalAttempts = roundLetters.length + wrongAttempts;
        const accuracy = Math.round((roundLetters.length / Math.max(1, totalAttempts)) * 100);
        const payload: GameResultPayload = {
          sessionKey: `harf_matching_${roundSeed}_${Date.now()}`,
          gameId: 'harf_matching',
          gameName: 'GAME 03 – Harf Matching',
          totalQuestions: roundLetters.length,
          correctAnswers: roundLetters.length,
          incorrectAnswers: wrongAttempts,
          accuracy,
          pointsEarned: roundLetters.length * 10,
          starsEarned: calculateStars(accuracy),
        };
        setTimeout(() => {
          saveScreenResult('harf_matching', payload);
          setResult(payload);
          onComplete(payload);
        }, 900);
      }
    } else {
      setWrongAttempts((w) => w + 1);
      setSelectedLeftId(null);
      playGentleHintTone(volume, muted);
      setFeedback({ ok: false, text: 'Koi Baat Nahi! Dobara Seekhenge.' });
    }
  };

  const handleRetry = (nextCount = pairCount) => {
    clearScreenResult('harf_matching');
    setPairCount(nextCount);
    setRoundSeed((s) => s + 1);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongAttempts(0);
    setCelebrationKey(0);
    setFeedback(null);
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
          clearScreenResult('harf_matching');
          onNext?.();
        }}
        onRetry={() => handleRetry(pairCount)}
        onBackToLevel={() => {
          clearScreenResult('harf_matching');
          onBack();
        }}
      />
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-3">
      <CelebrationOverlay triggerKey={celebrationKey} reducedMotion={reducedMotion} />

      <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
        <button
          onClick={() => {
            clearScreenResult('harf_matching');
            onBack();
          }}
          className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
          title="Back to Level"
          aria-label="Back to Level"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 text-xs bg-white/90 border border-slate-200 rounded-xl px-2 py-1">
          <span className="font-bold text-slate-600">Pairs:</span>
          {[5, 6, 8, 10].map((cnt) => (
            <button
              key={cnt}
              type="button"
              onClick={() => handleRetry(cnt)}
              className={`px-2.5 py-0.5 rounded-lg font-bold border transition ${
                pairCount === cnt
                  ? 'bg-[#145A42] text-white border-[#145A42]'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#145A42]'
              }`}
            >
              {cnt}
            </button>
          ))}
        </div>
      </div>

      <div className="card-3d-royal text-white rounded-3xl p-3.5 sm:p-5 space-y-3">
        <div className="text-center">
          <span className="text-[10px] font-extrabold uppercase tracking-wider tile-3d-purple text-amber-200 px-3 py-0.5 rounded-full inline-block">
            GAME 03 – HARF MATCHING ({matchedIds.length}/{roundLetters.length})
          </span>
          <div className="flex items-center justify-center gap-2 mt-1">
            <h2 className="text-sm sm:text-lg font-extrabold text-white drop-shadow">
              Arabic Harf ko Roman Urdu Naam se Milayein
            </h2>
            <button
              type="button"
              onClick={() => playTeachingAudioByKey('inst_harf_matching', { volume, muted })}
              className="w-7 h-7 rounded-full tile-3d-teal text-white flex items-center justify-center shrink-0"
              title="Suno"
              aria-label="Suno"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 items-start">
          <div className="space-y-2">
            <div className="h-5 flex items-center justify-center text-[11px] font-extrabold text-sky-200 uppercase whitespace-nowrap">
              Arabic
            </div>
            {leftColumn.map((item) => {
              const isMatched = matchedIds.includes(item.id);
              const isSelected = selectedLeftId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable={!isMatched}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', item.id);
                    setSelectedLeftId(item.id);
                  }}
                  onClick={() => !isMatched && setSelectedLeftId(item.id)}
                  disabled={isMatched}
                  className={`option-3d-pill w-full h-14 sm:h-16 px-4 rounded-2xl font-arabic text-3xl flex items-center justify-center touch-manipulation focus:outline-none ${
                    isMatched
                      ? 'bg-gradient-to-b from-emerald-400 to-green-600 border-emerald-200 border-b-green-900 text-white opacity-85'
                      : isSelected
                      ? 'bg-gradient-to-b from-amber-400 to-orange-500 border-amber-200 border-b-orange-800 text-white ring-2 ring-amber-200'
                      : 'bg-gradient-to-b from-white to-sky-50 border-sky-300 border-b-sky-500 text-[#103B2E]'
                  }`}
                >
                  {item.arabicCharacter}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="h-5 flex items-center justify-center text-[11px] font-extrabold text-sky-200 uppercase whitespace-nowrap">
              Naam
            </div>
            {rightColumn.map((item) => {
              const isMatched = matchedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const draggedId = e.dataTransfer.getData('text/plain');
                    if (draggedId) tryMatch(draggedId, item.id);
                  }}
                  onClick={() => {
                    if (selectedLeftId) tryMatch(selectedLeftId, item.id);
                  }}
                  disabled={isMatched}
                  className={`w-full h-14 sm:h-16 px-4 rounded-2xl border-2 font-bold text-base flex items-center justify-center gap-2 transition touch-manipulation focus:outline-none ${
                    isMatched
                      ? 'bg-[#E9F5EE] border-[#145A42]/40 text-[#145A42]'
                      : 'bg-white border-slate-200 hover:border-[#D6AD55] text-[#103B2E]'
                  }`}
                >
                  {isMatched && <CheckCircle2 className="w-4 h-4 text-[#145A42]" />}
                  <span>{item.romanName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl p-3.5 text-sm font-bold text-center border flex items-center justify-center gap-2 ${
              feedback.ok
                ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                : 'bg-amber-50 border-amber-300 text-amber-900 animate-gentle-shake'
            }`}
          >
            {!feedback.ok && <Info className="w-4 h-4 shrink-0 text-amber-600" />}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>
    </div>
  );
};
