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
  const [learnTab, setLearnTab] = useState<'dekho' | 'suno' | 'bolo'>('dekho');
  const [exampleSlide, setExampleSlide] = useState(0);

  const ruleText = ruleOverride || level.ruleText;
  const LESSON_KEY_BY_LEVEL: Record<number, string> = {
    2: 'lesson_harf_huruf',
    3: 'lesson_hamza',
    4: 'lesson_nuqta',
    5: 'lesson_saakin',
    6: 'lesson_mufrad',
    7: 'lesson_murakkabat',
    8: 'lesson_mufrad_murakkabat',
    9: 'lesson_zabar',
    10: 'lesson_zer',
    11: 'lesson_pesh',
    12: 'lesson_harkat_master',
    13: 'lesson_read_combine',
    14: 'lesson_alif_maddah',
    15: 'lesson_yaa_maddah',
    16: 'lesson_waaw_maddah',
    17: 'lesson_maddah_master',
    18: 'lesson_khadi_harkaat',
    19: 'lesson_huruf_e_leen',
    20: 'lesson_grand_challenge',
  };
  const lessonAudioKey =
    LESSON_KEY_BY_LEVEL[level.levelNumber] || `lesson_${level.id.replace('-', '_')}`;

  useEffect(() => {
    setExampleSlide(0);
    setLearnTab('dekho');
    return () => stopSpeech();
  }, [level.id]);

  useEffect(() => {
    if (learnTab === 'suno' && !muted) {
      playTeachingAudioByKey(lessonAudioKey, { volume, muted });
    }
  }, [learnTab]);

  const handlePlayExample = async (id: string) => {
    setActiveExId(id);
    setVoiceNotice('');
    const res = await playTeachingAudioByKey(id, { volume, muted });
    if (res.source === 'not_uploaded') {
      setVoiceNotice('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0"
          title="Back to Levels"
          aria-label="Back to Levels"
        >
          <ArrowLeft className="w-4 h-4" />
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

      <div className="card-3d-royal text-white rounded-3xl p-3.5 md:p-5 space-y-3">
        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] sm:text-xs font-extrabold text-white">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setLearnTab('dekho');
            }}
            className={`rounded-xl py-1.5 px-2 transition ${
              learnTab === 'dekho' ? 'tile-3d-blue ring-2 ring-amber-300' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            👀 1. Dekho
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setLearnTab('suno');
            }}
            className={`rounded-xl py-1.5 px-2 transition ${
              learnTab === 'suno' ? 'tile-3d-teal ring-2 ring-amber-300' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            🔊 2. Suno
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setLearnTab('bolo');
            }}
            className={`rounded-xl py-1.5 px-2 transition ${
              learnTab === 'bolo' ? 'tile-3d-purple ring-2 ring-amber-300' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            🗣️ 3. Bolo
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              LEVEL {String(level.levelNumber).padStart(2, '0')} • TAKHTI {level.takhtiNumber}
            </span>
            <h2 className="text-lg md:text-xl font-extrabold text-white leading-tight drop-shadow">
              {level.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => playTeachingAudioByKey(lessonAudioKey, { volume, muted })}
            className="btn-3d inline-flex items-center gap-1.5 bg-gradient-to-b from-amber-400 to-orange-500 border border-amber-200 border-b-orange-800 text-[#103B2E] text-[11px] font-extrabold px-3 py-1.5 rounded-full shrink-0"
            title="Rule & Matlab Suno"
          >
            <Volume2 className="w-3.5 h-3.5" /> Matlab Suno
          </button>
        </div>

        {/* Original Qaidah Rule */}
        <div className="stage-3d-inset rounded-2xl p-3 text-[#103B2E] text-xs sm:text-sm font-bold leading-snug">
          "{ruleText}"
        </div>

        {/* Teacher Verification Notice if applicable */}
        {level.teacherVerificationNote && (
          <div className="flex items-start gap-2 bg-amber-400/20 border border-amber-300/40 text-amber-100 rounded-xl p-2 text-[11px]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-300 mt-0.5" />
            <span>{level.teacherVerificationNote}</span>
          </div>
        )}

        {/* Horizontal Slide Examples (Zero Vertical Scroll) */}
        {learnTab !== 'bolo' ? (() => {
          const perSlide = 2;
          const totalSlides = Math.max(1, Math.ceil(level.examples.length / perSlide));
          const safeSlide = Math.min(exampleSlide, totalSlides - 1);
          const visibleExamples = level.examples.slice(safeSlide * perSlide, safeSlide * perSlide + perSlide);
          return (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-sky-200">
                <span>
                  {learnTab === 'dekho'
                    ? 'Tap karke dekhein aur sunein:'
                    : 'Rule sunne ke baad har example tap karke sunein:'}
                </span>
                {totalSlides > 1 && (
                  <span>
                    Slide {safeSlide + 1}/{totalSlides}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 animate-pop" key={`${learnTab}_${safeSlide}`}>
                {visibleExamples.map((ex) => {
                  const active = activeExId === ex.id;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => handlePlayExample(ex.id)}
                      className={`option-3d-pill text-left rounded-2xl p-3 flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-gradient-to-b from-emerald-400 to-green-600 border-emerald-200 border-b-green-900 text-white ring-2 ring-amber-300'
                          : 'bg-white text-[#103B2E] border-sky-200 border-b-sky-400'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-xs font-extrabold ${active ? 'text-white' : 'text-[#145A42]'}`}>
                          {ex.romanLabel}
                        </div>
                        <div className={`text-[11px] mt-0.5 line-clamp-2 ${active ? 'text-emerald-50' : 'text-slate-600'}`}>
                          {ex.explanation}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span dir="rtl" className="font-arabic text-2xl sm:text-3xl">
                          {ex.arabic}
                        </span>
                        <Volume2 className="w-4 h-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
              {totalSlides > 1 && (
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={safeSlide === 0}
                    onClick={() => setExampleSlide((s) => Math.max(0, s - 1))}
                    className="btn-3d bg-white/15 border border-white/25 border-b-black/30 text-white text-[11px] font-extrabold px-3 py-1 rounded-xl disabled:opacity-40"
                  >
                    ◀ Prev Slide
                  </button>
                  <button
                    type="button"
                    disabled={safeSlide >= totalSlides - 1}
                    onClick={() => setExampleSlide((s) => Math.min(totalSlides - 1, s + 1))}
                    className="btn-3d bg-sky-500 border border-sky-300 border-b-blue-900 text-white text-[11px] font-extrabold px-3 py-1 rounded-xl disabled:opacity-40"
                  >
                    Next Slide ▶
                  </button>
                </div>
              )}
              {voiceNotice && (
                <p className="text-xs text-amber-300 font-semibold">{voiceNotice}</p>
              )}
            </div>
          );
        })() : (
          <div className="stage-3d-inset rounded-2xl p-3.5 text-[#103B2E] space-y-2 animate-pop">
            <div className="text-xs font-extrabold text-[#145A42]">
              📖 Yaad Karo aur Padho (Read &amp; Memorize — No Recording Needed)
            </div>
            <div className="flex flex-wrap gap-2 justify-center" dir="rtl">
              {level.examples.slice(0, 6).map((ex) => (
                <span
                  key={ex.id}
                  className="bg-sky-50 border border-sky-200 rounded-xl px-3 py-1.5 font-arabic text-2xl text-[#103B2E]"
                >
                  {ex.arabic}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-600 text-center">
              Upar diye gaye Qaidah rule ko 3 baar padh kar yaad karein, phir neeche Play Level button dabayein!
            </p>
          </div>
        )}

        <div className="flex justify-end pt-1">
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
            className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white text-xs sm:text-sm font-extrabold shadow-lg ring-2 ring-[#D6AD55] animate-next-wiggle"
          >
            <span className="animate-hand-point text-base" aria-hidden="true">👆</span>
            <CheckCircle2 className="w-4 h-4" />
            <span>Play Level {String(level.levelNumber).padStart(2, '0')} Games ▶</span>
          </button>
        </div>
      </div>
    </div>
  );
};
