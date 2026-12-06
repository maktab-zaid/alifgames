import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  Lock,
  Play,
  Trophy,
} from 'lucide-react';
import { LearningMode, LevelCurriculum, LevelProgressEntry, StudentProgress } from '../types/qaidah';

interface GenericLevelHubProps {
  level: LevelCurriculum;
  progress: StudentProgress;
  learningMode: LearningMode;
  onBackToDashboard: () => void;
  onStartLesson: () => void;
  onStartActivity: (activityId: string) => void;
  onStartFinalTest: () => void;
}

export const GenericLevelHub: React.FC<GenericLevelHubProps> = ({
  level,
  progress,
  learningMode,
  onBackToDashboard,
  onStartLesson,
  onStartActivity,
  onStartFinalTest,
}) => {
  const entry: LevelProgressEntry = progress.levelsProgress?.[level.id] || {
    lessonCompleted: false,
    gamesCompleted: {},
  };

  const completedGamesCount = level.activities.filter(
    (a) => Boolean(entry.gamesCompleted[a.id])
  ).length;
  const isFinalUnlocked = completedGamesCount === level.activities.length;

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
          Takhti Number {level.takhtiNumber} • {level.topic} ({learningMode.toUpperCase()} Mode)
        </span>
      </div>

      {/* Header */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            LEVEL {String(level.levelNumber).padStart(2, '0')}
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#103B2E]">
            {level.title}
          </h2>
          <ul className="mt-2 space-y-1 text-xs sm:text-sm text-slate-600">
            {level.objectives.map((obj) => (
              <li key={obj}>• {obj}</li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-[#F7F9F6] border border-slate-200 rounded-2xl px-4 py-2.5 text-center">
            <div className="text-[11px] font-bold text-slate-500">Total Points</div>
            <div className="text-lg font-extrabold text-[#145A42]">{progress.totalPoints}</div>
          </div>
          <div className="bg-[#F7F9F6] border border-slate-200 rounded-2xl px-4 py-2.5 text-center">
            <div className="text-[11px] font-bold text-slate-500">Stars</div>
            <div className="text-lg font-extrabold text-[#D6AD55]">{progress.stars} ⭐</div>
          </div>
        </div>
      </div>

      {/* Lesson Card */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E9F5EE] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-[#145A42]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-[#103B2E]">
                Level Introduction, Rule & Visual Examples
              </h3>
              {entry.lessonCompleted && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#145A42]">
                  <CheckCircle2 className="w-4 h-4" /> Completed
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-1 line-clamp-2">{level.ruleText}</p>
          </div>
        </div>

        <button
          onClick={onStartLesson}
          className="inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-bold px-5 py-3 rounded-xl shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{entry.lessonCompleted ? 'Review Lesson' : 'Start Lesson'}</span>
        </button>
      </div>

      {/* Interactive Mini-Games */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Gamepad2 className="w-5 h-5 text-[#145A42]" />
          <h3 className="text-lg font-extrabold text-[#103B2E]">
            Interactive Practice Games ({completedGamesCount}/{level.activities.length} Completed)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {level.activities.map((act, idx) => {
            const rec = entry.gamesCompleted[act.id];
            return (
              <div
                key={act.id}
                className="rounded-2xl border border-slate-200 hover:border-[#145A42] bg-[#F7F9F6] p-5 flex flex-col justify-between transition"
              >
                <div>
                  <span className="text-[11px] font-bold text-slate-500">
                    GAME 0{idx + 1}
                  </span>
                  <h4 className="font-extrabold text-base text-[#103B2E] mt-1">{act.title}</h4>
                  <p className="text-xs font-semibold text-[#145A42]">{act.subtitle}</p>
                  <p className="text-xs text-slate-600 mt-2">{act.instructions}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  {rec ? (
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className="font-bold text-[#145A42]">
                        Best: {rec.bestAccuracy}% ({rec.bestScore} pts)
                      </span>
                      <span>{'⭐'.repeat(rec.stars)}</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 mb-2.5">Not played yet</div>
                  )}

                  <button
                    onClick={() => onStartActivity(act.id)}
                    className="w-full bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-bold py-2.5 rounded-xl transition"
                  >
                    {rec ? 'Play Again' : 'Khelo'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Test */}
      <div
        className={`rounded-3xl p-6 border-2 ${
          isFinalUnlocked
            ? 'bg-gradient-to-r from-[#145A42] to-[#103B2E] text-white border-[#D6AD55]'
            : 'bg-slate-100 text-slate-600 border-slate-200'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isFinalUnlocked ? 'bg-[#D6AD55] text-[#103B2E]' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {isFinalUnlocked ? <Trophy className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="text-lg font-extrabold">
                LEVEL {String(level.levelNumber).padStart(2, '0')} – FINAL ASSESSMENT
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 ${
                  isFinalUnlocked ? 'text-emerald-100' : 'text-slate-500'
                }`}
              >
                {isFinalUnlocked
                  ? 'Congratulations! Final Test Unlocked. Agle level par jane ke liye 80% score karein.'
                  : `Complete all ${level.activities.length} games in this level to unlock Final Assessment (${completedGamesCount}/${level.activities.length} done).`}
              </p>
              {entry.finalTestResult && (
                <p className="text-xs font-bold mt-2 text-[#D6AD55]">
                  Last Attempt: {entry.finalTestResult.scorePercentage}% (
                  {entry.finalTestResult.passed ? 'PASSED ✅' : 'Retry Needed'})
                </p>
              )}
            </div>
          </div>

          <button
            disabled={!isFinalUnlocked}
            onClick={onStartFinalTest}
            className={`px-6 py-3.5 rounded-2xl font-extrabold text-sm shrink-0 transition ${
              isFinalUnlocked
                ? 'bg-[#D6AD55] hover:bg-[#c59b43] text-[#103B2E] shadow-md'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isFinalUnlocked ? 'Start Final Test' : 'Locked'}
          </button>
        </div>
      </div>
    </div>
  );
};
