import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Volume2,
  RotateCcw,
  AlertTriangle,
  FlaskConical,
} from 'lucide-react';
import { GameResultPayload, QaidahLetter } from '../../types/qaidah';
import {
  isOfficialAudioAvailable,
  playLetterAudio,
  playTestFixtureTone,
} from '../../services/audioService';
import { calculateStars, GameResultScreen } from './GameResultScreen';

interface AudioPehchanoGameProps {
  letters: QaidahLetter[];
  initialVolume: number;
  onComplete: (result: GameResultPayload) => void;
  onBack: () => void;
}

const TOTAL_Q = 10;

export const AudioPehchanoGame: React.FC<AudioPehchanoGameProps> = ({
  letters,
  initialVolume,
  onComplete,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(1);
  const [volume, setVolume] = useState(initialVolume);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [testFixtureMode, setTestFixtureMode] = useState(false);
  const [audioStatusMsg, setAudioStatusMsg] = useState('');

  const activeLetters = useMemo(() => letters.filter((l) => l.active), [letters]);
  const verifiedLetters = useMemo(
    () => activeLetters.filter((l) => isOfficialAudioAvailable(l)),
    [activeLetters]
  );

  const questions = useMemo(() => {
    const poolSource = verifiedLetters.length >= 4 ? verifiedLetters : activeLetters;
    const shuffled = [...poolSource].sort(() => Math.random() - 0.5).slice(0, TOTAL_Q);
    return shuffled.map((target) => {
      const distractors = activeLetters
        .filter((l) => l.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors].sort(() => Math.random() - 0.5);
      return { target, options };
    });
  }, [activeLetters, verifiedLetters, roundSeed]);

  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<GameResultPayload | null>(null);

  const current = questions[index];
  const hasOfficialForCurrent = current ? isOfficialAudioAvailable(current.target) : false;

  const handlePlay = async () => {
    if (!current) return;
    setAudioStatusMsg('');
    setIsLoadingAudio(true);

    if (hasOfficialForCurrent) {
      const res = await playLetterAudio(current.target, volume, false);
      setIsLoadingAudio(false);
      if (!res.played) {
        setAudioStatusMsg('Audio file load nahi ho saki. Admin panel mein audio check karein.');
      }
      return;
    }

    setIsLoadingAudio(false);
    if (testFixtureMode) {
      playTestFixtureTone(current.target.displayOrder, volume);
      setAudioStatusMsg(
        `[Test Fixture Tone Only – NOT Verified Quranic Audio] Hint: "${current.target.romanName}"`
      );
    } else {
      setAudioStatusMsg(
        'Verified human recording missing ("Audio Coming Soon"). Testing ke liye niche "Test Fixture Mode" on karein ya Admin Dashboard se MP3 upload karein.'
      );
    }
  };

  const handleSelect = (chosen: QaidahLetter) => {
    if (selectedId) return;
    setSelectedId(chosen.id);
    if (chosen.id === current.target.id) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (index < questions.length - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setAudioStatusMsg('');
    } else {
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const payload: GameResultPayload = {
        sessionKey: `audio_pehchano_${roundSeed}_${Date.now()}`,
        gameId: 'audio_pehchano',
        gameName: 'GAME 02 – Audio Pehchano',
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        incorrectAnswers: questions.length - correctCount,
        accuracy,
        pointsEarned: correctCount * 10,
        starsEarned: calculateStars(accuracy),
      };
      setResult(payload);
      onComplete(payload);
    }
  };

  const handleRetry = () => {
    setRoundSeed((s) => s + 1);
    setIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setAudioStatusMsg('');
    setResult(null);
  };

  if (result) {
    return <GameResultScreen result={result} onRetry={handleRetry} onBackToLevel={onBack} />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Level
        </button>
        <span className="text-xs font-extrabold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full">
          Question {index + 1} / {questions.length}
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 md:p-8 shadow-sm space-y-5">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            GAME 02 – AUDIO PEHCHANO
          </span>
          <h2 className="text-xl font-extrabold text-[#103B2E] mt-1">
            Audio Sunein aur Sahi Harf Chunein
          </h2>
        </div>

        {/* Missing Official Audio Warning Banner */}
        {verifiedLetters.length === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <strong>Official Verified Audio Pending:</strong> Abhi Level 01 ke liye verified MP3 recordings upload nahi hui hain. Hum browser speech synthesis ko Quranic audio ke taur par nahi chalate.
              </div>
            </div>
            <label className="inline-flex items-center gap-2 font-bold cursor-pointer bg-white px-3 py-1.5 rounded-xl border border-amber-300">
              <input
                type="checkbox"
                checked={testFixtureMode}
                onChange={(e) => setTestFixtureMode(e.target.checked)}
                className="accent-[#145A42]"
              />
              <FlaskConical className="w-3.5 h-3.5 text-amber-700" />
              <span>Enable Test Fixture Mode (Unverified Demo Tone)</span>
            </label>
          </div>
        )}

        {/* Audio Player Box */}
        <div className="bg-[#F7F9F6] rounded-3xl border border-slate-200 p-6 text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePlay}
              disabled={isLoadingAudio}
              className="inline-flex items-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold px-6 py-3.5 rounded-2xl shadow transition"
            >
              <Volume2 className="w-5 h-5" />
              <span>{isLoadingAudio ? 'Loading...' : 'Play Audio'}</span>
            </button>

            <button
              type="button"
              onClick={handlePlay}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#103B2E] border border-slate-200 font-bold px-4 py-3.5 rounded-2xl transition"
            >
              <RotateCcw className="w-4 h-4" /> Replay
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
            <span>Volume:</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="accent-[#145A42] w-28"
            />
          </div>

          {audioStatusMsg && (
            <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {audioStatusMsg}
            </p>
          )}
        </div>

        {/* 4 Arabic Letter Options */}
        <div className="grid grid-cols-2 gap-3" dir="rtl">
          {current.options.map((opt) => {
            const picked = selectedId === opt.id;
            const right = opt.id === current.target.id;
            let style = 'bg-white border-slate-200 hover:border-[#145A42]';
            if (selectedId) {
              if (right) style = 'bg-[#E9F5EE] border-[#145A42]';
              else if (picked) style = 'bg-amber-50 border-amber-400';
              else style = 'bg-slate-50 border-slate-200 opacity-60';
            }

            return (
              <button
                key={opt.id}
                disabled={Boolean(selectedId)}
                onClick={() => handleSelect(opt)}
                className={`py-6 rounded-2xl border-2 font-arabic text-4xl text-[#103B2E] transition ${style}`}
              >
                {opt.arabicCharacter}
              </button>
            );
          })}
        </div>

        {/* No automatic progression before feedback */}
        {selectedId && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-4 text-sm font-bold text-center border ${
                selectedId === current.target.id
                  ? 'bg-[#E9F5EE] border-[#145A42] text-[#103B2E]'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {selectedId === current.target.id
                ? `Bahut Khoob! Bilkul Sahi (${current.target.romanName}).`
                : `Koi Baat Nahi. Sahi harf "${current.target.romanName}" (${current.target.arabicCharacter}) tha.`}
            </div>
            <button
              onClick={handleNext}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-3.5 rounded-xl"
            >
              <span>{index < questions.length - 1 ? 'Next Question' : 'View Results'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
