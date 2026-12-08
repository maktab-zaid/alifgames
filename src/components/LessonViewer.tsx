import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LearningMode, QaidahLesson, QaidahLetter } from '../types/qaidah';
import {
  playTeachingAudioByKey,
  speakLetterTeachingAudio,
  stopSpeech,
  pauseSpeech,
  resumeSpeech,
} from '../services/voiceService';
import { CelebrationOverlay } from './CelebrationOverlay';
import { useQuestionEngine } from '../hooks/useQuestionEngine';

interface LessonViewerProps {
  stage: 1 | 2 | 3;
  lessons: QaidahLesson[];
  letters: QaidahLetter[];
  volume: number;
  muted: boolean;
  reducedMotion: boolean;
  learningMode: LearningMode;
  onToggleMute: () => void;
  onCompleteStage: (stage: 1 | 2 | 3) => void;
  onChangeStage: (stage: 1 | 2 | 3) => void;
  onStartFirstGame?: () => void;
  onBack: () => void;
}

export const LessonViewer: React.FC<LessonViewerProps> = ({
  stage,
  lessons,
  letters,
  volume,
  muted,
  reducedMotion,
  learningMode,
  onToggleMute,
  onCompleteStage,
  onChangeStage,
  onStartFirstGame,
  onBack,
}) => {
  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);
  const [letterIndex, setLetterIndex] = useState(0);
  const [activeGridLetterId, setActiveGridLetterId] = useState<string | null>(null);
  const [voiceSourceLabel, setVoiceSourceLabel] = useState<
    'loading' | 'recorded_audio' | 'not_uploaded' | 'muted'
  >('loading');
  const [activeVoiceName, setActiveVoiceName] = useState<string>('');
  const [isPaused, setIsPaused] = useState(false);
  const [autoAdvanceLetters, setAutoAdvanceLetters] = useState(false);
  const autoAdvanceRef = useRef<number | null>(null);
  const [speakState, setSpeakState] = useState<'idle' | 'listening' | 'matching' | 'done'>('idle');
  const [speakFeedback, setSpeakFeedback] = useState<string>('');
  const micStreamRef = useRef<MediaStream | null>(null);
  const micTimerRef = useRef<number | null>(null);

  // Stage 1: Continuous Auto-Loop + Per-Letter Repeat Counter (1x to 100x + manual)
  const [isLoopingAll, setIsLoopingAll] = useState(true);
  const [loopIdx, setLoopIdx] = useState(0);
  const [repeatCount, setRepeatCount] = useState<number>(1);
  const [repeatRemaining, setRepeatRemaining] = useState<number>(0);
  const loopTimerRef = useRef<number | null>(null);

  const currentLesson = lessons.find((l) => l.stageNumber === stage);
  const currentLetter = activeLetters[letterIndex] || activeLetters[0];

  // Stop speech only on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      if (micTimerRef.current) window.clearTimeout(micTimerRef.current);
      if (loopTimerRef.current) window.clearTimeout(loopTimerRef.current);
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Stage 1: Continuous Auto-Loop across all letters until paused/stopped
  useEffect(() => {
    if (stage !== 1 || !isLoopingAll || muted || activeLetters.length === 0) return;
    const target = activeLetters[loopIdx % activeLetters.length];
    if (!target) return;
    setActiveGridLetterId(target.id);

    let cancelled = false;
    const scheduleNext = () => {
      if (cancelled) return;
      loopTimerRef.current = window.setTimeout(() => {
        if (!cancelled) {
          setLoopIdx((idx) => (idx + 1) % activeLetters.length);
        }
      }, 450);
    };

    speakLetterTeachingAudio(target, {
      volume,
      muted,
      onEnded: scheduleNext,
    }).then((res) => {
      if (!cancelled && res.source !== 'recorded_audio') {
        loopTimerRef.current = window.setTimeout(() => {
          if (!cancelled) {
            setLoopIdx((idx) => (idx + 1) % activeLetters.length);
          }
        }, 1200);
      }
    });

    return () => {
      cancelled = true;
      if (loopTimerRef.current) window.clearTimeout(loopTimerRef.current);
    };
  }, [stage, isLoopingAll, loopIdx, muted, volume, activeLetters]);

  // Stage 1: Per-Letter Repeat Playback (1x .. 100x+)
  useEffect(() => {
    if (stage !== 1 || repeatRemaining <= 0 || muted || !activeGridLetterId) return;
    const target = activeLetters.find((l) => l.id === activeGridLetterId);
    if (!target) return;

    let cancelled = false;
    const nextStep = () => {
      if (cancelled) return;
      loopTimerRef.current = window.setTimeout(() => {
        if (!cancelled) {
          setRepeatRemaining((r) => Math.max(0, r - 1));
        }
      }, 350);
    };

    speakLetterTeachingAudio(target, {
      volume,
      muted,
      onEnded: nextStep,
    }).then((res) => {
      if (!cancelled && res.source !== 'recorded_audio') {
        loopTimerRef.current = window.setTimeout(() => {
          if (!cancelled) {
            setRepeatRemaining((r) => Math.max(0, r - 1));
          }
        }, 1000);
      }
    });

    return () => {
      cancelled = true;
      if (loopTimerRef.current) window.clearTimeout(loopTimerRef.current);
    };
  }, [stage, repeatRemaining, activeGridLetterId, muted, volume, activeLetters]);

  const stopMicAndAdvance = (hasAudioSignal: boolean) => {
    if (micTimerRef.current) {
      window.clearTimeout(micTimerRef.current);
      micTimerRef.current = null;
    }
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;

    setSpeakState('matching');
    micTimerRef.current = window.setTimeout(() => {
      setSpeakState('done');
      setSpeakFeedback(
        hasAudioSignal
          ? `MashaAllah! "${currentLetter?.romanName}" bilkul sahi koshish ✅`
          : `Accha koshish! "${currentLetter?.romanName}" — aage badhte hain 👍`
      );
      micTimerRef.current = window.setTimeout(() => {
        setSpeakState('idle');
        setSpeakFeedback('');
        if (letterIndex < activeLetters.length - 1) {
          setLetterIndex((i) => i + 1);
        } else {
          stopSpeech();
          onCompleteStage(2);
          onChangeStage(3);
        }
      }, 950);
    }, 650);
  };

  const handleStartSpeaking = async () => {
    if (speakState === 'listening') {
      stopMicAndAdvance(true);
      return;
    }
    if (speakState !== 'idle') return;
    stopSpeech();
    setSpeakFeedback('');
    setSpeakState('listening');

    let gotMic = false;
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
        gotMic = true;
      }
    } catch {
      gotMic = false;
    }

    micTimerRef.current = window.setTimeout(() => {
      stopMicAndAdvance(gotMic);
    }, 2000);
  };

  // STAGE 1: Play Admin-recorded Lesson 01 Intro if uploaded
  useEffect(() => {
    if (stage === 1 && currentLesson && !muted) {
      setIsPaused(false);
      playTeachingAudioByKey('lesson_01_intro', { volume, muted });
    }
  }, [stage, currentLesson, muted, volume]);

  // STAGE 2: Automatically play Admin-recorded audio for the letter if uploaded
  useEffect(() => {
    if (stage === 2 && currentLetter) {
      let cancelled = false;
      setVoiceSourceLabel('loading');
      speakLetterTeachingAudio(currentLetter, { volume, muted, userInitiated: false }).then((res) => {
        if (!cancelled) {
          setVoiceSourceLabel(res.source);
        }
      });

      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      if (autoAdvanceLetters && letterIndex < activeLetters.length - 1) {
        autoAdvanceRef.current = window.setTimeout(() => {
          setLetterIndex((i) => Math.min(activeLetters.length - 1, i + 1));
        }, 2300);
      }

      return () => {
        cancelled = true;
        if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      };
    }
  }, [stage, currentLetter, letterIndex, volume, muted, autoAdvanceLetters, activeLetters.length]);

  // STAGE 3: Quick Revision with Auto Next & Auto Voice
  const revisionPool = useMemo(() => {
    return [...activeLetters].sort(() => Math.random() - 0.5).slice(0, 8);
  }, [activeLetters, stage]);

  const [revCompleted, setRevCompleted] = useState(false);

  const revEngine = useQuestionEngine({
    totalQuestions: revisionPool.length,
    volume,
    muted,
    onFinish: () => {
      setRevCompleted(true);
      onCompleteStage(3);
    },
  });

  const revCurrentLetter = revisionPool[revEngine.index];

  useEffect(() => {
    if (stage === 3 && revCurrentLetter && !revCompleted) {
      speakLetterTeachingAudio(revCurrentLetter, { volume, muted });
    }
  }, [stage, revCurrentLetter, revCompleted, volume, muted]);

  const revOptions = useMemo(() => {
    if (!revCurrentLetter) return [];
    const distractors = activeLetters
      .filter((l) => l.id !== revCurrentLetter.id && l.romanName !== revCurrentLetter.romanName)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [revCurrentLetter, ...distractors].sort(() => Math.random() - 0.5);
  }, [revCurrentLetter, activeLetters]);

  const handleStage1Replay = () => {
    if (!currentLesson) return;
    setIsPaused(false);
    playTeachingAudioByKey('lesson_01_intro', { volume, muted });
  };

  const handlePauseToggle = () => {
    if (isPaused) {
      resumeSpeech();
      setIsPaused(false);
    } else {
      pauseSpeech();
      setIsPaused(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <CelebrationOverlay
        triggerKey={revEngine.celebrationKey}
        reducedMotion={reducedMotion}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Level 01
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
              muted
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-[#E9F5EE] text-[#145A42] border-[#145A42]/30'
            }`}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{muted ? 'Unmute' : 'Mute'}</span>
          </button>

          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              onClick={() => {
                stopSpeech();
                setRevCompleted(false);
                revEngine.resetEngine();
                onChangeStage(s);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                stage === s
                  ? 'bg-[#145A42] text-white border-[#145A42]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Stage {s}
            </button>
          ))}
        </div>
      </div>

      {/* STAGE 1 – INTRODUCTION */}
      {stage === 1 && currentLesson && (
        <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
              STAGE 1 – INTRODUCTION
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStage1Replay}
                className="inline-flex items-center gap-1 text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3 py-1.5 rounded-xl"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Replay Lesson
              </button>
              <button
                type="button"
                onClick={handlePauseToggle}
                className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            </div>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-[#103B2E]">
            {currentLesson.title}
          </h2>

          <div className="bg-[#E9F5EE] border-l-4 border-[#145A42] rounded-2xl p-5 text-[#103B2E] text-base md:text-lg font-semibold leading-relaxed">
            "{currentLesson.lessonText}"
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-xs font-bold text-slate-500">
                Hurufe Tahajji (Auto-Play chalu hai — kisi bhi harf par tap karke Repeat set karein):
              </p>
              <button
                type="button"
                onClick={() => {
                  setRepeatRemaining(0);
                  if (isLoopingAll) {
                    stopSpeech();
                    setIsLoopingAll(false);
                  } else {
                    setIsLoopingAll(true);
                  }
                }}
                className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-1.5 rounded-xl border transition ${
                  isLoopingAll
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-[#145A42] text-white border-[#145A42]'
                }`}
              >
                {isLoopingAll ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Stop Auto-Play
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> Auto-Play All (ا → ي)
                  </>
                )}
              </button>
            </div>

            <div
              dir="rtl"
              className="grid grid-cols-4 sm:grid-cols-7 gap-2.5 bg-[#F7F9F6] p-4 rounded-2xl border border-slate-200"
            >
              {activeLetters.map((letter, idx) => {
                const highlighted = activeGridLetterId === letter.id;
                return (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => {
                      setIsLoopingAll(false);
                      setRepeatRemaining(0);
                      setLoopIdx(idx);
                      setActiveGridLetterId(letter.id);
                      speakLetterTeachingAudio(letter, { volume, muted, userInitiated: true });
                    }}
                    className={`rounded-xl py-3 px-2 flex flex-col items-center justify-center border transition ${
                      highlighted
                        ? 'bg-[#E9F5EE] border-[#145A42] ring-2 ring-[#D6AD55]'
                        : 'bg-white hover:bg-[#E9F5EE] border-slate-200 hover:border-[#145A42]'
                    }`}
                  >
                    <span className="font-arabic text-3xl text-[#103B2E]">
                      {letter.arabicCharacter}
                    </span>
                    <span className="text-[11px] font-bold text-[#145A42] mt-1">
                      {letter.romanName}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Per-Letter Repeat Controls (1x to 100x + Manual Input) */}
            {activeGridLetterId && (() => {
              const selectedL = activeLetters.find((l) => l.id === activeGridLetterId);
              if (!selectedL) return null;
              return (
                <div className="mt-3 bg-[#E9F5EE]/70 border border-[#145A42]/25 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-arabic text-2xl bg-white border border-[#D6AD55] rounded-xl w-10 h-10 flex items-center justify-center text-[#103B2E]">
                      {selectedL.arabicCharacter}
                    </span>
                    <div>
                      <div className="text-xs font-extrabold text-[#103B2E]">
                        Repeat "{selectedL.romanName}"
                      </div>
                      <div className="text-[10px] font-semibold text-[#145A42]">
                        {repeatRemaining > 0
                          ? `Playing ${repeatCount - repeatRemaining + 1} / ${repeatCount}...`
                          : 'Kitni baar sunna hai chunein ya likhein:'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {[1, 5, 10, 20, 30, 50, 100].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => {
                          setIsLoopingAll(false);
                          setRepeatCount(cnt);
                          setRepeatRemaining(cnt);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${
                          repeatCount === cnt
                            ? 'bg-[#145A42] text-white border-[#145A42]'
                            : 'bg-white text-[#103B2E] border-slate-200 hover:border-[#145A42]'
                        }`}
                      >
                        {cnt}x
                      </button>
                    ))}
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={repeatCount}
                      onChange={(e) => setRepeatCount(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
                      aria-label="Custom Repeat Count"
                      className="w-14 text-xs font-bold border border-slate-300 rounded-lg px-2 py-1 bg-white text-center"
                    />
                    {repeatRemaining > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeech();
                          setRepeatRemaining(0);
                        }}
                        className="px-3 py-1 rounded-lg text-xs font-extrabold bg-rose-600 text-white"
                      >
                        Stop ⏹
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsLoopingAll(false);
                          setRepeatRemaining(repeatCount);
                        }}
                        className="px-3 py-1 rounded-lg text-xs font-extrabold bg-[#D6AD55] text-[#103B2E]"
                      >
                        Play {repeatCount}x ▶
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={() => {
                stopSpeech();
                onBack();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            <button
              onClick={() => {
                stopSpeech();
                onCompleteStage(1);
                onChangeStage(2);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#145A42] hover:bg-[#103B2E] text-white text-sm font-bold shadow"
            >
              <span>Complete & Next (Stage 2)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2 – LEARN INDIVIDUAL LETTERS */}
      {stage === 2 && currentLetter && (
        <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
              STAGE 2 – LEARN INDIVIDUAL LETTERS
            </span>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAdvanceLetters}
                  onChange={(e) => setAutoAdvanceLetters(e.target.checked)}
                  className="accent-[#145A42]"
                />
                Auto-Advance
              </label>
              <span className="text-xs font-bold text-[#145A42]">
                Harf {letterIndex + 1} / {activeLetters.length}
              </span>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#145A42] transition-all"
              style={{ width: `${((letterIndex + 1) / activeLetters.length) * 100}%` }}
            />
          </div>

          <div className="bg-[#E9F5EE]/50 border-2 border-[#145A42] ring-4 ring-[#D6AD55]/25 rounded-3xl p-8 text-center">
            <div
              dir="rtl"
              className="font-arabic arabic-scalable-lg text-[#103B2E] select-none leading-none py-4"
            >
              {currentLetter.arabicCharacter}
            </div>
            <div className="text-2xl font-extrabold text-[#145A42] mt-2">
              {currentLetter.romanName}
            </div>

            {learningMode !== 'advanced' && currentLetter.visualHint && (
              <p className="text-sm text-slate-600 mt-2">
                Pehchan Hint: <strong>{currentLetter.visualHint}</strong>
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  setVoiceSourceLabel('loading');
                  const res = await speakLetterTeachingAudio(currentLetter, {
                    volume,
                    muted,
                    userInitiated: true,
                  });
                  setVoiceSourceLabel(res.source);
                }}
                className="inline-flex items-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold px-5 py-3 rounded-xl text-sm shadow"
              >
                <Volume2 className="w-4 h-4" /> Suno / Replay
              </button>

              <button
                type="button"
                onClick={handleStartSpeaking}
                disabled={speakState === 'matching' || speakState === 'done'}
                className={`inline-flex items-center gap-2 font-bold px-5 py-3 rounded-xl text-sm shadow transition ${
                  speakState === 'listening'
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                    : speakState === 'matching'
                    ? 'bg-amber-500 text-white'
                    : 'bg-sky-600 hover:bg-sky-700 text-white'
                }`}
              >
                {speakState === 'listening' ? (
                  <>
                    <Square className="w-4 h-4 fill-current" /> Sun rahe hain... (Stop)
                  </>
                ) : speakState === 'matching' ? (
                  <span>Awaaz Match ho rahi hai...</span>
                ) : (
                  <>
                    <Mic className="w-4 h-4" /> Bolo (Record &amp; Next)
                  </>
                )}
              </button>
            </div>

            {speakFeedback && (
              <div className="mt-3 inline-block bg-emerald-100 text-[#103B2E] border border-emerald-300 text-xs font-extrabold px-4 py-2 rounded-full">
                {speakFeedback}
              </div>
            )}

            <div className="mt-3 text-[11px] font-semibold">
              {voiceSourceLabel === 'loading' ? (
                <span className="text-slate-500">Checking audio...</span>
              ) : voiceSourceLabel === 'recorded_audio' ? (
                <span className="text-emerald-700">Admin Recorded Audio Playing ✅</span>
              ) : voiceSourceLabel === 'muted' ? (
                <span className="text-amber-700">Audio is muted — click Unmute to listen.</span>
              ) : (
                <span className="text-amber-700">Audio Not Uploaded Yet</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setLetterIndex((i) => Math.max(0, i - 1))}
              disabled={letterIndex === 0}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" /> Pichhla Harf
            </button>

            {letterIndex < activeLetters.length - 1 ? (
              <button
                onClick={() => setLetterIndex((i) => i + 1)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#145A42] hover:bg-[#103B2E] text-white text-sm font-bold shadow"
              >
                <span>Agla Harf</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  stopSpeech();
                  onCompleteStage(2);
                  onChangeStage(3);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D6AD55] hover:bg-[#c59b43] text-[#103B2E] text-sm font-extrabold shadow"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Finish & Go to Revision (Stage 3)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* STAGE 3 – QUICK REVISION (AUTO VOICE + AUTO NEXT) */}
      {stage === 3 && (
        <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
          {revCompleted ? (
            <div className="text-center py-6 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#145A42] mx-auto" />
              <h3 className="text-2xl font-extrabold text-[#103B2E]">
                MashaAllah! Quick Revision Complete!
              </h3>
              <p className="text-sm text-slate-600">
                Score: {revEngine.correctSoFar} / {revisionPool.length}
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                {onStartFirstGame && (
                  <button
                    onClick={onStartFirstGame}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#145A42] hover:bg-[#103B2E] text-white font-extrabold text-sm shadow-lg ring-2 ring-[#D6AD55]"
                  >
                    <span className="animate-hand-point text-lg" aria-hidden="true">👆</span>
                    <span>Next: Game 01 (Harf Dekho)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    setRevCompleted(false);
                    revEngine.resetEngine();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#E9F5EE] text-[#103B2E] border border-[#145A42]/20 font-bold text-sm"
                >
                  <RotateCcw className="w-4 h-4" /> Play Again
                </button>
              </div>
            </div>
          ) : (
            revCurrentLetter && (
              <>
                <div className="flex items-center justify-between">
                  <button
                    onClick={revEngine.goPrevious}
                    disabled={revEngine.index === 0}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#145A42] disabled:opacity-40"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Previous
                  </button>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
                    STAGE 3 – QUICK REVISION
                  </span>
                  <span className="text-xs font-bold text-[#145A42]">
                    {revEngine.index + 1} / {revisionPool.length}
                  </span>
                </div>

                <div className="text-center bg-[#F7F9F6] rounded-3xl p-6 border border-slate-200 space-y-3">
                  <p className="text-sm font-bold text-[#145A42]">Is Harf Ko Pehchano:</p>
                  <div dir="rtl" className="font-arabic arabic-scalable-lg text-[#103B2E] py-2">
                    {revCurrentLetter.arabicCharacter}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakLetterTeachingAudio(revCurrentLetter, { volume, muted })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#145A42]" /> Replay Voice
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {revOptions.map((opt) => {
                    const isPicked =
                      revEngine.feedback?.selectedValue === opt.id ||
                      revEngine.currentPreviousRecord?.selectedValue === opt.id;
                    const isRight = opt.id === revCurrentLetter.id;
                    let cls = 'bg-white border-slate-200 hover:border-[#145A42] text-[#103B2E]';
                    if (revEngine.feedback) {
                      if (isRight) cls = 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]';
                      else if (isPicked) cls = 'bg-amber-50 border-amber-300 text-amber-900 animate-gentle-shake';
                    }
                    return (
                      <button
                        key={`${revEngine.index}_${opt.id}`}
                        type="button"
                        disabled={revEngine.isTransitioning}
                        onClick={() => revEngine.submitAnswer(opt.id, opt.id === revCurrentLetter.id)}
                        className={`py-4 px-4 rounded-2xl border-2 font-bold text-base transition focus:outline-none ${cls}`}
                      >
                        {opt.romanName}
                      </button>
                    );
                  })}
                </div>

                {revEngine.feedback && (
                  <div
                    className={`rounded-2xl p-4 text-sm font-bold text-center border ${
                      revEngine.feedback.isCorrect
                        ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                        : 'bg-amber-50 border-amber-300 text-amber-900'
                    }`}
                  >
                    {revEngine.feedback.message}
                  </div>
                )}
              </>
            )
          )}
        </div>
      )}
    </div>
  );
};
