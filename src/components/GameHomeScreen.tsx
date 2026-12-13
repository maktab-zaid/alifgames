import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Gamepad2,
  Home,
  Maximize2,
  Minimize2,
  MoreVertical,
  Play,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppLanguage, UI_STRINGS } from '../data/i18n';
import { StudentProgress, UserProfile } from '../types/qaidah';

interface GameHomeScreenProps {
  user: UserProfile | null;
  progress: StudentProgress;
  highestLevel: number;
  language: AppLanguage;
  muted: boolean;
  isFullscreen: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onOpenSidebar: () => void;
  onPlayNow: () => void;
  onOpenLearn: () => void;
  onOpenMiniGames: () => void;
  onOpenChallenges: () => void;
  onOpenRewards: () => void;
  onOpenDashboard: () => void;
}

export const GameHomeScreen: React.FC<GameHomeScreenProps> = ({
  user,
  progress,
  highestLevel,
  language,
  muted,
  isFullscreen,
  onToggleMute,
  onToggleFullscreen,
  onOpenSidebar,
  onPlayNow,
  onOpenLearn,
  onOpenMiniGames,
  onOpenChallenges,
  onOpenRewards,
  onOpenDashboard,
}) => {
  const t = UI_STRINGS[language];
  const isRtl = language === 'ur' || language === 'ar';
  const lvlPct = Math.min(100, Math.round((highestLevel / 50) * 100));

  const tiles = [
    {
      id: 'alpha',
      label: t.arabicAlphabet,
      icon: <span className="font-arabic text-lg font-extrabold text-white">أ ب ت</span>,
      grad: 'from-sky-500 to-blue-600 border-sky-300',
      onClick: onOpenLearn,
    },
    {
      id: 'qaida',
      label: t.qaidaLearning,
      icon: <BookOpen className="w-5 h-5 text-white" />,
      grad: 'from-amber-400 to-orange-500 border-amber-200',
      onClick: onOpenLearn,
    },
    {
      id: 'quran',
      label: t.quranLearning,
      icon: <span className="text-lg">📖</span>,
      grad: 'from-violet-500 to-purple-600 border-violet-300',
      onClick: onPlayNow,
    },
    {
      id: 'islamic',
      label: t.islamicKnowledge,
      icon: <span className="text-lg">🕌</span>,
      grad: 'from-emerald-500 to-teal-600 border-emerald-300',
      onClick: onOpenDashboard,
    },
    {
      id: 'games',
      label: t.miniGames,
      icon: <Gamepad2 className="w-5 h-5 text-white" />,
      grad: 'from-pink-500 to-rose-500 border-pink-300',
      onClick: onOpenMiniGames,
    },
    {
      id: 'chal',
      label: t.challenges,
      icon: <Trophy className="w-5 h-5 text-white" />,
      grad: 'from-yellow-500 to-amber-600 border-yellow-200',
      onClick: onOpenChallenges,
    },
    {
      id: 'rew',
      label: t.rewards,
      icon: <Star className="w-5 h-5 text-white fill-current" />,
      grad: 'from-indigo-500 to-blue-600 border-indigo-300',
      onClick: onOpenRewards,
    },
    {
      id: 'prog',
      label: t.progress,
      icon: <BarChart3 className="w-5 h-5 text-white" />,
      grad: 'from-cyan-500 to-teal-600 border-cyan-300',
      onClick: onOpenDashboard,
    },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative w-full h-[100dvh] overflow-hidden flex flex-col justify-between bg-gradient-to-b from-[#0b233d] via-[#124559] to-[#145A42] text-white select-none"
    >
      {/* Decorative Islamic Sky: Crescent Moon, Twinkling Stars, Drifting Clouds & Masjid Silhouette (NO Kid Photos) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Stars */}
        <span className="absolute top-6 left-[18%] text-amber-200/80 text-xs animate-pulse">✦</span>
        <span className="absolute top-12 right-[22%] text-amber-100/90 text-sm animate-pulse">★</span>
        <span className="absolute top-20 left-[42%] text-amber-200/70 text-xs">✦</span>
        <span className="absolute top-10 right-[38%] text-amber-200/60 text-xs">✨</span>

        {/* Crescent Moon */}
        <div className="absolute top-5 right-1/4 w-9 h-9 rounded-full shadow-[inset_-8px_-2px_0_0_#FDE68A] opacity-90" />

        {/* Clouds */}
        <div className="animate-cloud-drift absolute top-14 left-6 bg-white/10 w-24 h-7 rounded-full blur-[1px]" />
        <div className="animate-cloud-drift absolute top-20 right-10 bg-white/10 w-28 h-8 rounded-full blur-[1px]" />

        {/* Masjid Silhouette */}
        <svg
          viewBox="0 0 400 120"
          className="absolute bottom-24 inset-x-0 w-full h-28 sm:h-36 opacity-25 text-[#D6AD55]"
          preserveAspectRatio="none"
        >
          <path
            d="M0 120 L0 90 L30 90 L30 50 L36 30 L42 50 L42 90 L80 90 Q110 40 140 90 L180 90 L180 65 Q200 20 220 65 L220 90 L260 90 Q290 40 320 90 L358 90 L358 45 L364 25 L370 45 L370 90 L400 90 L400 120 Z"
            fill="currentColor"
          />
        </svg>

        {/* Road & Animated Star Car */}
        <div className="absolute bottom-14 inset-x-0 h-5 bg-[#0a291f]/70 border-t border-amber-300/20 overflow-hidden">
          <div className="animate-car-drive inline-flex items-center gap-1 text-sm leading-5">
            <span>🚗</span>
            <span className="text-[10px] text-amber-300">✨⭐</span>
          </div>
        </div>
      </div>

      {/* Top Bar: Explorer Pill (Left) + Audio, Fullscreen & Sidebar Menu (Right) */}
      <div className="relative z-10 max-w-4xl w-full mx-auto px-3 pt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="flex items-center gap-2 bg-[#0e2f3d]/90 border-2 border-[#D6AD55]/80 rounded-full py-1 pl-1.5 pr-3 shadow-lg"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#D6AD55] to-amber-500 text-[#103B2E] flex items-center justify-center font-extrabold text-sm shadow-inner">
            🌙
          </div>
          <div className="text-left leading-tight">
            <div className="text-[11px] font-extrabold text-white truncate max-w-[105px]">
              {user ? user.fullName : 'Explorer'}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-bold text-amber-200">
                {t.level} {highestLevel}
              </span>
              <div className="w-12 h-1.5 bg-black/40 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${lvlPct}%` }} />
              </div>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <span className="hidden sm:inline-flex items-center gap-1 bg-black/30 border border-[#D6AD55]/40 rounded-full px-2.5 py-1 text-xs font-extrabold text-amber-200">
            <Star className="w-3.5 h-3.5 fill-current text-[#D6AD55]" /> {progress.stars}
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            className="w-9 h-9 rounded-full bg-[#0e2f3d]/90 border border-[#D6AD55]/70 flex items-center justify-center shadow"
            title={muted ? 'Unmute' : 'Mute'}
            aria-label="Toggle Audio"
          >
            {muted ? <VolumeX className="w-4 h-4 text-amber-300" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="w-9 h-9 rounded-full bg-[#0e2f3d]/90 border border-[#D6AD55]/70 flex items-center justify-center shadow"
            title="Full Screen"
            aria-label="Toggle Full Screen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-200" /> : <Maximize2 className="w-4 h-4 text-amber-200" />}
          </button>
          <button
            type="button"
            onClick={onOpenSidebar}
            className="w-9 h-9 rounded-full bg-[#D6AD55] text-[#103B2E] border-2 border-amber-200 flex items-center justify-center shadow-lg"
            title="Menu"
            aria-label="Open Menu"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Hero: Golden Arch Title + Huge Green PLAY Button */}
      <div className="relative z-10 flex flex-col items-center justify-center px-3 text-center my-auto">
        <div className="bg-gradient-to-b from-[#164e3d]/95 to-[#0d3328]/95 border-2 border-[#D6AD55] rounded-t-[40px] rounded-b-2xl px-6 py-2.5 shadow-2xl">
          <div className="text-lg leading-none mb-0.5">📖</div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-amber-100 drop-shadow">
            Qaidah Perfect
          </h1>
          <div className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#D6AD55]">
            {t.subtitle}
          </div>
        </div>

        {/* Huge Green Circular PLAY Button */}
        <button
          type="button"
          onClick={onPlayNow}
          className="mt-2.5 group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-b from-emerald-400 to-green-600 border-4 border-[#D6AD55] shadow-[0_0_28px_rgba(214,173,85,0.6)] flex flex-col items-center justify-center transition hover:scale-105 active:scale-95 animate-next-wiggle"
          aria-label="Play Game"
        >
          <Play className="w-10 h-10 sm:w-12 sm:h-12 text-white fill-current ml-1 drop-shadow" />
        </button>

        <div className="-mt-2.5 z-20 bg-gradient-to-r from-[#D6AD55] via-amber-300 to-[#D6AD55] text-[#103B2E] font-extrabold text-xs sm:text-sm px-5 py-1 rounded-full border-2 border-white/80 shadow-md">
          {t.level} {highestLevel} • {t.play}
        </div>
      </div>

      {/* 4x2 Colorful Game Tiles Grid (Fits in 1 Screen without Scroll) */}
      <div className="relative z-10 max-w-2xl w-full mx-auto px-3 pb-2">
        <div className="bg-[#f5efe2]/95 border-2 border-[#D6AD55] rounded-2xl p-2 sm:p-2.5 shadow-2xl">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {tiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className={`rounded-xl bg-gradient-to-b ${tile.grad} border p-1.5 sm:p-2 flex flex-col items-center justify-center gap-1 shadow-sm hover:brightness-105 active:scale-95 transition min-h-[62px] sm:min-h-[70px]`}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  {tile.icon}
                </div>
                <span className="text-[9px] sm:text-[11px] font-extrabold text-white leading-tight text-center line-clamp-2">
                  {tile.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 5-Tab Game Dock */}
      <nav className="relative z-10 bg-gradient-to-r from-[#0e2f3d] via-[#103B2E] to-[#0e2f3d] border-t-2 border-[#D6AD55]/70 px-2 py-1.5">
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-1 text-center">
          <button
            type="button"
            onClick={onPlayNow}
            className="flex flex-col items-center justify-center py-1 rounded-xl bg-white/10 text-amber-200"
          >
            <Home className="w-4 h-4" />
            <span className="text-[10px] font-extrabold">{t.home}</span>
          </button>
          <button
            type="button"
            onClick={onOpenLearn}
            className="flex flex-col items-center justify-center py-1 rounded-xl hover:bg-white/10 text-white/90"
          >
            <BookOpen className="w-4 h-4" />
            <span className="text-[10px] font-bold">{t.learn}</span>
          </button>
          <button
            type="button"
            onClick={onOpenMiniGames}
            className="flex flex-col items-center justify-center py-1 rounded-xl hover:bg-white/10 text-white/90"
          >
            <Gamepad2 className="w-4 h-4" />
            <span className="text-[10px] font-bold">{t.play}</span>
          </button>
          <button
            type="button"
            onClick={onOpenDashboard}
            className="flex flex-col items-center justify-center py-1 rounded-xl hover:bg-white/10 text-white/90"
          >
            <Trophy className="w-4 h-4" />
            <span className="text-[10px] font-bold">{t.rank}</span>
          </button>
          <button
            type="button"
            onClick={onOpenRewards}
            className="flex flex-col items-center justify-center py-1 rounded-xl hover:bg-white/10 text-white/90"
          >
            <Award className="w-4 h-4" />
            <span className="text-[10px] font-bold">{t.rewards}</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
