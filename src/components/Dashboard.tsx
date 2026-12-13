import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Lock,
  Play,
  Sparkles,
  Star,
  Trophy,
  User,
} from 'lucide-react';
import { ALL_50_LEVELS, COURSE_METADATA } from '../data/curriculum';
import { LearningMode, StudentProgress, UserProfile } from '../types/qaidah';
import { getHighestUnlockedLevel, isLevelUnlocked } from '../services/storageService';
import { AppLanguage, UI_STRINGS } from '../data/i18n';

interface DashboardProps {
  user: UserProfile;
  progress: StudentProgress;
  language?: AppLanguage;
  onOpenLevel: (levelNumber: number) => void;
  onOpenCertificate: () => void;
  onChangeMode: (mode: LearningMode) => void;
}

const TAKHTI_GROUPS = [
  { id: 't1', label: 'Takhti 1 • Huruf-e-Tahajji & Shuruat (Level 01–04)', min: 1, max: 4, color: 'from-emerald-50 to-teal-50 border-emerald-200' },
  { id: 't2', label: 'Takhti 2 • Murakkabat & Shapes (Level 05–08)', min: 5, max: 8, color: 'from-sky-50 to-indigo-50 border-sky-200' },
  { id: 't3', label: 'Takhti 3 • Harakaat: Zabar, Zer, Pesh (Level 09–12)', min: 9, max: 12, color: 'from-amber-50 to-orange-50 border-amber-200' },
  { id: 't4', label: 'Takhti 4 • Tanween & Maddah (Level 13–16)', min: 13, max: 16, color: 'from-pink-50 to-rose-50 border-pink-200' },
  { id: 't5', label: 'Takhti 5 • Leen, Sukoon & Tashdeed (Level 17–20)', min: 17, max: 20, color: 'from-violet-50 to-purple-50 border-violet-200' },
  { id: 't6', label: 'Takhti 6 • Level 21 Mastery (500 ⭐) & Coming Soon', min: 21, max: 50, color: 'from-yellow-50 to-amber-50 border-amber-300' },
];

