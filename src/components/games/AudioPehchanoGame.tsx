import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Info, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import { speakLetterTeachingAudio, stopSpeech } from '../../services/voiceService';
import { calculateStars, GameResultScreen } from './GameResultScreen';
import { useQuestionEngine } from '../../hooks/useQuestionEngine';
import { CelebrationOverlay } from '../CelebrationOverlay';
import {
  clearScreenResult,
  loadScreenResult,
  saveScreenResult,
} from '../../services/storageService';

interface AudioPehchanoGameProps {
  letters: QaidahLetter[];
  initialVolume: number;
  initialMuted: boolean;
  reducedMotion: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_Q = 10;

export const AudioPehchanoGame: React.FC<AudioPehchanoGameProps> = ({
  letters,
  initialVolume,
  initialMuted,
  reducedMotion,
  nextLabel,
  onNext,
  onComplete,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(1);
  const [volume, setVolume] = useState(initialVolume);
  const [muted, setMuted] = useState(initialMuted);
  const [audioSource, setAudioSource] = useState<
    'loading' | 'recorded_audio' | 'not_uploaded' | 'muted'
  >('loading');
  const [result, setResult] = useState<GameResultPayload | null>(() =>
    loadScreenResult<GameResultPayload>('audio_pehchano')
  );

  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);

  const questions = useMemo(() => {
    const shuffled = [...activeLetters].sort(() => Math.random() - 0.5).slice(0, TOTAL_Q);
    return shuffled.map((target) => {
      const distractors = activeLetters
        .filter((l) => l.id !== target.id && l.romanName !== target.romanName)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors].sort(() => Math.random() - 0.5);
      return { target, options };
    });
  }, [activeLetters, roundSeed]);

  const engine = useQuestionEngine({
    totalQuestions: questions.length,
    storageKey: 'audio_pehchano',
    volume,
    muted,
    onFinish: (correctCount, incorrectCount) => {
      stopSpeech();
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const payload: GameResultPayload = {
        sessionKey: `audio_pehchano_${roundSeed}_${Date.now()}`,
        gameId: 'audio_pehchano',
        gameName: 'GAME 02 – Audio Pehchano',
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        accuracy,
        pointsEarned: correctCount * 10,
        starsEarned: calculateStars(accuracy),
      };
      saveScreenResult('audio_pehchano', payload);
      setResult(payload);
      onComplete(payload);
    },
  });

  const current = questions[engine.index];

  const playCurrentAudio = async (userInitiated = false) => {
    if (!current) return;
    setAudioSource('loading');
    const res = await speakLetterTeachingAudio(current.target, { volume, muted, userInitiated });
    setAudioSource(res.source);
  };

  useEffect(() => {
    if (!result && current) {
      playCurrentAudio(false);
    }
  }, [engine.index, roundSeed, result]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const handleRetry = () => {
    clearScreenResult('audio_pehchano');
    setRoundSeed((s) => s + 1);
    setResult(null);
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
          clearScreenResult('audio_pehchano');
          onNext?.();
        }}
        onRetry={handleRetry}
        onBackToLevel={() => {
          clearScreenResult('audio_pehchano');
          onBack();
        }}
      />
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
            className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
            title="Back to Level"
            aria-label="Back to Level"
          >
            <ArrowLeft className="w-4 h-4" />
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

        <span className="text-xs font-extrabold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full">
          Question {engine.index + 1} / {questions.length}
        </span>
      </div>

      <div className="card-3d-royal text-white rounded-3xl p-3.5 sm:p-5 space-y-3">
        <div className="text-center">
          <span className="text-[10px] font-extrabold uppercase tracking-wider tile-3d-purple text-amber-200 px-3 py-0.5 rounded-full inline-block">
            GAME 02 – AUDIO PEHCHANO
          </span>
          <h2 className="text-base sm:text-xl font-extrabold text-white mt-1.5 drop-shadow">
            Audio Sunein aur Sahi Harf Chunein
          </h2>
        </div>

        <div className="stage-3d-inset rounded-3xl p-3.5 sm:p-4 text-center space-y-2.5 text-[#103B2E]">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => playCurrentAudio(true)}
              className="btn-3d inline-flex items-center gap-2 bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold px-5 py-2.5 rounded-2xl text-sm"
            >
              <Volume2 className="w-4 h-4" />
              <span>Play Audio</span>
            </button>

            <button
              type="button"
              onClick={() => playCurrentAudio(true)}
              className="btn-3d inline-flex items-center gap-1.5 bg-gradient-to-b from-sky-400 to-blue-600 border border-sky-200 border-b-blue-900 text-white font-extrabold px-3.5 py-2.5 rounded-2xl text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay
            </button>

            <button
              type="button"
              onClick={() => {
                const nextMuted = !muted;
                setMuted(nextMuted);
                if (nextMuted) stopSpeech();
              }}
              className="btn-3d inline-flex items-center gap-1 bg-white border border-slate-300 border-b-slate-400 text-[#103B2E] px-3 py-2.5 rounded-2xl text-xs font-extrabold"
            >
              {muted ? <VolumeX className="w-4 h-4 text-amber-600" /> : <Volume2 className="w-4 h-4 text-[#145A42]" />}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-slate-600">
            <span>Volume:</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="accent-[#145A42] w-24"
            />
          </div>

          {audioSource === 'recorded_audio' && (
            <div className="text-[11px] font-bold text-emerald-700">
              Admin Recorded Audio Playing ✅
            </div>
          )}
          {audioSource === 'muted' && (
            <div className="text-[11px] font-bold text-amber-700">
              Audio is muted — click Unmute to listen.
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5" dir="rtl">
          {current.options.map((opt) => {
            const picked = engine.feedback?.selectedValue === opt.id;
            const right = opt.id === current.target.id;
            let style = 'bg-gradient-to-b from-purple-500 to-indigo-700 border-purple-300 border-b-indigo-950 text-white';
            if (engine.feedback) {
              if (right && (engine.feedback.isCorrect || engine.revealCorrect))
                style = 'bg-gradient-to-b from-emerald-400 to-green-600 border-emerald-200 border-b-green-900 text-white ring-2 ring-amber-300';
              else if (picked && !engine.feedback.isCorrect)
                style = 'bg-gradient-to-b from-amber-400 to-orange-600 border-amber-200 border-b-orange-900 text-white animate-gentle-shake';
              else style = 'bg-indigo-950/70 border-indigo-400/50 border-b-indigo-950 text-indigo-100 opacity-85';
            }

            return (
              <button
                key={`${engine.index}_${opt.id}`}
                type="button"
                disabled={engine.isTransitioning}
                onClick={() => engine.submitAnswer(opt.id, opt.id === current.target.id)}
                className={`option-3d-pill py-4 rounded-2xl font-arabic text-4xl focus:outline-none ${style}`}
              >
                {opt.arabicCharacter}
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
              {engine.feedback.message}{' '}
              {!engine.feedback.isCorrect && `(${current.target.romanName}: ${current.target.arabicCharacter})`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
