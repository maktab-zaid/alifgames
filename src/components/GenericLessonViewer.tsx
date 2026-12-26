import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  AlertTriangle,
} from 'lucide-react';
import { LevelCurriculum } from '../types/qaidah';
import {
  pauseSpeech,
  playTeachingAudioByKey,
  resumeSpeech,
  stopSpeech,
} from '../services/voiceService';

interface GenericLessonViewerProps {
  level: LevelCurriculum;
  ruleOverride?: string;
  volume: number;
  muted: boolean;
  onCompleteLesson: () => void;
  onStartFirstGame?: () => void;
  onBack: () => void;
}

export const GenericLessonViewer: React.FC<GenericLessonViewerProps> = ({
  level,
  ruleOverride,
  volume,
  muted,
  onCompleteLesson,
  onStartFirstGame,
  onBack,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [activeExId, setActiveExId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState('');

  const ruleText = ruleOverride || level.ruleText;
  const lessonAudioKey = `lesson_${level.id.replace('-', '_')}`;

  useEffect(() => {
    if (!muted) {
      playTeachingAudioByKey(lessonAudioKey, { volume, muted });
    }
    return () => stopSpeech();
  }, [level.id]);

  const handlePlayExample = async (id: string) => {
    setActiveExId(id);
    setVoiceNotice('');
    const res = await playTeachingAudioByKey(id, { volume, muted });
    if (res.source === 'not_uploaded') {
      setVoiceNotice('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="btn-3d inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] px-3.5 py-1.5 rounded-full shadow-md"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Levels
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              setIsPaused(false);
              const res = await playTeachingAudioByKey(lessonAudioKey, { volume, muted });
              if (res.source === 'not_uploaded') setVoiceNotice('');
            }}
            className="inline-flex items-center gap-1 text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3 py-1.5 rounded-xl"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Replay Rule
          </button>
          <button
            type="button"
            onClick={() => {
              if (isPaused) {
                resumeSpeech();
                setIsPaused(false);
              } else {
                pauseSpeech();
                setIsPaused(true);
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
        </div>
      </div>

      <div className="card-3d-royal text-white rounded-3xl p-4 md:p-6 space-y-4">
        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] sm:text-xs font-extrabold text-white">
          <div className="tile-3d-blue rounded-xl py-1.5 px-2">👀 1. Dekho</div>
          <div className="tile-3d-teal rounded-xl py-1.5 px-2">🔊 2. Suno</div>
          <div className="tile-3d-purple rounded-xl py-1.5 px-2">🗣️ 3. Bolo</div>
        </div>
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            LEVEL {String(level.levelNumber).padStart(2, '0')} • TAKHTI {level.takhtiNumber}
          </span>
          <h2 className="text-xl md:text-2xl font-extrabold text-white mt-0.5 drop-shadow">
            {level.title}
          </h2>
        </div>

        {/* Original Qaidah Rule */}
        <div className="stage-3d-inset rounded-2xl p-4 text-[#103B2E] text-sm sm:text-base font-bold leading-relaxed">
          "{ruleText}"
        </div>

        {/* Teacher Verification Notice if applicable */}
        {level.teacherVerificationNote && (
          <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3.5 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>{level.teacherVerificationNote}</span>
          </div>
        )}

        {/* Visual Examples */}
        <div>
          <h3 className="text-sm font-extrabold text-[#103B2E] mb-3">
            Arabic Examples (Tap to Listen & Repeat):
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {level.examples.map((ex) => {
              const active = activeExId === ex.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handlePlayExample(ex.id)}
                  className={`text-left rounded-2xl p-4 border-2 transition flex items-center justify-between gap-4 ${
                    active
                      ? 'bg-[#E9F5EE] border-[#145A42] ring-2 ring-[#D6AD55]/40'
                      : 'bg-[#F7F9F6] border-slate-200 hover:border-[#145A42]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-extrabold text-[#145A42]">{ex.romanLabel}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{ex.explanation}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span dir="rtl" className="font-arabic text-3xl text-[#103B2E]">
                      {ex.arabic}
                    </span>
                    <Volume2 className="w-4 h-4 text-[#145A42]" />
                  </div>
                </button>
              );
            })}
          </div>
          {voiceNotice && (
            <p className="text-xs text-amber-700 font-semibold mt-2">{voiceNotice}</p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={() => {
              stopSpeech();
              onCompleteLesson();
              if (onStartFirstGame) {
                onStartFirstGame();
              } else {
                onBack();
              }
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#145A42] to-emerald-600 hover:from-[#103B2E] hover:to-[#145A42] text-white text-sm font-extrabold shadow-lg ring-2 ring-[#D6AD55] animate-next-wiggle"
          >
            <span className="animate-hand-point text-lg" aria-hidden="true">👆</span>
            <CheckCircle2 className="w-4 h-4" />
            <span>Complete Lesson &amp; Start Game 01</span>
          </button>
        </div>
      </div>
    </div>
  );
};
