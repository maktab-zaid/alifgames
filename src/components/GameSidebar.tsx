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
import { AppLanguage, LANGUAGE_OPTIONS } from '../data/i18n';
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
        className="w-64 max-w-[78vw] bg-gradient-to-b from-[#0d2d47] via-[#0e3a32] to-[#08221c] text-white h-full shadow-2xl border-l-2 border-[#D6AD55] flex flex-col justify-between overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0a2338] to-[#145A42] text-white px-3 py-2.5 border-b border-[#D6AD55]/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] text-[#103B2E] flex items-center justify-center shrink-0 shadow">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-cartoon font-extrabold text-xs truncate">
                {user ? user.fullName : 'Guest Explorer'}
              </div>
              <div className="text-[10px] text-amber-200">
                Lvl {String(highestLevel).padStart(2, '0')} • {progress.stars} ⭐ • {progress.totalPoints} pts
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
            aria-label="Close Menu"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-2.5 space-y-2.5 flex-1 min-h-0 flex flex-col justify-center">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDashboard();
              }}
              className="btn-3d flex items-center justify-center gap-1 bg-gradient-to-b from-emerald-400 to-[#145A42] border border-emerald-200 border-b-[#0a2e22] text-white text-[11px] font-extrabold py-2 rounded-xl"
            >
              <Trophy className="w-3.5 h-3.5" /> Levels
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCertificate();
              }}
              className="btn-3d flex items-center justify-center gap-1 bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] border border-amber-100 border-b-[#8b6819] text-[#103B2E] text-[11px] font-extrabold py-2 rounded-xl"
            >
              <Award className="w-3.5 h-3.5" /> Certificate
            </button>
          </div>

          {/* Language Switcher */}
          <div className="bg-white/10 rounded-xl border border-[#D6AD55]/40 p-2 space-y-1.5">
            <div className="flex items-center gap-1 text-[10px] font-extrabold text-amber-200">
              <Globe className="w-3.5 h-3.5" /> Language
            </div>
            <div className="grid grid-cols-2 gap-1">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeLanguage(opt.id)}
                  className={`text-[10px] font-bold py-1 px-1.5 rounded-lg border transition ${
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

          {/* Level 01 - 50 Journey */}
          <div className="bg-white/10 rounded-xl border border-[#D6AD55]/40 p-2 space-y-1">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10px] font-extrabold text-amber-200">
                <Map className="w-3.5 h-3.5" /> Levels 01–50
              </span>
              <span className="text-[10px] font-bold text-amber-200 flex items-center gap-0.5">
                <Star className="w-3 h-3 text-[#D6AD55] fill-current" /> {progress.stars}
              </span>
            </div>
            <div className="text-[10px] text-emerald-100/90 leading-snug">
              80%+ score se agla level unlock aur <strong className="text-amber-200">Certificate</strong> paayein.
            </div>
          </div>

          {/* Account / Login / Support */}
          <div className="space-y-1.5">
            {isGuest ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="btn-3d w-full flex items-center justify-center gap-1.5 bg-gradient-to-b from-sky-400 to-blue-600 border border-sky-200 border-b-blue-900 text-white text-[11px] font-extrabold py-2 rounded-xl"
              >
                <LogIn className="w-3.5 h-3.5" /> Login / Save Progress
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-1.5 bg-red-500/20 border border-red-300/40 text-red-100 hover:bg-red-500/30 text-[11px] font-extrabold py-2 rounded-xl"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout ({user.fullName})
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSupport();
              }}
              className="btn-3d w-full flex items-center justify-center gap-1.5 bg-gradient-to-b from-pink-400 to-rose-600 border border-pink-200 border-b-rose-900 text-white text-[11px] font-extrabold py-2 rounded-xl"
            >
              <Heart className="w-3.5 h-3.5 fill-current" /> Support (UPI)
            </button>
          </div>
        </div>

        {/* Developer Credit */}
        <div className="border-t border-[#D6AD55]/30 p-2 bg-black/30 flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-[#D6AD55] bg-white shrink-0">
            <img
              src="/images/developer-arbaz.jpg"
              alt="Qureshi Mohammad Arbaz"
              className="w-full h-full object-contain object-top"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[8px] uppercase tracking-wider font-bold text-amber-200">
              Designed &amp; Developed by
            </div>
            <div className="text-[11px] font-extrabold text-white truncate">
              Qureshi Mohammad Arbaz
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
