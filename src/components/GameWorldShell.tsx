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
  dimBackground?: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onOpenSidebar: () => void;
  onOpenLevels?: () => void;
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
  dimBackground = false,
  onToggleMute,
  onToggleFullscreen,
  onOpenSidebar,
  onOpenLevels,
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
      className="fixed inset-0 h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#0a2239] text-white select-none"
    >
      {/* Real 3D Masjid, Lanterns & Twilight Sky Background (Zero Kid Photos) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/images/masjid-3d-bg.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div
          className={`absolute inset-0 transition-all duration-300 ${
            dimBackground
              ? 'bg-[#051828]/75 backdrop-blur-sm'
              : 'bg-gradient-to-b from-[#081a2e]/45 via-transparent to-[#071f19]/65'
          }`}
        />

        {/* Subtle Twinkling Stars */}
        <span className="absolute top-12 left-[22%] text-amber-200 text-xs animate-pulse">✦</span>
        <span className="absolute top-16 right-[26%] text-amber-100 text-sm animate-pulse">★</span>
      </div>

      {/* Sticky 3D Top HUD */}
      <header className="relative z-20 max-w-4xl w-full mx-auto px-2.5 sm:px-4 pt-2 flex items-center justify-between gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenLevels || onOpenSidebar}
          title="Levels & Progress Map"
          className="btn-3d flex items-center gap-2 bg-gradient-to-b from-[#17465a]/95 to-[#0d2a38]/95 border border-[#D6AD55] border-b-[#071821] rounded-full py-1 pl-1 pr-2.5"
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#FDE68A] to-[#D6AD55] text-[#103B2E] flex items-center justify-center font-extrabold text-sm shadow-inner">
            🌙
          </div>
          <div className="text-left leading-tight">
            <div className="text-[11px] font-extrabold text-white truncate max-w-[85px] sm:max-w-[115px] font-cartoon">
              {user ? user.fullName : 'Explorer'}
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-bold text-amber-200">
                🗺️ {t.level} {highestLevel}
              </span>
              <div className="w-9 h-1.5 bg-black/45 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${lvlPct}%` }} />
              </div>
            </div>
          </div>
        </button>

        <div className="relative flex items-center gap-1 sm:gap-1.5">
          {/* Stars & Points Pills */}
          <span className="inline-flex items-center gap-1 bg-black/45 border border-[#D6AD55]/60 rounded-full px-2 py-1 text-[11px] font-extrabold text-amber-200 shadow">
            <Star className="w-3 h-3 fill-current text-[#D6AD55]" /> {progress.stars}
          </span>
          <span className="hidden xs:inline-flex sm:inline-flex items-center gap-1 bg-black/45 border border-[#D6AD55]/60 rounded-full px-2 py-1 text-[11px] font-extrabold text-amber-100 shadow">
            🪙 {progress.totalPoints}
          </span>

          <button
            type="button"
            onClick={onToggleMute}
            className="btn-3d w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-[#1a4d63] to-[#0e2e3d] border border-[#D6AD55]/80 border-b-[#081b24] flex items-center justify-center"
            title={muted ? 'Unmute' : 'Mute'}
            aria-label="Toggle Audio"
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              dismissFsGuide();
              onToggleFullscreen();
            }}
            className={`btn-3d w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-[#1a4d63] to-[#0e2e3d] border border-[#D6AD55]/85 border-b-[#081b24] flex items-center justify-center ${
              showFsGuide ? 'ring-4 ring-amber-300 animate-pulse' : ''
            }`}
            title="Full Screen"
            aria-label="Toggle Full Screen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-200" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-200" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSidebar}
            className="btn-3d w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] text-[#103B2E] border border-amber-100 border-b-[#926c1d] flex items-center justify-center"
            title="Menu"
            aria-label="Open Menu"
          >
            <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* First-Load Fullscreen Arrow Guide Popup */}
          {showFsGuide && (
            <div className="absolute top-11 right-8 z-50 w-56 bg-gradient-to-b from-amber-50 to-white text-[#103B2E] rounded-2xl border-2 border-[#D6AD55] p-3 shadow-2xl animate-pop">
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

      {/* Main Content Area (Bounded inside viewport so Top HUD & Bottom Dock never move) */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-4xl mx-auto px-2.5 sm:px-4 py-1 flex flex-col justify-center overflow-y-auto">
        {children}
      </main>

      {/* Sticky Golden-Pill Bottom 5-Tab 3D Game Dock */}
      {showDock && (
        <nav className="relative z-20 px-2.5 pb-2 pt-1 shrink-0">
          <div className="max-w-lg mx-auto card-3d-bevel bg-gradient-to-b from-[#7a4b25] via-[#5c3518] to-[#3f220d] border-2 border-[#D6AD55] rounded-full px-2 py-1 grid grid-cols-5 gap-1 text-center">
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
                  className={`flex flex-col items-center justify-center py-1 rounded-full transition ${
                    isActive
                      ? 'btn-3d bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] text-[#103B2E] border-b-[#926c1d] font-extrabold shadow-[0_0_12px_rgba(253,230,138,0.6)]'
                      : 'hover:bg-white/10 text-amber-100 font-bold'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[9px] sm:text-[10px] leading-tight mt-0.5 font-cartoon">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
