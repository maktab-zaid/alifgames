import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
  AlertTriangle,
} from 'lucide-react';
import { LearningMode, QaidahLesson, QaidahLetter } from '../types/qaidah';
import {
  isOfficialAudioAvailable,
  playLetterAudio,
} from '../services/audioService';

interface LessonViewerProps {
  stage: 1 | 2 | 3;
  lessons: QaidahLesson[];
  letters: QaidahLetter[];
  volume: number;
  learningMode: LearningMode;
  onCompleteStage: (stage: 1 | 2 | 3) => void;
  onChangeStage: (stage: 1 | 2 | 3) => void;
  onBack: () => void;
}

export const LessonViewer: React.FC<LessonViewerProps> = ({
  stage,
  lessons,
  letters,
  volume,
  learningMode,
  onCompleteStage,
  onChangeStage,
  onBack,
}) => {
  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);
  const [letterIndex, setLetterIndex] = useState(0);
  const [audioMsg, setAudioMsg] = useState('');

  // Stage 3 Quick Revision State
  const revisionPool = useMemo(() => {
    return [...activeLetters].sort(() => Math.random() - 0.5).slice(0, 8);
  }, [activeLetters, stage]);
  const [revIndex, setRevIndex] = useState(0);
  const [revFeedback, setRevFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const currentLesson = lessons.find((l) => l.stageNumber === stage);
  const currentLetter = activeLetters[letterIndex] || activeLetters[0];

  const handlePlayAudio = async (letter: QaidahLetter) => {
    setAudioMsg('');
    const res = await playLetterAudio(letter, volume, false);
    if (!res.played) {
      setAudioMsg(
        'Audio Coming Soon – Admin ne abhi is harf ki verified recording upload nahi ki hai. Visual learning jari rakhein.'
      );
    }
  };

  // Options for Stage 3 Revision
  const revCurrentLetter = revisionPool[revIndex];
  const revOptions = useMemo(() => {
    if (!revCurrentLetter) return [];
    const distractors = activeLetters
      .filter((l) => l.id !== revCurrentLetter.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [revCurrentLetter, ...distractors].sort(() => Math.random() - 0.5);
  }, [revCurrentLetter, activeLetters]);

  const handleRevisionAnswer = (chosen: QaidahLetter) => {
    if (!revCurrentLetter) return;
    if (chosen.id === revCurrentLetter.id) {
      setRevFeedback({ ok: true, text: 'Bahut Khoob! Bilkul Sahi.' });
    } else {
      setRevFeedback({ ok: false, text: 'Koi Baat Nahi. Dobara Koshish Karo.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Level 01
        </button>

        <div className="flex items-center gap-2">
          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              onClick={() => {
                setAudioMsg('');
                setRevFeedback(null);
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
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
              STAGE 1 – INTRODUCTION
            </span>
            <span className="text-xs font-bold text-slate-500">Progress: 1 / 3</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-[#103B2E]">
            {currentLesson.title}
          </h2>

          <div className="bg-[#E9F5EE] border-l-4 border-[#145A42] rounded-2xl p-5 text-[#103B2E] text-base md:text-lg font-semibold leading-relaxed">
            "{currentLesson.lessonText}"
          </div>

          <div>
            <p className="text-xs font-bold text-slate-500 mb-3">
              Hurufe Tahajji (Right-to-Left Arabic Sequence):
            </p>
            <div
              dir="rtl"
              className="grid grid-cols-4 sm:grid-cols-7 gap-2.5 bg-[#F7F9F6] p-4 rounded-2xl border border-slate-200"
            >
              {activeLetters.map((letter) => (
                <button
                  key={letter.id}
                  type="button"
                  onClick={() => handlePlayAudio(letter)}
                  className="bg-white hover:bg-[#E9F5EE] border border-slate-200 hover:border-[#145A42] rounded-xl py-3 px-2 flex flex-col items-center justify-center transition"
                >
                  <span className="font-arabic text-3xl text-[#103B2E]">{letter.arabicCharacter}</span>
                  <span className="text-[11px] font-bold text-[#145A42] mt-1">
                    {letter.romanName}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {audioMsg && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{audioMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            <button
              onClick={() => {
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
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
              STAGE 2 – LEARN INDIVIDUAL LETTERS
            </span>
            <span className="text-xs font-bold text-[#145A42]">
              Harf {letterIndex + 1} / {activeLetters.length}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#145A42] transition-all"
              style={{ width: `${((letterIndex + 1) / activeLetters.length) * 100}%` }}
            />
          </div>

          <div className="bg-[#F7F9F6] border-2 border-[#D6AD55]/40 rounded-3xl p-8 text-center">
            <div
              dir="rtl"
              className="font-arabic arabic-scalable-lg text-[#103B2E] select-none leading-none py-4"
            >
              {currentLetter.arabicCharacter}
            </div>
            <div className="text-2xl font-extrabold text-[#145A42] mt-2">
              Name: {currentLetter.romanName}
            </div>

            {learningMode !== 'advanced' && currentLetter.visualHint && (
              <p className="text-sm text-slate-600 mt-2">
                Pehchan Hint: <strong>{currentLetter.visualHint}</strong>
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => handlePlayAudio(currentLetter)}
                className="inline-flex items-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold px-5 py-3 rounded-xl text-sm shadow"
              >
                <Volume2 className="w-4 h-4" /> Suno
              </button>

              <button
                onClick={() => handlePlayAudio(currentLetter)}
                className="inline-flex items-center gap-2 bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#103B2E] font-bold px-5 py-3 rounded-xl text-sm border border-[#145A42]/20"
              >
                <RotateCcw className="w-4 h-4" /> Dobara Suno
              </button>
            </div>

            <div className="mt-3 text-xs">
              {isOfficialAudioAvailable(currentLetter) ? (
                <span className="text-emerald-700 font-semibold">
                  Verified Official Audio Ready ✅
                </span>
              ) : (
                <span className="text-amber-700 font-semibold">
                  Audio Status: Pending (Audio Coming Soon)
                </span>
              )}
            </div>
          </div>

          {audioMsg && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{audioMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                setAudioMsg('');
                setLetterIndex((i) => Math.max(0, i - 1));
              }}
              disabled={letterIndex === 0}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" /> Pichhla Harf
            </button>

            {letterIndex < activeLetters.length - 1 ? (
              <button
                onClick={() => {
                  setAudioMsg('');
                  setLetterIndex((i) => i + 1);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#145A42] hover:bg-[#103B2E] text-white text-sm font-bold shadow"
              >
                <span>Agla Harf</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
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

      {/* STAGE 3 – QUICK REVISION */}
      {stage === 3 && revCurrentLetter && (
        <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
              STAGE 3 – QUICK REVISION
            </span>
            <span className="text-xs font-bold text-[#145A42]">
              Question {revIndex + 1} / {revisionPool.length}
            </span>
          </div>

          <div className="text-center bg-[#F7F9F6] rounded-3xl p-6 border border-slate-200">
            <p className="text-sm font-bold text-[#145A42]">Is Harf Ko Pehchano:</p>
            <div dir="rtl" className="font-arabic arabic-scalable-lg text-[#103B2E] py-4">
              {revCurrentLetter.arabicCharacter}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {revOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleRevisionAnswer(opt)}
                className="py-4 px-4 rounded-2xl border-2 border-slate-200 hover:border-[#145A42] bg-white font-bold text-base text-[#103B2E] transition"
              >
                {opt.romanName}
              </button>
            ))}
          </div>

          {revFeedback && (
            <div
              className={`rounded-2xl p-4 text-sm font-bold text-center border ${
                revFeedback.ok
                  ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {revFeedback.text}
            </div>
          )}

          <div className="flex justify-end">
            {revIndex < revisionPool.length - 1 ? (
              <button
                onClick={() => {
                  setRevFeedback(null);
                  setRevIndex((i) => i + 1);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#145A42] text-white text-sm font-bold"
              >
                Next Letter <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  onCompleteStage(3);
                  onBack();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D6AD55] text-[#103B2E] text-sm font-extrabold"
              >
                <CheckCircle2 className="w-4 h-4" /> Complete Level 01 Lessons
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
