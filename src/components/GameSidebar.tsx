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
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-80 max-w-[88vw] bg-gradient-to-b from-[#0d2d47] via-[#0e3a32] to-[#08221c] text-white h-full shadow-2xl border-l-2 border-[#D6AD55] flex flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0a2338] to-[#145A42] text-white p-4 border-b border-[#D6AD55]/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] text-[#103B2E] flex items-center justify-center shrink-0 shadow">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-cartoon font-extrabold text-sm truncate">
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
              className="btn-3d flex items-center justify-center gap-1.5 bg-gradient-to-b from-emerald-400 to-[#145A42] border border-emerald-200 border-b-[#0a2e22] text-white text-xs font-extrabold py-2.5 rounded-xl"
            >
              <Trophy className="w-4 h-4" /> Progress Map
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCertificate();
              }}
              className="btn-3d flex items-center justify-center gap-1.5 bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] border border-amber-100 border-b-[#8b6819] text-[#103B2E] text-xs font-extrabold py-2.5 rounded-xl"
            >
              <Award className="w-4 h-4" /> Certificate
            </button>
          </div>

          {/* Language Switcher */}
          <div className="bg-white/10 rounded-2xl border border-[#D6AD55]/40 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
              <Globe className="w-4 h-4" /> Language / Zabaan
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeLanguage(opt.id)}
                  className={`text-xs font-bold py-1.5 px-2 rounded-lg border transition ${
                    language === opt.id
                      ? 'bg-[#D6AD55] text-[#103B2E] border-amber-100 font-extrabold'
                      : 'bg-black/25 text-white border-white/15 hover:border-[#D6AD55]'
                  }`}
                >
                  {opt.native}
                </button>
              ))}
            </div>
          </div>

          {/* Level 01 - 50 Journey & Star Roadmap */}
          <div className="bg-white/10 rounded-2xl border border-[#D6AD55]/40 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
                <Map className="w-4 h-4" /> Level 01–50 Safar
              </span>
              <span className="text-[10px] font-bold text-amber-200 flex items-center gap-0.5">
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
                        ? 'bg-emerald-500/25 border-emerald-300/60 text-white'
                        : 'bg-black/25 border-white/10 text-emerald-100/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold truncate">
                        {m.badge} {m.title} (Lvl {m.levels})
                      </div>
                      <div className="text-[10px] opacity-80 truncate">{m.desc}</div>
                    </div>
                    <span className="text-[10px] font-extrabold text-[#103B2E] bg-[#FDE68A] px-2 py-0.5 rounded-full shrink-0">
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
                className="btn-3d w-full flex items-center justify-center gap-2 bg-gradient-to-b from-sky-400 to-blue-600 border border-sky-200 border-b-blue-900 text-white text-xs font-extrabold py-2.5 rounded-xl"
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
                className="w-full flex items-center justify-center gap-2 bg-red-500/20 border border-red-300/40 text-red-100 hover:bg-red-500/30 text-xs font-extrabold py-2.5 rounded-xl"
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
              className="btn-3d w-full flex items-center justify-center gap-2 bg-gradient-to-b from-pink-400 to-rose-600 border border-pink-200 border-b-rose-900 text-white text-xs font-extrabold py-2.5 rounded-xl"
            >
              <Heart className="w-4 h-4 fill-current" /> Support Project (UPI)
            </button>
          </div>
        </div>

        {/* Developer Credit */}
        <div className="border-t border-[#D6AD55]/30 p-3 bg-black/30 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#D6AD55] bg-white shrink-0">
            <img
              src="/images/developer-arbaz.jpg"
              alt="Qureshi Mohammad Arbaz"
              className="w-full h-full object-contain object-top"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[9px] uppercase tracking-wider font-bold text-amber-200">
              Designed &amp; Developed by
            </div>
            <div className="text-xs font-extrabold text-white truncate">
              Qureshi Mohammad Arbaz
            </div>
            <div className="text-[10px] text-emerald-200/80">Qaidah Perfect • Qurani Qaidah</div>
          </div>
        </div>
      </aside>
    </div>
  );
};
