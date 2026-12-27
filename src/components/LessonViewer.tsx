import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eraser,
  Mic,
  Pause,
  Pencil,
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
  const [speakTries, setSpeakTries] = useState<number>(0);
  const [speakCountdown, setSpeakCountdown] = useState<number>(0);
  const [autoRecordAfterListen, setAutoRecordAfterListen] = useState<boolean>(false);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef<string>('');

  // Stage 1 (Dekho): Tap-to-read all letters in one fit-to-screen box (no autoplay by default)
  const [isLoopingAll, setIsLoopingAll] = useState(false);
  const [loopIdx, setLoopIdx] = useState(0);
  const [stage1Page, setStage1Page] = useState(0);
  const [showAllLetters, setShowAllLetters] = useState(true);
  const [stage1Mode, setStage1Mode] = useState<'read' | 'write'>('read');
  const [showRulePopover, setShowRulePopover] = useState(false);
  const [showRepeatPopover, setShowRepeatPopover] = useState(false);
  const [writeIndex, setWriteIndex] = useState(0);
  const [writeColor, setWriteColor] = useState('#145A42');
  const [writeFilledMsg, setWriteFilledMsg] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokePointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const [repeatCount, setRepeatCount] = useState<number>(1);
  const [repeatRemaining, setRepeatRemaining] = useState<number>(0);
  const loopTimerRef = useRef<number | null>(null);

  const currentLesson = lessons.find((l) => l.stageNumber === stage);
  const currentLetter = activeLetters[letterIndex] || activeLetters[0];

  // Sync 4-letter page with auto-loop index when not showing all
  useEffect(() => {
    if (stage === 1 && isLoopingAll && !showAllLetters) {
      setStage1Page(Math.floor(loopIdx / 4));
    }
  }, [stage, isLoopingAll, loopIdx, showAllLetters]);

  // Reset Stage 2 speech tries when letter changes
  useEffect(() => {
    setSpeakTries(0);
    setSpeakFeedback('');
    setSpeakState('idle');
  }, [letterIndex]);

  // Stop speech & mic on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      if (micTimerRef.current) window.clearTimeout(micTimerRef.current);
      if (loopTimerRef.current) window.clearTimeout(loopTimerRef.current);
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // ignore
      }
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

  const doesSpeechMatchLetter = (transcript: string, letter: QaidahLetter | undefined): boolean => {
    if (!letter) return true;
    const norm = transcript.trim().toLowerCase();
    if (!norm) return false;
    // Match Arabic character or its normalized Arabic/Roman name
    const roman = letter.romanName.toLowerCase();
    const firstPart = roman.split(/[\s/(-]+/)[0];
    if (norm.includes(letter.arabicCharacter)) return true;
    if (norm.includes(roman) || (firstPart.length >= 2 && norm.includes(firstPart))) return true;
    const ARABIC_NAMES: Record<string, string[]> = {
      alif: ['ألف', 'الف', 'ا'],
      baa: ['باء', 'با', 'ب'],
      taa: ['تاء', 'تا', 'ت'],
      saa: ['ثاء', 'ثا', 'ث', 'thaa'],
      jeem: ['جيم', 'ج'],
      haa: ['حاء', 'حا', 'ح'],
      khaa: ['خاء', 'خا', 'خ'],
      daal: ['دال', 'د'],
      zaal: ['ذال', 'ذ', 'dhaal'],
      raa: ['راء', 'را', 'ر'],
      zaa: ['زاي', 'زا', 'ز', 'zaay'],
      seen: ['سين', 'س'],
      sheen: ['شين', 'ش'],
      saad: ['صاد', 'ص'],
      daad: ['ضاد', 'ض'],
      toa: ['طاء', 'طا', 'ط'],
      zoa: ['ظاء', 'ظا', 'ظ'],
      ain: ['عين', 'ع'],
      ghain: ['غين', 'غ'],
      faa: ['فاء', 'فا', 'ف'],
      qaaf: ['قاف', 'ق'],
      kaaf: ['كاف', 'ك'],
      laam: ['لام', 'ل'],
      meem: ['ميم', 'م'],
      noon: ['نون', 'ن'],
      waaw: ['واو', 'و'],
      he: ['هاء', 'ها', 'ه'],
      hamza: ['همزة', 'ء'],
      yaa: ['ياء', 'يا', 'ي'],
    };
    const aliases = ARABIC_NAMES[letter.id] || [];
    return aliases.some((a) => norm.includes(a));
  };

  const stopMicAndEvaluate = (gotMicSignal: boolean) => {
    if (micTimerRef.current) {
      window.clearTimeout(micTimerRef.current);
      micTimerRef.current = null;
    }
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // ignore
    }

    const spoken = transcriptRef.current.trim();
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    setSpeakState('matching');
    micTimerRef.current = window.setTimeout(() => {
      const matched = SpeechRec
        ? spoken.length > 0 && doesSpeechMatchLetter(spoken, currentLetter)
        : gotMicSignal;

      if (matched) {
        setSpeakState('done');
        setSpeakFeedback(`MashaAllah! "${currentLetter?.romanName}" bilkul sahi ✅`);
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
        }, 900);
        return;
      }

      // Mismatch or nothing clear spoken -> 3-try retry flow
      const nextTry = speakTries + 1;
      setSpeakTries(nextTry);
      playTeachingAudioByKey('voice_wrong_gentle', { volume, muted });

      if (nextTry < 3) {
        setSpeakState('idle');
        setSpeakFeedback(
          spoken
            ? `Galat! Aapne "${spoken}" bola. "${currentLetter?.romanName}" bolein (${nextTry}/3)`
            : `Aawaz saaf nahi aayi — "${currentLetter?.romanName}" dobara bolein (${nextTry}/3)`
        );
      } else {
        setSpeakState('done');
        setSpeakFeedback(
          `Koi baat nahi! Yeh "${currentLetter?.romanName}" hai — aage badhte hain 👍`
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
        }, 1200);
      }
    }, 550);
  };

  const handleStartSpeaking = async () => {
    if (speakState === 'listening') {
      stopMicAndEvaluate(true);
      return;
    }
    if (speakState !== 'idle') return;
    stopSpeech();
    transcriptRef.current = '';
    setSpeakFeedback('');
    setSpeakState('listening');
    setSpeakCountdown(3);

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

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'ar-SA';
        rec.interimResults = true;
        rec.maxAlternatives = 3;
        rec.onresult = (event: any) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) {
            text += ' ' + (event.results[i][0]?.transcript || '');
          }
          transcriptRef.current = text.trim();
        };
        rec.onerror = () => {};
        rec.start();
        recognitionRef.current = rec;
      } catch {
        // ignore
      }
    }

    const cd1 = window.setTimeout(() => setSpeakCountdown(2), 1000);
    const cd2 = window.setTimeout(() => setSpeakCountdown(1), 2000);
    micTimerRef.current = window.setTimeout(() => {
      window.clearTimeout(cd1);
      window.clearTimeout(cd2);
      setSpeakCountdown(0);
      stopMicAndEvaluate(gotMic);
    }, 3200);
  };

  // STAGE 2: Automatically play Admin-recorded audio for the letter (and optionally auto-start 3s mic)
  useEffect(() => {
    if (stage === 2 && currentLetter) {
      let cancelled = false;
      setVoiceSourceLabel('loading');
      speakLetterTeachingAudio(currentLetter, {
        volume,
        muted,
        userInitiated: false,
        onEnded: () => {
          if (!cancelled && autoRecordAfterListen) {
            handleStartSpeaking();
          }
        },
      }).then((res) => {
        if (!cancelled) {
          setVoiceSourceLabel(res.source);
          if (res.source !== 'recorded_audio' && autoRecordAfterListen) {
            handleStartSpeaking();
          }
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
  }, [stage, currentLetter, letterIndex, volume, muted, autoAdvanceLetters, autoRecordAfterListen, activeLetters.length]);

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
    <div className="max-w-4xl mx-auto space-y-2">
      <CelebrationOverlay
        triggerKey={revEngine.celebrationKey}
        reducedMotion={reducedMotion}
      />

      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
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
          <button
            type="button"
            onClick={onToggleMute}
            className={`w-8 h-8 rounded-full flex items-center justify-center border shrink-0 ${
              muted
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-[#E9F5EE] text-[#145A42] border-[#145A42]/30'
            }`}
            title={muted ? 'Unmute' : 'Mute'}
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex items-center gap-1">
          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              onClick={() => {
                stopSpeech();
                setRevCompleted(false);
                revEngine.resetEngine();
                onChangeStage(s);
              }}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition ${
                stage === s
                  ? 'bg-[#145A42] text-white border-[#145A42] shadow'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {s === 1 ? '👀 1. Dekho' : s === 2 ? '🔊 2. Suno' : '🗣️ 3. Bolo'}
            </button>
          ))}
        </div>
      </div>

      {/* STAGE 1 – INTRODUCTION */}
      {stage === 1 && currentLesson && (
        <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] rounded-3xl border-2 border-[#D6AD55] p-2.5 sm:p-4 shadow-2xl space-y-2">
          <div className="flex items-center justify-between gap-1.5">
            <h2 className="text-sm sm:text-lg font-extrabold text-[#103B2E] leading-tight truncate">
              {currentLesson.title}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowRulePopover((v) => !v)}
                className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1.5 rounded-xl border ${
                  showRulePopover
                    ? 'bg-[#145A42] text-white border-[#145A42]'
                    : 'bg-white text-[#145A42] border-[#145A42]/25'
                }`}
              >
                ⓘ Rule
              </button>
              <button
                type="button"
                onClick={handleStage1Replay}
                className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#E9F5EE] text-[#145A42] px-2.5 py-1.5 rounded-xl"
                title="Replay Lesson"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Replay</span>
              </button>
              <button
                type="button"
                onClick={handlePauseToggle}
                className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-xl"
                title={isPaused ? 'Resume' : 'Pause'}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            </div>
          </div>

          {showRulePopover && (
            <div className="bg-[#E9F5EE] border-l-4 border-[#145A42] rounded-2xl p-3 text-[#103B2E] text-xs sm:text-sm font-semibold leading-relaxed animate-pop flex items-start justify-between gap-2">
              <span>"{currentLesson.lessonText}"</span>
              <button
                type="button"
                onClick={() => playTeachingAudioByKey('lesson_01_intro', { volume, muted })}
                className="btn-3d inline-flex items-center gap-1 bg-gradient-to-b from-amber-400 to-orange-500 border border-amber-200 border-b-orange-800 text-[#103B2E] text-[10px] font-extrabold px-2.5 py-1 rounded-full shrink-0"
                title="Matlab Suno"
              >
                <Volume2 className="w-3 h-3" /> Matlab Suno
              </button>
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStage1Mode('read')}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                    stage1Mode === 'read'
                      ? 'bg-[#145A42] text-white border-[#145A42]'
                      : 'bg-white text-[#103B2E] border-slate-200'
                  }`}
                >
                  📖 Read (4/Page)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoopingAll(false);
                    setRepeatRemaining(0);
                    stopSpeech();
                    setStage1Mode('write');
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                    stage1Mode === 'write'
                      ? 'bg-[#D6AD55] text-[#103B2E] border-[#D6AD55]'
                      : 'bg-white text-[#103B2E] border-slate-200'
                  }`}
                >
                  <Pencil className="w-3 h-3" /> Write
                </button>
              </div>

              {stage1Mode === 'read' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowAllLetters((v) => !v)}
                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white border border-slate-200 hover:bg-slate-100 text-[#103B2E]"
                  >
                    {showAllLetters ? '4/Page' : `All (${activeLetters.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRepeatRemaining(0);
                      if (isLoopingAll) {
                        stopSpeech();
                        setIsLoopingAll(false);
                      } else {
                        setLoopIdx(0);
                        setStage1Page(0);
                        setIsLoopingAll(true);
                      }
                    }}
                    className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-3 py-1.5 rounded-xl border transition ${
                      isLoopingAll
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-[#145A42] text-white border-[#145A42]'
                    }`}
                  >
                    {isLoopingAll ? (
                      <>
                        <Pause className="w-3 h-3" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" /> Auto-Play
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {stage1Mode === 'write' ? (() => {
              const writeLetter = activeLetters[writeIndex] || activeLetters[0];
              const isVerticalStroke = ['alif', 'laam', 'toa', 'zoa', 'kaaf'].some((n) =>
                writeLetter.romanName.toLowerCase().includes(n)
              );
              const WRITE_COLORS = ['#145A42', '#2563EB', '#E11D48', '#D97706', '#7C3AED', '#0D9488'];

              const clearCanvas = () => {
                setWriteFilledMsg(false);
                strokePointsRef.current = [];
                const c = canvasRef.current;
                if (!c) return;
                const ctx = c.getContext('2d');
                if (ctx) ctx.clearRect(0, 0, c.width, c.height);
              };

              const fillLetterOutlineAndAdvance = () => {
                const c = canvasRef.current;
                if (!c || writeFilledMsg) return;
                const ctx = c.getContext('2d');
                if (!ctx) return;

                ctx.clearRect(0, 0, c.width, c.height);
                ctx.save();
                ctx.fillStyle = writeColor;
                ctx.font = 'bold 132px "Noto Naskh Arabic", serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(writeLetter.arabicCharacter, c.width / 2, c.height / 2 + 8);
                ctx.restore();

                setWriteFilledMsg(true);
                speakLetterTeachingAudio(writeLetter, { volume, muted, userInitiated: true });

                window.setTimeout(() => {
                  setWriteFilledMsg(false);
                  strokePointsRef.current = [];
                  const canvasEl = canvasRef.current;
                  canvasEl?.getContext('2d')?.clearRect(0, 0, canvasEl.width, canvasEl.height);
                  if (writeIndex < activeLetters.length - 1) {
                    setWriteIndex((i) => i + 1);
                  } else {
                    setStage1Mode('read');
                    setShowAllLetters(true);
                  }
                }, 850);
              };

              const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
                const c = canvasRef.current!;
                const rect = c.getBoundingClientRect();
                return {
                  x: ((e.clientX - rect.left) / rect.width) * c.width,
                  y: ((e.clientY - rect.top) / rect.height) * c.height,
                };
              };

              return (
                <div className="bg-[#F7F9F6] border-2 border-[#D6AD55]/50 rounded-2xl p-3 space-y-2 text-center">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#145A42]">
                      {writeIndex + 1}/{activeLetters.length}: "{writeLetter.romanName}" Likhein
                    </span>
                    <span className="text-[10px] font-extrabold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                      {isVerticalStroke ? '⬇️ Upar se Neeche' : '⬅️ Daayein se Baayein'}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakLetterTeachingAudio(writeLetter, { volume, muted, userInitiated: true })}
                      className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#E9F5EE] text-[#145A42] px-2.5 py-1 rounded-lg"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Suno
                    </button>
                  </div>

                  {/* Color Picker */}
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase">Color:</span>
                    {WRITE_COLORS.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setWriteColor(col)}
                        style={{ backgroundColor: col }}
                        className={`w-6 h-6 rounded-full border-2 transition ${
                          writeColor === col ? 'border-[#103B2E] scale-110 ring-2 ring-[#D6AD55]' : 'border-white shadow'
                        }`}
                        aria-label={`Color ${col}`}
                      />
                    ))}
                  </div>

                  <div className="relative mx-auto w-full max-w-sm h-44 bg-white rounded-2xl border-2 border-dashed border-[#145A42]/40 overflow-hidden select-none">
                    {/* Crisp Outline Guide */}
                    <svg viewBox="0 0 360 176" className="absolute inset-0 w-full h-full pointer-events-none">
                      <text
                        x="180"
                        y="108"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="132"
                        fontWeight="bold"
                        fontFamily="Noto Naskh Arabic, serif"
                        fill="#f1f5f9"
                        stroke="#94a3b8"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                      >
                        {writeLetter.arabicCharacter}
                      </text>
                      {isVerticalStroke ? (
                        <text x="235" y="92" fontSize="22" fill="#0284c7" opacity="0.75">⬇️</text>
                      ) : (
                        <text x="165" y="42" fontSize="20" fill="#0284c7" opacity="0.75">⬅️</text>
                      )}
                    </svg>
                    <canvas
                      ref={canvasRef}
                      width={360}
                      height={176}
                      style={{ touchAction: 'none' }}
                      className="relative z-10 w-full h-full cursor-crosshair"
                      onPointerDown={(e) => {
                        const c = canvasRef.current;
                        if (!c || writeFilledMsg) return;
                        const ctx = c.getContext('2d');
                        if (!ctx) return;
                        isDrawingRef.current = true;
                        const pos = getPos(e);
                        strokePointsRef.current = [pos];
                        ctx.beginPath();
                        ctx.moveTo(pos.x, pos.y);
                        ctx.lineWidth = 24;
                        ctx.lineCap = 'round';
                        ctx.lineJoin = 'round';
                        ctx.strokeStyle = writeColor;
                      }}
                      onPointerMove={(e) => {
                        if (!isDrawingRef.current || !canvasRef.current || writeFilledMsg) return;
                        const ctx = canvasRef.current.getContext('2d');
                        if (!ctx) return;
                        const pos = getPos(e);
                        strokePointsRef.current.push(pos);
                        ctx.lineTo(pos.x, pos.y);
                        ctx.stroke();
                      }}
                      onPointerUp={() => {
                        if (!isDrawingRef.current) return;
                        isDrawingRef.current = false;
                        const pts = strokePointsRef.current;
                        if (pts.length === 0) return;
                        // Calculate span or tap inside letter area -> fill entire outline & auto-advance
                        const xs = pts.map((p) => p.x);
                        const ys = pts.map((p) => p.y);
                        const span = Math.hypot(
                          Math.max(...xs) - Math.min(...xs),
                          Math.max(...ys) - Math.min(...ys)
                        );
                        const last = pts[pts.length - 1];
                        const insideLetterBox = last.x >= 95 && last.x <= 265 && last.y >= 24 && last.y <= 156;
                        if (span >= 36 || insideLetterBox) {
                          fillLetterOutlineAndAdvance();
                        }
                      }}
                      onPointerLeave={() => {
                        isDrawingRef.current = false;
                      }}
                    />
                    {writeFilledMsg && (
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow animate-pop">
                        MashaAllah! ✨ Agla Harf...
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="inline-flex items-center gap-1 text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-slate-700"
                    >
                      <Eraser className="w-3.5 h-3.5" /> Clear
                    </button>
                    <button
                      type="button"
                      disabled={writeIndex === 0}
                      onClick={() => {
                        clearCanvas();
                        setWriteIndex((i) => Math.max(0, i - 1));
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 disabled:opacity-40"
                    >
                      ◀ Pichhla
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearCanvas();
                        if (writeIndex < activeLetters.length - 1) {
                          const nextI = writeIndex + 1;
                          setWriteIndex(nextI);
                          speakLetterTeachingAudio(activeLetters[nextI], { volume, muted });
                        } else {
                          setStage1Mode('read');
                          setShowAllLetters(true);
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-[#145A42] text-white shadow"
                    >
                      {writeIndex < activeLetters.length - 1 ? 'Next Harf ➔' : 'Done ✅'}
                    </button>
                  </div>
                </div>
              );
            })() : (() => {
              const perPage = 4;
              const totalPages = Math.ceil(activeLetters.length / perPage);
              const visibleLetters = showAllLetters
                ? activeLetters
                : activeLetters.slice(stage1Page * perPage, stage1Page * perPage + perPage);
              return (
                <>
                  <div
                    dir="rtl"
                    className={`grid gap-1 sm:gap-2 bg-white/85 p-1.5 sm:p-2.5 rounded-2xl border-2 border-[#D6AD55]/60 ${
                      showAllLetters ? 'grid-cols-6 sm:grid-cols-7' : 'grid-cols-2 sm:grid-cols-4'
                    }`}
                  >
                    {visibleLetters.map((letter) => {
                      const idx = activeLetters.findIndex((l) => l.id === letter.id);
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
                          className={`option-3d-pill rounded-xl flex flex-col items-center justify-center transition ${
                            showAllLetters ? 'py-1 px-0.5' : 'py-5 sm:py-6 px-3'
                          } ${
                            highlighted
                              ? 'bg-gradient-to-b from-emerald-100 to-emerald-50 border-[#145A42] border-b-[#0a2e22] ring-2 ring-[#D6AD55] animate-pop'
                              : 'bg-white hover:bg-[#E9F5EE] border-sky-200 border-b-sky-400'
                          }`}
                        >
                          <span
                            className={`font-arabic text-[#103B2E] leading-none ${
                              showAllLetters ? 'text-xl sm:text-2xl' : 'text-5xl sm:text-6xl'
                            }`}
                          >
                            {letter.arabicCharacter}
                          </span>
                          <span
                            className={`font-extrabold text-[#145A42] truncate max-w-full ${
                              showAllLetters ? 'text-[8px] sm:text-[10px] mt-0.5' : 'text-xs sm:text-sm mt-2'
                            }`}
                          >
                            {letter.romanName}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {!showAllLetters && (
                    <div className="flex items-center justify-between gap-2 mt-2.5">
                      <button
                        type="button"
                        disabled={stage1Page === 0}
                        onClick={() => {
                          stopSpeech();
                          const nextPage = Math.max(0, stage1Page - 1);
                          setStage1Page(nextPage);
                          if (isLoopingAll) setLoopIdx(nextPage * perPage);
                        }}
                        className="text-xs font-extrabold bg-white border border-slate-300 px-3 py-1.5 rounded-xl disabled:opacity-40 text-[#103B2E]"
                      >
                        ◀ Prev
                      </button>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-extrabold text-[#103B2E] bg-white/90 border border-[#D6AD55]/60 px-2.5 py-1 rounded-full">
                          Page {stage1Page + 1}/{totalPages}
                        </span>
                        {activeGridLetterId && (
                          <button
                            type="button"
                            onClick={() => setShowRepeatPopover((v) => !v)}
                            className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${
                              showRepeatPopover || repeatRemaining > 0
                                ? 'bg-[#145A42] text-white border-[#145A42]'
                                : 'bg-amber-50 text-amber-900 border-amber-300'
                            }`}
                          >
                            🔁 {repeatRemaining > 0 ? `${repeatRemaining}x` : 'Repeat'}
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeech();
                          if (stage1Page < totalPages - 1) {
                            const nextPage = stage1Page + 1;
                            setStage1Page(nextPage);
                            if (isLoopingAll) setLoopIdx(nextPage * perPage);
                          } else {
                            setShowAllLetters(true);
                          }
                        }}
                        className="text-xs font-extrabold bg-[#E9F5EE] text-[#145A42] border border-[#145A42]/30 px-3 py-1.5 rounded-xl"
                      >
                        {stage1Page < totalPages - 1 ? 'Next 4 ▶' : 'All 28 ✓'}
                      </button>
                    </div>
                  )}
                </>
              );
            })()}

            {/* Per-Letter Repeat Controls Popover (1x to 100x + Manual Input) */}
            {showRepeatPopover && activeGridLetterId && (() => {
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

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              onClick={() => {
                stopSpeech();
                onBack();
              }}
              className="w-9 h-9 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center shrink-0"
              title="Back"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                stopSpeech();
                onCompleteStage(1);
                onChangeStage(2);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145A42] hover:bg-[#103B2E] text-white text-xs sm:text-sm font-extrabold shadow"
            >
              <span>Next: 2. Suno</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2 – LEARN INDIVIDUAL LETTERS */}
      {stage === 2 && currentLetter && (
        <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-3 sm:p-4 shadow-2xl space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D6AD55]">
              STAGE 2 – SUNO &amp; BOLO
            </span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAdvanceLetters}
                  onChange={(e) => setAutoAdvanceLetters(e.target.checked)}
                  className="accent-[#145A42]"
                />
                Auto
              </label>
              <span className="text-[11px] font-bold text-[#145A42]">
                {letterIndex + 1} / {activeLetters.length}
              </span>
            </div>
          </div>

          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#145A42] transition-all"
              style={{ width: `${((letterIndex + 1) / activeLetters.length) * 100}%` }}
            />
          </div>

          <div className="bg-[#E9F5EE]/50 border-2 border-[#145A42] ring-2 ring-[#D6AD55]/25 rounded-2xl p-3 sm:p-4 text-center">
            <div
              dir="rtl"
              className="font-arabic text-5xl sm:text-6xl text-[#103B2E] select-none leading-none py-1"
            >
              {currentLetter.arabicCharacter}
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-[#145A42] mt-1">
              {currentLetter.romanName}
            </div>

            {learningMode !== 'advanced' && currentLetter.visualHint && (
              <p className="text-xs text-slate-600 mt-1">
                Hint: <strong>{currentLetter.visualHint}</strong>
              </p>
            )}

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  setVoiceSourceLabel('loading');
                  const res = await speakLetterTeachingAudio(currentLetter, {
                    volume,
                    muted,
                    userInitiated: true,
                    onEnded: () => {
                      if (autoRecordAfterListen) handleStartSpeaking();
                    },
                  });
                  setVoiceSourceLabel(res.source);
                  if (res.source !== 'recorded_audio' && autoRecordAfterListen) {
                    handleStartSpeaking();
                  }
                }}
                className="inline-flex items-center gap-1.5 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow"
              >
                <Volume2 className="w-3.5 h-3.5" /> Suno
              </button>

              <button
                type="button"
                onClick={handleStartSpeaking}
                disabled={speakState === 'matching' || speakState === 'done'}
                className={`inline-flex items-center gap-1.5 font-bold px-3.5 py-2 rounded-xl text-xs shadow transition ${
                  speakState === 'listening'
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                    : speakState === 'matching'
                    ? 'bg-amber-500 text-white'
                    : 'bg-sky-600 hover:bg-sky-700 text-white'
                }`}
              >
                {speakState === 'listening' ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" /> Boliye ({speakCountdown || 3}s)...
                  </>
                ) : speakState === 'matching' ? (
                  <span>Matching...</span>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" /> Bolo (3s)
                  </>
                )}
              </button>
            </div>

            <div className="mt-3 flex justify-center">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#145A42] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRecordAfterListen}
                  onChange={(e) => setAutoRecordAfterListen(e.target.checked)}
                  className="accent-[#145A42]"
                />
                Suno ke baad Auto-Record chalu karein (3s)
              </label>
            </div>

            {speakFeedback && (
              <div
                className={`mt-3 inline-block border text-xs font-extrabold px-4 py-2 rounded-full ${
                  speakState === 'done'
                    ? 'bg-emerald-100 text-[#103B2E] border-emerald-300'
                    : 'bg-amber-100 text-amber-900 border-amber-300'
                }`}
              >
                {speakFeedback}
              </div>
            )}

            {voiceSourceLabel === 'recorded_audio' && (
              <div className="mt-3 text-[11px] font-semibold">
                <span className="text-emerald-700">Admin Recorded Audio Playing ✅</span>
              </div>
            )}
            {voiceSourceLabel === 'muted' && (
              <div className="mt-3 text-[11px] font-semibold">
                <span className="text-amber-700">Audio is muted — click Unmute to listen.</span>
              </div>
            )}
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
        <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl border-2 border-[#D6AD55] p-3 sm:p-4 shadow-2xl space-y-2.5">
          {revCompleted ? (
            <div className="text-center py-2.5 space-y-2.5">
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-7 h-7 text-[#145A42] shrink-0" />
                <div className="text-left">
                  <h3 className="text-base sm:text-lg font-extrabold text-[#103B2E] leading-tight">
                    MashaAllah! Revision Complete!
                  </h3>
                  <p className="text-xs font-bold text-[#145A42]">
                    Score: {revEngine.correctSoFar} / {revisionPool.length}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-2 pt-1">
                {onStartFirstGame && (
                  <button
                    onClick={onStartFirstGame}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#145A42] hover:bg-[#103B2E] text-white font-extrabold text-xs sm:text-sm shadow-lg ring-2 ring-[#D6AD55]"
                  >
                    <span className="animate-hand-point text-base" aria-hidden="true">👆</span>
                    <span>Next: Game 01 (Harf Dekho)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    setRevCompleted(false);
                    revEngine.resetEngine();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#103B2E] border border-[#145A42]/25 font-bold text-xs sm:text-sm"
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

                <div className="text-center bg-[#F7F9F6] rounded-2xl p-3 border border-slate-200 space-y-1.5">
                  <p className="text-xs font-bold text-[#145A42]">Is Harf Ko Pehchano:</p>
                  <div dir="rtl" className="font-arabic text-5xl sm:text-6xl text-[#103B2E] leading-none py-1">
                    {revCurrentLetter.arabicCharacter}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakLetterTeachingAudio(revCurrentLetter, { volume, muted })}
                    className="inline-flex items-center gap-1 text-[11px] font-bold bg-white border border-slate-200 px-2.5 py-1 rounded-xl"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#145A42]" /> Replay
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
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
                        className={`py-2.5 px-3 rounded-2xl border-2 font-bold text-sm transition focus:outline-none ${cls}`}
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