const MODE_OPTIONS: Array<{
  id: LearningMode;
  label: string;
  badge: string;
  desc: string;
  gradient: string;
}> = [
  { id: 'kids', label: 'Kids', badge: '🎨 Fun', desc: 'Hints + Slow Pace', gradient: 'from-pink-500 to-amber-500' },
  { id: 'standard', label: 'Standard', badge: '⚡ Clear', desc: 'Balanced Pace', gradient: 'from-sky-500 to-indigo-500' },
  { id: 'advanced', label: 'Advanced', badge: '📖 Fast', desc: 'Fast + No Hints', gradient: 'from-emerald-600 to-teal-700' },
];

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  progress,
  language = 'roman',
  onOpenLevel,
  onOpenCertificate,
  onChangeMode,
}) => {
  const t = UI_STRINGS[language];
  const highestLevel = getHighestUnlockedLevel(progress);
  const [openTakhti, setOpenTakhti] = useState<string>('t1');

  const completedFoundationCount =
    (progress.finalTestResult?.passed ? 1 : 0) +
    Object.values(progress.levelsProgress || {}).filter((e) => e.finalTestResult?.passed).length;
  const progressPercent = Math.round((completedFoundationCount / 20) * 100);
  const certUnlocked = progress.stars >= 200;
  const starPct = Math.min(100, Math.round((progress.stars / 200) * 100));
  const lvl21Unlocked = progress.stars >= 500;
  const activeModeObj = MODE_OPTIONS.find((m) => m.id === user.learningMode) || MODE_OPTIONS[0];

  return (
    <div className="space-y-3">
      {/* Compact 2-Column Top Bar: Assalamu Alaikum (Left) + Learning Mode (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Left Column: Compact Assalamu Alaikum + Progress */}
        <div className="lg:col-span-7 bg-gradient-to-r from-[#145A42] via-emerald-700 to-teal-700 text-white rounded-2xl p-3.5 shadow-md border border-[#D6AD55]/40 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-[#D6AD55]/60 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-[#D6AD55]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                  Assalamu Alaikum, {user.fullName?.trim() || 'Student'}
                </h2>
                <p className="text-[10px] sm:text-[11px] text-emerald-100 truncate">
                  {COURSE_METADATA.title} • Level {String(highestLevel).padStart(2, '0')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 bg-white/15 px-2 py-1 rounded-lg text-[11px] font-extrabold">
                <Trophy className="w-3 h-3 text-[#D6AD55]" /> {progress.totalPoints}
              </span>
              <span className="inline-flex items-center gap-1 bg-white/15 px-2 py-1 rounded-lg text-[11px] font-extrabold">
                <Star className="w-3 h-3 text-[#D6AD55] fill-current" /> {progress.stars}
              </span>
              <button
                onClick={() => onOpenLevel(highestLevel)}
                className="inline-flex items-center gap-1 bg-[#D6AD55] hover:bg-[#c99e44] text-[#103B2E] font-extrabold px-3 py-1.5 rounded-lg text-xs shadow transition active:scale-[0.98]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t.play}</span>
              </button>
            </div>
          </div>

          {/* Qaidah Loading / Progress Bar */}
          <div className="mt-2.5 flex items-center gap-2.5">
            <div className="flex-1 h-1.5 bg-black/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#D6AD55] to-amber-300 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[10px] font-extrabold text-amber-200 shrink-0">
              {progressPercent}% Qaidah
            </span>
          </div>
        </div>

        {/* Right Column: Direct 3 Learning Modes */}
        <div className="lg:col-span-5 bg-white rounded-2xl border-2 border-sky-200/80 p-3 shadow-sm flex flex-col justify-center">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-extrabold text-[#103B2E] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" /> Learning Mode
            </span>
            <span className="text-[10px] font-bold text-[#145A42]">
              Active: {activeModeObj.desc}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {MODE_OPTIONS.map((m) => {
              const active = user.learningMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeMode(m.id)}
                  className={`rounded-xl py-1.5 px-1.5 text-center border-2 transition ${
                    active
                      ? `bg-gradient-to-r ${m.gradient} text-white border-transparent shadow-sm`
                      : 'bg-slate-50 hover:bg-slate-100 text-[#103B2E] border-slate-200'
                  }`}
                >
                  <div className="text-xs font-extrabold leading-tight">{m.label}</div>
                  <div className={`text-[9px] leading-tight ${active ? 'text-white/90' : 'text-slate-500'}`}>
                    {m.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact 100-Star Certificate + 200-Star Level 21 Row */}
      <div
        className={`rounded-2xl border-2 px-3.5 py-2.5 shadow-sm flex items-center justify-between gap-3 ${
          certUnlocked
            ? 'bg-gradient-to-r from-[#E9F5EE] to-[#fef9e7] border-[#D6AD55]'
            : 'bg-gradient-to-r from-amber-50/70 to-white border-amber-200'
        }`}
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              certUnlocked ? 'bg-[#145A42] text-[#D6AD55]' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {certUnlocked ? <Award className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-[#103B2E] text-xs sm:text-sm truncate">
                🏆 Qaidah Perfect Certificate
              </h3>
              <span className="text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full">
                {progress.stars} / 200 ⭐
              </span>
              <span className="text-[10px] text-slate-500 hidden sm:inline">
                • {lvl21Unlocked ? 'Level 21 (500 ⭐) Unlocked!' : `500 ⭐ → Level 21 Mastery`}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1 max-w-xs">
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
          className={`px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 transition ${
            certUnlocked
              ? 'bg-[#145A42] hover:bg-[#103B2E] text-white shadow'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          {certUnlocked ? 'Certificate ➔' : 'Locked (200 ⭐)'}
        </button>
      </div>

      {/* Takhti-wise Dropdown Levels */}
      <div className="bg-white rounded-3xl border-2 border-emerald-200/70 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#103B2E] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#145A42]" /> Qurani Qaidah Levels (Takhti-wise)
            </h3>
          </div>
          <span className="text-[11px] font-bold bg-[#E9F5EE] text-[#145A42] px-2.5 py-1 rounded-full">
            21 Levels Active
          </span>
        </div>

        <div className="space-y-2.5">
          {TAKHTI_GROUPS.map((group) => {
            const isOpen = openTakhti === group.id;
            const levelsInGroup = ALL_50_LEVELS.filter(
              (l) => l.levelNumber >= group.min && l.levelNumber <= group.max
            );
            return (
              <div
                key={group.id}
                className={`rounded-2xl border bg-gradient-to-r ${group.color} overflow-hidden`}
              >
                <button
                  type="button"
                  onClick={() => setOpenTakhti(isOpen ? '' : group.id)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-extrabold text-xs sm:text-sm text-[#103B2E]"
                >
                  <span>{group.label}</span>
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-[#145A42] shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#145A42] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-3 pb-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {levelsInGroup.map((lvl) => {
                      const isActiveScope = lvl.levelNumber <= 21;
                      const unlocked = isActiveScope && isLevelUnlocked(progress, lvl.levelNumber);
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
                          className={`rounded-xl p-3 text-left border-2 transition-all ${
                            unlocked
                              ? 'bg-white border-[#145A42]/60 hover:shadow-md cursor-pointer'
                              : 'bg-white/60 border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[11px] font-extrabold ${
                                unlocked ? 'text-[#145A42]' : 'text-slate-400'
                              }`}
                            >
                              LVL {String(lvl.levelNumber).padStart(2, '0')}
                            </span>
                            {unlocked ? (
                              <ChevronRight className="w-3.5 h-3.5 text-[#145A42]" />
                            ) : (
                              <Lock className="w-3 h-3 text-slate-400" />
                            )}
                          </div>
                          <div
                            className={`text-xs font-bold mt-1 line-clamp-1 ${
                              unlocked ? 'text-[#103B2E]' : 'text-slate-400'
                            }`}
                          >
                            {isActiveScope ? lvl.title : 'Coming Soon'}
                          </div>
                          <div className="text-[10px] mt-0.5 text-slate-500">
                            {passed
                              ? 'Done ✅'
                              : lvl.levelNumber === 21
                              ? unlocked
                                ? '500 ⭐ Unlocked'
                                : '500 ⭐ Needed'
                              : isActiveScope
                              ? unlocked
                                ? 'Unlocked'
                                : 'Locked'
                              : 'Soon'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
