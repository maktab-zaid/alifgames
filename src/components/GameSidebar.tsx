import React from 'react';
import {
  Award,
  Globe,
  Heart,
  LogIn,
  LogOut,
  Map,
  Star,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { AppLanguage, LANGUAGE_OPTIONS, STAR_ROADMAP_50 } from '../data/i18n';
import { StudentProgress, UserProfile } from '../types/qaidah';

interface GameSidebarProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile | null;
  progress: StudentProgress;
  highestLevel: number;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onOpenDashboard: () => void;
  onOpenCertificate: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenSupport: () => void;
}

export const GameSidebar: React.FC<GameSidebarProps> = ({
  open,
  onClose,
  user,
  progress,
  highestLevel,
  language,
  onChangeLanguage,
  onOpenDashboard,
  onOpenCertificate,
  onOpenLogin,
  onLogout,
  onOpenSupport,
}) => {
  if (!open) return null;

  const isGuest = !user;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-80 max-w-[88vw] bg-white h-full shadow-2xl border-l-2 border-[#D6AD55] flex flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#103B2E] to-[#145A42] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white/15 border border-[#D6AD55] flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-[#D6AD55]" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm truncate">
                {user ? user.fullName : 'Guest Explorer'}
              </div>
              <div className="text-[11px] text-amber-200">
                Level {String(highestLevel).padStart(2, '0')} • {progress.stars} ⭐ • {progress.totalPoints} pts
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
            aria-label="Close Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 flex-1">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDashboard();
              }}
              className="flex items-center justify-center gap-1.5 bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] text-xs font-extrabold py-2.5 rounded-xl"
            >
              <Trophy className="w-4 h-4" /> All Levels
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCertificate();
              }}
              className="flex items-center justify-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-extrabold py-2.5 rounded-xl"
            >
              <Award className="w-4 h-4 text-[#D6AD55]" /> Certificate
            </button>
          </div>

          {/* Language Switcher */}
          <div className="bg-[#F7F9F6] rounded-2xl border border-slate-200 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#103B2E]">
              <Globe className="w-4 h-4 text-[#145A42]" /> Language / Zabaan
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeLanguage(opt.id)}
                  className={`text-xs font-bold py-1.5 px-2 rounded-lg border transition ${
                    language === opt.id
                      ? 'bg-[#145A42] text-white border-[#145A42]'
                      : 'bg-white text-[#103B2E] border-slate-200 hover:border-[#145A42]'
                  }`}
                >
                  {opt.native}
                </button>
              ))}
            </div>
          </div>

          {/* Level 01 - 50 Journey & Star Roadmap */}
          <div className="bg-[#F7F9F6] rounded-2xl border border-slate-200 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#103B2E]">
                <Map className="w-4 h-4 text-[#145A42]" /> Level 01–50 Safar
              </span>
              <span className="text-[10px] font-bold text-[#145A42] flex items-center gap-0.5">
                <Star className="w-3 h-3 text-[#D6AD55] fill-current" /> {progress.stars}
              </span>
            </div>

            <div className="space-y-1.5">
              {STAR_ROADMAP_50.map((m) => {
                const reached = progress.stars >= m.starsRequired;
                return (
                  <div
                    key={m.levels}
                    className={`rounded-xl px-2.5 py-2 border text-[11px] flex items-center justify-between gap-2 ${
                      reached
                        ? 'bg-[#E9F5EE] border-[#145A42]/40 text-[#103B2E]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold truncate">
                        {m.badge} {m.title} (Lvl {m.levels})
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{m.desc}</div>
                    </div>
                    <span className="text-[10px] font-extrabold text-[#92400E] bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
                      {m.starsRequired} ⭐
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Account / Login / Support */}
          <div className="space-y-2">
            {isGuest ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-extrabold py-3 rounded-xl shadow"
              >
                <LogIn className="w-4 h-4" /> Login / Save Progress &amp; Certificate
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-extrabold py-2.5 rounded-xl"
              >
                <LogOut className="w-4 h-4" /> Logout ({user.fullName})
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSupport();
              }}
              className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold py-2.5 rounded-xl"
            >
              <Heart className="w-4 h-4 fill-current" /> Support Project (UPI)
            </button>
          </div>
        </div>

        {/* Developer Credit */}
        <div className="border-t border-slate-200 p-3 bg-[#F7F9F6] flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#D6AD55] bg-white shrink-0">
            <img
              src="/images/developer-arbaz.jpg"
              alt="Qureshi Mohammad Arbaz"
              className="w-full h-full object-contain object-top"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[9px] uppercase tracking-wider font-bold text-[#145A42]">
              Designed &amp; Developed by
            </div>
            <div className="text-xs font-extrabold text-[#103B2E] truncate">
              Qureshi Mohammad Arbaz
            </div>
            <div className="text-[10px] text-slate-500">Qaidah Perfect • Qurani Qaidah</div>
          </div>
        </div>
      </aside>
    </div>
  );
};
