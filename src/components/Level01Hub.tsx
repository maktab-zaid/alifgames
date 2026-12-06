import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  Lock,
  Trophy,
  Play,
  Volume2,
  Eye,
  GitMerge,
  ListOrdered,
  Search,
} from 'lucide-react';
import { LEVEL_01_GAMES } from '../data/level01';
import { GameType, LearningMode, QaidahLesson, StudentProgress } from '../types/qaidah';

interface Level01HubProps {
  lessons: QaidahLesson[];
  progress: StudentProgress;
  learningMode: LearningMode;
  onBackToDashboard: () => void;
  onStartLesson: (stage: 1 | 2 | 3) => void;
  onStartGame: (gameId: GameType) => void;
  onStartFinalTest: () => void;
}

const GAME_ICONS: Record<GameType, React.ReactNode> = {
  harf_dekho: <Eye className="w-5 h-5 text-[#145A42]" />,
  audio_pehchano: <Volume2 className="w-5 h-5 text-[#145A42]" />,
  harf_matching: <GitMerge className="w-5 h-5 text-[#145A42]" />,
  missing_harf: <ListOrdered className="w-5 h-5 text-[#145A42]" />,
  harf_hunt: <Search className="w-5 h-5 text-[#145A42]" />,
};

export const Level01Hub: React.FC<Level01HubProps> = ({
  lessons,
  progress,
  learningMode,
  onBackToDashboard,
  onStartLesson,
  onStartGame,
  onStartFinalTest,
}) => {
  const completedGamesCount = LEVEL_01_GAMES.filter(
    (g) => Boolean(progress.gamesCompleted[g.id])
  ).length;
  const isFinalTestUnlocked = completedGamesCount === LEVEL_01_GAMES.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <span className="text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full border border-[#145A42]/20">
          Takhti Number 1 • Hurufe Tahajji ({learningMode.toUpperCase()} Mode)
        </span>
      </div>

      {/* Level Header */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            LEVEL 01
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#103B2E]">
            Alif Explorer – Hurufe Tahajji
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Objective: Alif (<span className="font-arabic text-base">ا</span>) se Yaa (
            <span className="font-arabic text-base">ي</span>) tak tamaam 28 Arabic huruf ki
            visual aur audio pehchan seekhein.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-[#F7F9F6] border border-slate-200 rounded-2xl px-4 py-2.5 text-center">
            <div className="text-[11px] font-bold text-slate-500">Points</div>
            <div className="text-lg font-extrabold text-[#145A42]">{progress.totalPoints}</div>
          </div>
          <div className="bg-[#F7F9F6] border border-slate-200 rounded-2xl px-4 py-2.5 text-center">
            <div className="text-[11px] font-bold text-slate-500">Stars</div>
            <div className="text-lg font-extrabold text-[#D6AD55]">{progress.stars} ⭐</div>
          </div>
        </div>
      </div>

      {/* Lessons Section (3 Stages) */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-[#145A42]" />
          <h3 className="text-lg font-extrabold text-[#103B2E]">
            Lesson Stages (Dekho • Suno • Samjho)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {lessons
            .filter((l) => l.active)
            .map((lesson) => {
              const done = progress.lessonsCompleted.includes(lesson.stageNumber);
              return (
                <div
                  key={lesson.id}
                  className={`rounded-2xl p-5 border flex flex-col justify-between ${
                    done
                      ? 'bg-[#E9F5EE]/60 border-[#145A42]/30'
                      : 'bg-[#F7F9F6] border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-[#145A42]">
                        STAGE {lesson.stageNumber}
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#145A42]">
                          <CheckCircle2 className="w-4 h-4" /> Completed
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-[#103B2E]">{lesson.title}</h4>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-3">
                      {lesson.lessonText}
                    </p>
                  </div>

                  <button
                    onClick={() => onStartLesson(lesson.stageNumber)}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-bold py-2.5 rounded-xl transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {done ? 'Review Stage' : 'Start Stage'}
                  </button>
                </div>
              );
            })}
        </div>
      </div>

      {/* 5 Interactive Games */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-[#145A42]" />
            <h3 className="text-lg font-extrabold text-[#103B2E]">
              Five Interactive Learning Games ({completedGamesCount}/5 Completed)
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LEVEL_01_GAMES.map((game, index) => {
            const record = progress.gamesCompleted[game.id];
            return (
              <div
                key={game.id}
                className="rounded-2xl border border-slate-200 hover:border-[#145A42] bg-[#F7F9F6] p-5 flex flex-col justify-between transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                      {GAME_ICONS[game.id]}
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">
                      GAME 0{index + 1}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-base text-[#103B2E]">{game.title}</h4>
                  <p className="text-xs font-semibold text-[#145A42]">{game.subtitle}</p>
                  <p className="text-xs text-slate-600 mt-2">{game.instructions}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  {record ? (
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className="font-bold text-[#145A42]">
                        Best: {record.bestAccuracy}% ({record.bestScore} pts)
                      </span>
                      <span>{'⭐'.repeat(record.stars)}</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 mb-2.5">Not played yet</div>
                  )}

                  <button
                    onClick={() => onStartGame(game.id)}
                    className="w-full bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-bold py-2.5 rounded-xl transition"
                  >
                    {record ? 'Play Again' : 'Khelo'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Test Card */}
      <div
        className={`rounded-3xl p-6 border-2 ${
          isFinalTestUnlocked
            ? 'bg-gradient-to-r from-[#145A42] to-[#103B2E] text-white border-[#D6AD55]'
            : 'bg-slate-100 text-slate-600 border-slate-200'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isFinalTestUnlocked ? 'bg-[#D6AD55] text-[#103B2E]' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {isFinalTestUnlocked ? <Trophy className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="text-lg font-extrabold">
                ALIF EXPLORER – FINAL CHALLENGE
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 ${
                  isFinalTestUnlocked ? 'text-emerald-100' : 'text-slate-500'
                }`}
              >
                {isFinalTestUnlocked
                  ? 'Aapne sabhi 5 games complete kar liye hain! Level 01 pass karne ke liye 80% score karein.'
                  : `Final Test unlock karne ke liye pehle sabhi 5 games complete karein (${completedGamesCount}/5 done).`}
              </p>
              {progress.finalTestResult && (
                <p className="text-xs font-bold mt-2 text-[#D6AD55]">
                  Last Attempt: {progress.finalTestResult.scorePercentage}% (
                  {progress.finalTestResult.passed ? 'PASSED ✅' : 'Retry Needed'})
                </p>
              )}
            </div>
          </div>

          <button
            disabled={!isFinalTestUnlocked}
            onClick={onStartFinalTest}
            className={`px-6 py-3.5 rounded-2xl font-extrabold text-sm shrink-0 transition ${
              isFinalTestUnlocked
                ? 'bg-[#D6AD55] hover:bg-[#c59b43] text-[#103B2E] shadow-md'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isFinalTestUnlocked ? 'Start Final Test' : 'Locked'}
          </button>
        </div>
      </div>
    </div>
  );
};
