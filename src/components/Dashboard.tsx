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
import { getHighestUnlockedLevel, isLevelUnlocked } from '../services/storageService';

interface DashboardProps {
  user: UserProfile;
  progress: StudentProgress;
  onOpenLevel: (levelNumber: number) => void;
  onOpenCertificate: () => void;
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
  onOpenLevel,
  onOpenCertificate,
  onChangeMode,
}) => {
  const [showModePicker, setShowModePicker] = useState(false);

  const highestLevel = getHighestUnlockedLevel(progress);
  const completedFoundationCount =
    (progress.finalTestResult?.passed ? 1 : 0) +
    Object.values(progress.levelsProgress || {}).filter((e) => e.finalTestResult?.passed).length;
  const progressPercent = Math.round((completedFoundationCount / 20) * 100);
  const testPassed = Boolean(progress.finalTestResult?.passed);
  const gamesDone = Object.keys(progress.gamesCompleted).length;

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
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-1">
                Assalamu Alaikum, {user.fullName?.trim() || 'Student'}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
                Current Course: <strong>{COURSE_METADATA.title}</strong> • Highest Unlocked:{' '}
                <strong>Level {String(highestLevel).padStart(2, '0')}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenLevel(highestLevel)}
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

      {/* 100-Star Certificate Card */}
      {(() => {
        const certUnlocked = progress.stars >= 100;
        const starPct = Math.min(100, Math.round((progress.stars / 100) * 100));
        return (
          <div
            className={`rounded-3xl border-2 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              certUnlocked
                ? 'bg-gradient-to-r from-[#E9F5EE] to-[#fef9e7] border-[#D6AD55]'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-start gap-3.5 flex-1">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  certUnlocked ? 'bg-[#145A42] text-[#D6AD55]' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {certUnlocked ? <Award className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-[#103B2E] text-base">
                    🏆 Qaidah Perfect Certificate
                  </h3>
                  <span className="text-[11px] font-bold bg-[#FEF3C7] text-[#92400E] px-2.5 py-0.5 rounded-full">
                    {progress.stars} / 100 ⭐ Stars
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {certUnlocked
                    ? 'MashaAllah! Aapke 100 Stars poore ho gaye hain. Apna Naam aur Complete Levels ke saath Certificate dekhein!'
                    : '100 Stars poore hone par aapka Naam aur paar kiye hue Levels ke saath Certificate unlock ho jayega.'}
                </p>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2.5 max-w-sm">
                  <div
                    className="h-full bg-[#D6AD55] transition-all duration-300"
                    style={{ width: `${starPct}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!certUnlocked}
              onClick={onOpenCertificate}
              className={`px-5 py-3 rounded-2xl font-extrabold text-xs sm:text-sm shrink-0 transition ${
                certUnlocked
                  ? 'bg-[#145A42] hover:bg-[#103B2E] text-white shadow'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {certUnlocked ? 'View Certificate ➔' : 'Locked (100 ⭐)'}
            </button>
          </div>
        );
      })()}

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
              Foundation Levels 01–20 (Takhti 1–5) progressive unlock ke saath active hain. Levels 21–50 Coming Soon hain.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3 py-1.5 rounded-full self-start">
            20 / 50 Foundation Active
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
                    const isFoundation = lvl.levelNumber <= 20;
                    const unlocked = isFoundation && isLevelUnlocked(progress, lvl.levelNumber);
                    const passed =
                      lvl.levelNumber === 1
                        ? Boolean(progress.finalTestResult?.passed)
                        : Boolean(progress.levelsProgress?.[lvl.id]?.finalTestResult?.passed);
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => unlocked && onOpenLevel(lvl.levelNumber)}
                        className={`rounded-2xl p-3.5 text-left border transition-all ${
                          unlocked
                            ? 'bg-[#E9F5EE] border-[#145A42] hover:shadow-md cursor-pointer ring-2 ring-[#D6AD55]/50'
                            : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-extrabold ${
                              unlocked ? 'text-[#145A42]' : 'text-slate-400'
                            }`}
                          >
                            LEVEL {String(lvl.levelNumber).padStart(2, '0')}
                          </span>
                          {unlocked ? (
                            <ChevronRight className="w-4 h-4 text-[#145A42]" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </div>
                        <div
                          className={`text-xs font-bold mt-1.5 line-clamp-2 ${
                            unlocked ? 'text-[#103B2E]' : 'text-slate-400'
                          }`}
                        >
                          {isFoundation ? lvl.title : 'Locked • Coming Soon'}
                        </div>
                        <div className="text-[10px] mt-1 text-slate-500">
                          {passed
                            ? 'Completed ✅'
                            : isFoundation
                            ? `Takhti ${lvl.takhtiNumber} ${unlocked ? '• Unlocked' : '• Pass Prev'}`
                            : `Takhti ${lvl.takhtiNumber}`}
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
