import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Gamepad2,
  Home,
  Maximize2,
  Minimize2,
  MoreVertical,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppLanguage, UI_STRINGS } from '../data/i18n';
import { StudentProgress, UserProfile } from '../types/qaidah';

export type DockTab = 'home' | 'learn' | 'play' | 'rank' | 'rewards';

interface GameWorldShellProps {
  user: UserProfile | null;
  progress: StudentProgress;
  highestLevel: number;
  language: AppLanguage;
  muted: boolean;
  isFullscreen: boolean;
  activeTab?: DockTab;
  showDock?: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onOpenSidebar: () => void;
  onTabHome: () => void;
  onTabLearn: () => void;
  onTabPlay: () => void;
  onTabRank: () => void;
  onTabRewards: () => void;
  children: React.ReactNode;
}

const FS_GUIDE_SEEN_KEY = 'qq_fs_guide_seen_v1';

export const GameWorldShell: React.FC<GameWorldShellProps> = ({
  user,
  progress,
  highestLevel,
  language,
  muted,
  isFullscreen,
  activeTab = 'home',
  showDock = true,
  onToggleMute,
  onToggleFullscreen,
  onOpenSidebar,
  onTabHome,
  onTabLearn,
  onTabPlay,
  onTabRank,
  onTabRewards,
  children,
}) => {
  const t = UI_STRINGS[language];
  const isRtl = language === 'ur' || language === 'ar';
  const lvlPct = Math.min(100, Math.round((highestLevel / 50) * 100));

  const [showFsGuide, setShowFsGuide] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem(FS_GUIDE_SEEN_KEY) && !isFullscreen;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isFullscreen && showFsGuide) {
      setShowFsGuide(false);
      try {
        sessionStorage.setItem(FS_GUIDE_SEEN_KEY, '1');
      } catch {
        // ignore
      }
    }
  }, [isFullscreen, showFsGuide]);

  const dismissFsGuide = () => {
    setShowFsGuide(false);
    try {
      sessionStorage.setItem(FS_GUIDE_SEEN_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative w-full h-[100dvh] overflow-hidden flex flex-col justify-between bg-[#0a2239] text-white select-none"
    >
      {/* 3D Islamic Twilight Masjid & Sky Background (Pure Layered 3D SVG, Zero Kid Photos) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#1a4f7a_0%,_#0d2d47_45%,_#0b352c_85%,_#07201a_100%)]" />

        {/* Glowing 3D Crescent Moon */}
        <div className="absolute top-6 right-[22%] w-12 h-12 rounded-full shadow-[inset_-10px_-3px_0_0_#FDE68A] drop-shadow-[0_0_16px_rgba(253,230,138,0.65)] opacity-95" />

        {/* Warm Hanging Golden Lanterns (Left & Right) */}
        <div className="absolute top-0 left-5 sm:left-12 flex flex-col items-center opacity-85">
          <div className="w-0.5 h-10 bg-amber-300/60" />
          <div className="w-6 h-8 rounded-lg bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border border-amber-100 shadow-[0_0_24px_rgba(251,191,36,0.75)] flex items-center justify-center text-xs">
            ✨
          </div>
        </div>
        <div className="hidden sm:flex absolute top-0 right-24 flex-col items-center opacity-80">
          <div className="w-0.5 h-8 bg-amber-300/60" />
          <div className="w-5 h-7 rounded-lg bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border border-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.7)]" />
        </div>

        {/* 3D Volumetric Clouds */}
        <div className="animate-cloud-drift cloud-3d absolute top-14 left-8 w-32 h-9 rounded-full" />
        <div className="animate-cloud-drift cloud-3d absolute top-24 right-12 w-36 h-10 rounded-full" />

        {/* Twinkling Stars */}
        <span className="absolute top-8 left-[24%] text-amber-200 text-xs animate-pulse">✦</span>
        <span className="absolute top-14 right-[32%] text-amber-100 text-sm animate-pulse">★</span>
        <span className="absolute top-24 left-[44%] text-amber-200/80 text-xs">✦</span>

        {/* 3D Shaded Masjid Domes & Minarets */}
        <svg
          viewBox="0 0 600 180"
          className="absolute bottom-14 inset-x-0 w-full h-40 sm:h-52 opacity-55"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="dome3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="50%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
            <linearGradient id="wall3d" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4e44" />
              <stop offset="100%" stopColor="#0a261f" />
            </linearGradient>
          </defs>
          {/* Left Minaret */}
          <rect x="40" y="60" width="18" height="120" fill="url(#wall3d)" />
          <path d="M38 60 Q49 32 60 60 Z" fill="#D6AD55" />
          {/* Left Dome */}
          <path d="M110 120 Q155 45 200 120 Z" fill="url(#dome3d)" />
          <rect x="153" y="45" width="4" height="14" fill="#FDE68A" />
          {/* Center Grand Dome */}
          <path d="M240 120 Q300 22 360 120 Z" fill="url(#dome3d)" />
          <rect x="298" y="20" width="4" height="18" fill="#FDE68A" />
          {/* Right Dome */}
          <path d="M400 120 Q445 45 490 120 Z" fill="url(#dome3d)" />
          <rect x="443" y="45" width="4" height="14" fill="#FDE68A" />
          {/* Right Minaret */}
          <rect x="542" y="60" width="18" height="120" fill="url(#wall3d)" />
          <path d="M540 60 Q551 32 562 60 Z" fill="#D6AD55" />
          {/* Base Wall */}
          <rect x="0" y="120" width="600" height="60" fill="url(#wall3d)" />
        </svg>

        {/* Road & Animated 3D Star Car */}
        <div className="absolute bottom-14 inset-x-0 h-6 bg-gradient-to-b from-[#13382c] to-[#081b15] border-t-2 border-[#D6AD55]/40 overflow-hidden shadow-inner">
          <div className="animate-car-drive inline-flex items-center gap-1 text-base leading-6">
            <span>🚗</span>
            <span className="text-[11px] text-amber-300">✨⭐</span>
          </div>
        </div>
      </div>

      {/* Persistent 3D Top HUD */}
      <header className="relative z-20 max-w-4xl w-full mx-auto px-3 pt-2.5 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="btn-3d flex items-center gap-2 bg-gradient-to-b from-[#17465a] to-[#0d2a38] border-b-[#071821] border border-[#D6AD55]/80 rounded-full py-1 pl-1.5 pr-3"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FDE68A] to-[#D6AD55] text-[#103B2E] flex items-center justify-center font-extrabold text-sm shadow-inner">
            🌙
          </div>
          <div className="text-left leading-tight">
            <div className="text-[11px] font-extrabold text-white truncate max-w-[100px]">
              {user ? user.fullName : 'Explorer'}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-bold text-amber-200">
                {t.level} {highestLevel}
              </span>
              <div className="w-12 h-1.5 bg-black/45 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${lvlPct}%` }} />
              </div>
            </div>
          </div>
        </button>

        <div className="relative flex items-center gap-1.5">
          <span className="hidden sm:inline-flex items-center gap-1 bg-black/40 border border-[#D6AD55]/50 rounded-full px-2.5 py-1 text-xs font-extrabold text-amber-200 shadow">
            <Star className="w-3.5 h-3.5 fill-current text-[#D6AD55]" /> {progress.stars}
          </span>

          <button
            type="button"
            onClick={onToggleMute}
            className="btn-3d w-9 h-9 rounded-full bg-gradient-to-b from-[#1a4d63] to-[#0e2e3d] border border-[#D6AD55]/75 border-b-[#081b24] flex items-center justify-center"
            title={muted ? 'Unmute' : 'Mute'}
            aria-label="Toggle Audio"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-amber-300" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-300" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              dismissFsGuide();
              onToggleFullscreen();
            }}
            className={`btn-3d w-9 h-9 rounded-full bg-gradient-to-b from-[#1a4d63] to-[#0e2e3d] border border-[#D6AD55]/85 border-b-[#081b24] flex items-center justify-center ${
              showFsGuide ? 'ring-4 ring-amber-300 animate-pulse' : ''
            }`}
            title="Full Screen"
            aria-label="Toggle Full Screen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-amber-200" />
            ) : (
              <Maximize2 className="w-4 h-4 text-amber-200" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSidebar}
            className="btn-3d w-9 h-9 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] text-[#103B2E] border border-amber-100 border-b-[#926c1d] flex items-center justify-center"
            title="Menu"
            aria-label="Open Menu"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {/* First-Load Fullscreen Arrow Guide Popup */}
          {showFsGuide && (
            <div className="absolute top-12 right-10 z-50 w-56 bg-gradient-to-b from-amber-50 to-white text-[#103B2E] rounded-2xl border-2 border-[#D6AD55] p-3 shadow-2xl animate-pop">
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs font-extrabold leading-snug">
                  <span className="inline-block text-base mr-1 animate-bounce">↗️</span>
                  Click Full Screen &amp; Enjoy Game!
                </div>
                <button
                  type="button"
                  onClick={dismissFsGuide}
                  className="w-5 h-5 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center shrink-0"
                  aria-label="Close Fullscreen Guide"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  dismissFsGuide();
                  onToggleFullscreen();
                }}
                className="mt-2 w-full btn-3d bg-gradient-to-b from-emerald-500 to-emerald-700 border-b-emerald-900 text-white text-[11px] font-extrabold py-1.5 rounded-xl"
              >
                Full Screen Karein ⛶
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area (Sticky Non-Scroll Container) */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-3 py-1.5 flex flex-col justify-center overflow-hidden">
        {children}
      </main>

      {/* Bottom 5-Tab 3D Game Dock */}
      {showDock && (
        <nav className="relative z-20 bg-gradient-to-r from-[#0c2635]/95 via-[#0f392c]/95 to-[#0c2635]/95 border-t-2 border-[#D6AD55]/80 px-2 py-1.5 shrink-0">
          <div className="max-w-lg mx-auto grid grid-cols-5 gap-1.5 text-center">
            {[
              { id: 'home' as const, label: t.home, icon: Home, onClick: onTabHome },
              { id: 'learn' as const, label: t.learn, icon: BookOpen, onClick: onTabLearn },
              { id: 'play' as const, label: t.play, icon: Gamepad2, onClick: onTabPlay },
              { id: 'rank' as const, label: t.rank, icon: Trophy, onClick: onTabRank },
              { id: 'rewards' as const, label: t.rewards, icon: Award, onClick: onTabRewards },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                    isActive
                      ? 'btn-3d bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] text-[#103B2E] border-b-[#926c1d] font-extrabold'
                      : 'hover:bg-white/10 text-white/90 font-bold'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] leading-tight mt-0.5">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
