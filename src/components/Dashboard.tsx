import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Lock,
  Play,
  Star,
  Trophy,
  User,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { ALL_50_LEVELS, COURSE_METADATA } from '../data/curriculum';
import { LearningMode, StudentProgress, UserProfile } from '../types/qaidah';
import { ModeSelector } from './ModeSelector';

interface DashboardProps {
  user: UserProfile;
  progress: StudentProgress;
  onOpenLevel01: () => void;
  onChangeMode: (mode: LearningMode) => void;
}

const TRACK_GROUPS = [
  { label: 'Takhti 1–5 (Level 01–20)', min: 1, max: 20 },
  { label: 'Takhti 6–10 (Level 21–30)', min: 21, max: 30 },
  { label: 'Takhti 11–15 (Level 31–40)', min: 31, max: 40 },
  { label: 'Takhti 16–19 (Level 41–50)', min: 41, max: 50 },
];

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  progress,
  onOpenLevel01,
  onChangeMode,
}) => {
  const [showModePicker, setShowModePicker] = useState(false);

  const lessonsDone = progress.lessonsCompleted.length;
  const gamesDone = Object.keys(progress.gamesCompleted).length;
  const testPassed = Boolean(progress.finalTestResult?.passed);
  const totalMilestones = 3 + 5 + 1; // 3 lessons + 5 games + 1 final test
  const completedMilestones = lessonsDone + gamesDone + (testPassed ? 1 : 0);
  const progressPercent = Math.round((completedMilestones / totalMilestones) * 100);

  return (
    <div className="space-y-6">
      {/* Top Student Profile & Stats Card */}
      <div className="bg-gradient-to-br from-[#145A42] to-[#103B2E] text-white rounded-3xl p-6 md:p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-[#D6AD55]/50 flex items-center justify-center shrink-0">
              <User className="w-8 h-8 text-[#D6AD55]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider bg-[#D6AD55] text-[#103B2E] px-2.5 py-0.5 rounded-full">
                  {user.learningMode.toUpperCase()} MODE
                </span>
                {user.isDemoAccount && (
                  <span className="text-[11px] bg-white/15 text-emerald-100 px-2 py-0.5 rounded-full">
                    Demo Profile
                  </span>
                )}
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-1">
                Assalamu Alaikum, {user.fullName}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
                Current Course: <strong>{COURSE_METADATA.title}</strong> • Current Level:{' '}
                <strong>Level 01 (Alif Explorer)</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onOpenLevel01}
            className="inline-flex items-center justify-center gap-2 bg-[#D6AD55] hover:bg-[#c99e44] text-[#103B2E] font-extrabold px-6 py-3.5 rounded-2xl shadow-md transition active:scale-[0.98] shrink-0"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Continue Learning</span>
          </button>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
            <div className="flex items-center gap-1.5 text-xs text-emerald-100">
              <Trophy className="w-4 h-4 text-[#D6AD55]" /> Total Points
            </div>
            <div className="text-2xl font-extrabold mt-1">{progress.totalPoints}</div>
          </div>

          <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
            <div className="flex items-center gap-1.5 text-xs text-emerald-100">
              <Star className="w-4 h-4 text-[#D6AD55] fill-current" /> Stars Earned
            </div>
            <div className="text-2xl font-extrabold mt-1">{progress.stars} ⭐</div>
          </div>

          <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
            <div className="flex items-center gap-1.5 text-xs text-emerald-100">
              <BookOpen className="w-4 h-4 text-[#D6AD55]" /> Level 01 Progress
            </div>
            <div className="text-2xl font-extrabold mt-1">{progressPercent}%</div>
          </div>

          <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
            <div className="flex items-center gap-1.5 text-xs text-emerald-100">
              <Award className="w-4 h-4 text-[#D6AD55]" /> Final Challenge
            </div>
            <div className="text-sm font-bold mt-2">
              {testPassed ? 'Passed ✅' : `${gamesDone}/5 Games Done`}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="w-full h-2.5 bg-black/25 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#D6AD55] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-[#103B2E] text-base">Learning Interface Mode</h3>
            <p className="text-xs text-slate-500">
              Teeno modes mein ek hi verified Qurani Qaidah curriculum padhaya jata hai.
            </p>
          </div>
          <button
            onClick={() => setShowModePicker((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3.5 py-2 rounded-xl hover:bg-[#d7efe1]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showModePicker ? 'Hide Modes' : 'Change Mode'}
          </button>
        </div>

        {showModePicker && (
          <div className="mt-4">
            <ModeSelector
              currentMode={user.learningMode}
              onSelectMode={(mode) => {
                onChangeMode(mode);
                setShowModePicker(false);
              }}
            />
          </div>
        )}
      </div>

      {/* 50-Level Course Structure */}
      <div className="bg-white rounded-3xl border border-emeraldBrand/15 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-xl font-extrabold text-[#103B2E]">{COURSE_METADATA.title}</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Level 01 (Alif Explorer) active hai. Levels 02–50 future expansion ke liye locked placeholders hain.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3 py-1.5 rounded-full self-start">
            1 / 50 Levels Active
          </span>
        </div>

        <div className="space-y-6">
          {TRACK_GROUPS.map((group) => {
            const levelsInGroup = ALL_50_LEVELS.filter(
              (l) => l.levelNumber >= group.min && l.levelNumber <= group.max
            );
            return (
              <div key={group.label}>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#145A42] mb-3">
                  {group.label}
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                  {levelsInGroup.map((lvl) => {
                    const isActive = lvl.status === 'active';
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        disabled={!isActive}
                        onClick={() => isActive && onOpenLevel01()}
                        className={`rounded-2xl p-3.5 text-left border transition-all ${
                          isActive
                            ? 'bg-[#E9F5EE] border-[#145A42] hover:shadow-md cursor-pointer ring-2 ring-[#D6AD55]/50'
                            : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-extrabold ${
                              isActive ? 'text-[#145A42]' : 'text-slate-400'
                            }`}
                          >
                            LEVEL {String(lvl.levelNumber).padStart(2, '0')}
                          </span>
                          {isActive ? (
                            <ChevronRight className="w-4 h-4 text-[#145A42]" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </div>
                        <div
                          className={`text-xs font-bold mt-1.5 line-clamp-2 ${
                            isActive ? 'text-[#103B2E]' : 'text-slate-400'
                          }`}
                        >
                          {isActive ? 'Alif Explorer' : 'Locked • Coming Soon'}
                        </div>
                        <div className="text-[10px] mt-1 text-slate-500">
                          Takhti {lvl.takhtiNumber}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
